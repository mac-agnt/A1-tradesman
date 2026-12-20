import { dayOf, hhmm, minOf, T, windowLabel } from "./format";
import { fits, live, suggest, TRADE_LABEL, type Slot } from "./schedule";
import {
  actionOf, canApprove, closeBlockers, contactOf, currentVisit, first, jobOf, jobVisits, persona, projectView, quoteOf, siteOf, staffName, staffOf, today,
} from "./selectors";
import { getState, update } from "./store";
import type { Action, At, Call, Cause, Dept, ID, Invoice, Job, MetricKey, Notification, Project, Ref, Role, State, Task, Trade, Turn, Visit } from "./types";

/* Every change to the demo goes through one of these. Each one edits a private copy of the
   store, writes what happened to the event trail and is saved at once. All messages, calls,
   ads, calendars and accounting here are simulated: nothing is sent anywhere. */

/** Illustrative rates for jobs made during the demo. A1's real rates are not known. */
export const DEMO_LABOUR_RATE = 60;
export const DEMO_LABOUR_COST = 32;
/** The demo clock stops here. */
export const CLOCK_END = T(4, "17:00");
/** Seconds the handoff countdown runs on screen. It stands for the 60 second fallback rule. */
export const FALLBACK_SECONDS = 20;

/* ── helpers on a draft ────────────────────────────────────────────────── */

const nid = (d: State, k: string, prefix: string) => {
  d.seq[k] = (d.seq[k] || 0) + 1;
  return prefix + d.seq[k];
};
/** J-1048 is kept for the scripted tap call, whatever order the demo is driven in. */
const TAP_JOB = "J-1048";
const jobId = (d: State) => {
  let id = nid(d, "job", "J-");
  while (id === TAP_JOB) id = nid(d, "job", "J-");
  return id;
};
const ev = (d: State, actor: string, text: string, refs: Ref[], manual = false, at: At = d.clock) => {
  d.events.push({ id: nid(d, "event", "E-"), at, actor, manual, text, refs });
};
const win = (d: State, v: { day: number; start: number; end: number }) => {
  const w = windowLabel(d.baseDate, v.day, v.start, v.end, d.clock);
  return /^(Today|Tomorrow|Yesterday)/.test(w) ? w[0].toLowerCase() + w.slice(1) : w;
};
const lastNote = (d: State, jobId: ID) => d.notifications.filter((n) => n.jobId === jobId).sort((a, b) => b.at - a.at)[0];
function text(d: State, job: Job, body: string, revise = false): Notification {
  const prev = revise ? lastNote(d, job.id) : undefined;
  const n: Notification = { id: nid(d, "note", "N-"), to: contactOf(d, job.contactId)?.name || "Customer", channel: "SMS", body, at: d.clock, status: "simulated", jobId: job.id, revises: prev?.id };
  d.notifications.push(n);
  return n;
}
function task(d: State, p: Omit<Task, "id" | "status" | "createdAt">): Task {
  const t: Task = { id: nid(d, "task", "T-"), status: "open", createdAt: d.clock, ...p };
  d.tasks.push(t);
  return t;
}
const who = (d: State) => persona(d).id;
const minutesOf = (job: Job) => Math.max(60, Math.round((job.estimateHours * 60) / 30) * 30);
const fromNow = (d: State) => ({ day: today(d), min: Math.ceil((minOf(d.clock) + 30) / 30) * 30 });

function newJob(d: State, p: Partial<Job> & { title: string; trade: Trade; contactId: ID; siteId: ID }): Job {
  const CHECKS: Record<Trade, string[]> = {
    plumbing: ["Isolate water and protect the floor", "Carry out the repair or fit", "Test under pressure, no leaks", "Leave the area clean"],
    boiler: ["Flue and seals checked", "Burner cleaned and pressure set", "Service record completed", "Customer shown the controls"],
    painting: ["Protect floors and furniture", "Prep, fill and sand", "Two coats applied", "Snag check with the customer"],
    roofing: ["Safe access set up", "Repair carried out", "Water test or visual check", "Debris cleared"],
    construction: ["Site protected", "Work completed to the drawing", "Waste removed", "Snag check with the customer"],
    hire: ["Placement agreed with the customer", "Item delivered or collected", "Docket signed"],
  };
  const job: Job = {
    id: p.id || jobId(d), scope: p.title + ".", status: "unscheduled", createdAt: d.clock, value: 0, estimateHours: 2, actualHours: 0, directCost: 0,
    checklist: CHECKS[p.trade].map((label, i) => ({ id: "c" + i, label, done: false })), parts: [], evidence: [], demo: true, ...p,
  };
  d.jobs.push(job);
  return job;
}
function newVisit(d: State, job: Job, slot: { staffId: ID | null; day: number; start: number; end: number }): Visit {
  const v: Visit = { id: nid(d, "visit", "V-"), jobId: job.id, staffId: slot.staffId, day: slot.day, start: slot.start, end: slot.end, status: "planned" };
  d.visits.push(v);
  if (job.status === "unscheduled") job.status = "scheduled";
  return v;
}
/** A timed task for the duty team, made once per subject. */
function dutyTask(d: State, title: string, refs: Ref[], mins: number, note?: string): Task {
  const dup = d.tasks.find((t) => t.kind === "duty" && t.status === "open" && t.title === title);
  if (dup) return dup;
  const t = task(d, { title, kind: "duty", assigneeId: "sinead", due: d.clock + mins, refs, note });
  ev(d, "system", `Duty task raised for Sinéad Walsh, due in ${mins} minutes: ${title}`, [...refs, { type: "task", id: t.id }]);
  return t;
}
/** Once a job has a crew again, the duty task that asked someone to find cover has nothing left to ask. */
function coverFound(d: State, job: Job) {
  for (const t of d.tasks)
    if (t.kind === "duty" && t.status === "open" && t.title.startsWith("No ") && t.refs.some((r) => r.type === "job" && r.id === job.id)) {
      t.status = "done";
      ev(d, "system", `Duty task closed, ${job.id} has a crew: ${t.title}`, [{ type: "task", id: t.id }, { type: "job", id: job.id }]);
    }
}
const recost = (job: Job) => {
  if (job.demo) job.directCost = Math.round(job.parts.reduce((t, p) => t + p.qty * p.cost, 0) + job.actualHours * DEMO_LABOUR_COST);
};

/* ── view and clock ────────────────────────────────────────────────────── */

export const setRole = (role: Role, engineerId?: ID) =>
  update((d) => {
    d.role = role;
    if (engineerId) d.engineerId = engineerId;
  });

function finishBySim(d: State, job: Job, v: Visit) {
  const staff = v.staffId!;
  const out = v.checkOut!;
  job.checklist.forEach((c) => (c.done = true));
  const hours = jobVisits(d, job.id).filter((x) => x.status === "done").reduce((t, x) => t + ((x.checkOut ?? x.day * 1440 + x.end) - (x.checkIn ?? x.day * 1440 + x.start)) / 60, 0);
  job.actualHours = Math.round(hours * 2) / 2;
  if (!job.directCost) job.directCost = Math.round(job.value * 0.52);
  if (!job.evidence.some((e) => e.kind === "before")) job.evidence.push({ id: job.id + "-b", kind: "before", label: "Before: " + job.title.toLowerCase(), at: v.checkIn!, by: staff });
  if (!job.evidence.some((e) => e.kind === "after")) job.evidence.push({ id: job.id + "-a", kind: "after", label: "After: " + job.title.toLowerCase(), at: out, by: staff });
  job.status = "signed_off";
  job.signoff = { by: contactOf(d, job.contactId)?.name || "Customer", at: out + 4, method: job.trade === "hire" ? "Docket signed on delivery" : "Signed on the engineer's phone" };
  if (job.value && !job.invoiceId) {
    const inv: Invoice = { id: nid(d, "invoice", "INV-"), jobId: job.id, amount: job.value, directCost: job.directCost, status: "draft", createdAt: out + 4 };
    d.invoices.push(inv);
    job.invoiceId = inv.id;
  }
  ev(d, "system", `${staffName(d, staff)} finished and ${first(job.signoff.by)} signed off. ${job.value ? "Invoice draft released to billing." : "No charge on this visit."}`, [{ type: "job", id: job.id }, { type: "visit", id: v.id }], false, out + 4);
}

/* The phone keeps ringing on the days the clock moves into: routine questions and arrival-time
   requests the receptionist answers from the schedule, and now and then one that goes to a person.
   None of them makes a job, a lead or a visit. */
const QUESTIONS: [string, string, string][] = [
  ["What time is the yard open until", "Opening hours given", "The yard and office are open from 08:00 to 17:00, Monday to Friday."],
  ["Do you service oil boilers as well as gas", "Service question answered", "Yes, we service both. I can take the details for a booking whenever suits."],
  ["Do you cover Clondalkin for skip hire", "Service area confirmed", "Yes, Clondalkin is inside our skip hire area. I can book one whenever you are ready."],
  ["Can I get a copy of my last invoice", "Invoice copy re-sent", "I have re-sent that invoice to the email address on your account."],
  ["Do you do flat roof repairs", "Service question answered", "Yes, roofing repairs are one of our trades. I can take the address and a description for the team."],
  ["Can I send photos with an enquiry", "Enquiry form sent", "Yes. I have texted you the enquiry form, which takes photos and a description."],
];
function dayCalls(d: State, from: At, to: At) {
  for (let day = Math.max(1, dayOf(from)); day <= dayOf(to); day++) {
    const booked = d.visits.filter((v) => v.day === day && v.staffId && live(v)).sort((a, b) => a.start - b.start);
    for (let k = 0; ; k++) {
      const at = day * 1440 + 487 + k * 13 + ((k * 7) % 5);
      if (at >= day * 1440 + 1020 || at > to) break;
      if (at <= from) continue;
      const who = d.contacts[(day * 7 + k * 3) % d.contacts.length];
      const c: Call = {
        id: nid(d, "call", "C-"), at, durationSec: 70 + ((k * 37) % 150), callerName: who.name, phone: who.phone, verified: false, answered: true,
        intent: "other", urgency: "routine", handler: "auto", escalated: false, status: "resolved", outcome: "", routingReason: "", summary: "", transcript: [], extracted: [], jobIds: [],
      };
      const v = booked.length ? booked[k % booked.length] : undefined;
      const job = v && jobOf(d, v.jobId);
      if (k % 9 === 8) {
        Object.assign(c, {
          handler: "duty", escalated: true, ownerId: "sinead", resolvedBy: "sinead", outcome: "Talked through by the duty coordinator",
          summary: "Wanted to talk through options for a bathroom refit before asking for a quote.",
          routingReason: "The scope was not clear enough to book or quote. Ambiguous scope goes to a person.",
          resolution: "Sinéad Walsh: talked through the options and sent the enquiry form. Nothing booked.",
          transcript: [
            { who: "caller", text: "Hi, I'm thinking about redoing a bathroom but I'm not sure what I need yet." },
            { who: "reception", text: "That is one for the team. I'm putting you through to Sinéad, our duty coordinator, with what you have told me.", note: "Ambiguous scope: handed to a person" },
            { who: "duty", text: "Hi, Sinéad here. Tell me about the room and I'll send you the enquiry form so we have photos to work from." },
          ] as Turn[],
        });
        ev(d, "reception", "Passed to Sinéad Walsh with the caller's details and a summary. Picked up in 7 seconds.", [{ type: "call", id: c.id }, { type: "staff", id: "sinead" }], false, at + 1);
      } else if (k % 3 === 0 && v && job) {
        const customer = contactOf(d, job.contactId);
        const eng = first(staffName(d, v.staffId));
        Object.assign(c, {
          callerName: customer?.name || c.callerName, phone: customer?.phone || c.phone, contactId: job.contactId, siteId: job.siteId, verified: true, intent: "eta", jobIds: [job.id],
          outcome: "Arrival time given",
          summary: `Asked when ${eng} would arrive for ${job.title.toLowerCase()}. ${eng} is booked ${hhmm(v.start)} to ${hhmm(v.end)}.`,
          routingReason: "Verified caller asking about a booking that exists: read from the schedule, nothing new created.",
          transcript: [
            { who: "caller", text: `Hi, I have ${eng} coming out to me and I'm wondering what time to expect.` },
            { who: "reception", text: `${eng} is booked with you ${hhmm(v.start)} to ${hhmm(v.end)}. You will get a text when ${eng} is on the way.`, note: "Read from the schedule. Nothing new created." },
          ] as Turn[],
        });
      } else {
        const [ask, outcome, answer] = QUESTIONS[(day + k) % QUESTIONS.length];
        Object.assign(c, {
          outcome, summary: `${ask}. ${answer}`, routingReason: "General question with an approved answer: no person needed.",
          transcript: [{ who: "caller", text: `Hi, ${ask.toLowerCase()}?` }, { who: "reception", text: answer }, { who: "caller", text: "Lovely, thanks." }] as Turn[],
        });
      }
      d.calls.push(c);
      ev(d, "reception", "Call answered by the receptionist in 2 seconds.", [{ type: "call", id: c.id }], false, at);
    }
  }
}

/** Move the demo clock forward. The time in between is played out: booked visits happen and the
    17:00 billing run goes. Work made during the demo is left for a person to drive. */
function simulate(d: State, to: At) {
  const from = d.clock;
  const visits = d.visits.filter((v) => v.staffId && live(v) && (v.status === "planned" || v.status === "on_site") && !v.hold).sort((a, b) => a.day - b.day || a.start - b.start);
  for (const v of visits) {
    const job = jobOf(d, v.jobId);
    if (!job || job.demo || job.blocker) continue;
    if (v.status === "planned" && v.late) continue; // waiting on a person to rebook it
    const startAt = v.day * 1440 + v.start;
    const endAt = v.day * 1440 + v.end;
    if (startAt > to) continue;
    if (v.checkIn === undefined) v.checkIn = startAt + 4;
    if (endAt <= to) {
      v.status = "done";
      v.checkOut = Math.max(v.checkIn + 20, endAt - 8);
      const more = jobVisits(d, job.id).some((x) => x.id !== v.id && live(x) && x.status !== "done");
      if (more) job.status = "in_progress";
      else finishBySim(d, job, v);
    } else {
      v.status = "on_site";
      job.status = "in_progress";
      job.checklist[0].done = true;
      if (!job.evidence.some((e) => e.kind === "before")) job.evidence.push({ id: job.id + "-b", kind: "before", label: "Before: " + job.title.toLowerCase(), at: v.checkIn, by: v.staffId! });
    }
  }
  for (let day = dayOf(from); day <= dayOf(to); day++) {
    const run = T(day, "17:00");
    if (run <= from || run > to) continue;
    const due = d.invoices.filter((i) => i.status === "draft" && !i.hold && !i.flag && i.createdAt <= run);
    due.forEach((i) => {
      i.status = "issued";
      i.issuedAt = run;
    });
    if (due.length) ev(d, "system", `17:00 billing run: ${due.length} ${due.length === 1 ? "invoice" : "invoices"} issued (simulated).`, due.map((i) => ({ type: "invoice" as const, id: i.id })), false, run);
  }
  d.calls.filter((c) => c.status === "pending" && c.fallbackAt !== undefined && c.fallbackAt <= to).forEach((c) => fallback(d, c));
  dayCalls(d, from, to);
}
export const advanceTo = (at: At) =>
  update((d) => {
    const to = Math.min(CLOCK_END, Math.max(d.clock, Math.round(at)));
    if (to === d.clock) return;
    simulate(d, to);
    d.clock = to;
  });
export const advanceBy = (mins: number) => advanceTo(getState().clock + mins);
/** The next visit on work made during the demo: where "Advance to visit" jumps to. */
export function nextDemoVisit(s: State): { visit: Visit; job: Job; at: At } | null {
  const list = s.visits
    .filter((v) => v.status === "planned" && live(v) && jobOf(s, v.jobId)?.demo && v.day * 1440 + v.start > s.clock)
    .sort((a, b) => a.day - b.day || a.start - b.start);
  return list.length ? { visit: list[0], job: jobOf(s, list[0].jobId)!, at: list[0].day * 1440 + list[0].start } : null;
}

/* ── scripted calls ────────────────────────────────────────────────────── */

export type ScenarioId = "tap" | "eta" | "urgent" | "unverified";
export const SCENARIOS: { id: ScenarioId; label: string; blurb: string; caller: string }[] = [
  { id: "tap", label: "Run incoming call", blurb: "Niamh in Terenure has a dripping kitchen tap and wants someone tomorrow afternoon.", caller: "Niamh Gallagher" },
  { id: "eta", label: "Arrival time call", blurb: "Niamh rings back to ask when the plumber is coming. Reads the same booking; creates nothing.", caller: "Niamh Gallagher" },
  { id: "urgent", label: "Urgent hazard call", blurb: "Water coming through a ceiling near a light. Goes straight to a named person with a fallback timer.", caller: "Brendan Kavanagh" },
  { id: "unverified", label: "Unverified caller", blurb: "A neighbour asks about someone else's booking. Gets no job details.", caller: "Caller not verified" },
];

const NIAMH = { contactId: "CT-niamh", siteId: "ST-niamh" };
const niamhJob = (d: State) => d.jobs.find((j) => j.contactId === NIAMH.contactId && j.demo && j.status !== "signed_off" && j.status !== "cancelled" && !j.returnOf);

type StepOut = Turn | null;
type Step = (d: State, c: Call) => StepOut;
const say = (who: Turn["who"], t: string, note?: string): Turn => ({ who, text: t, note });

function handOver(d: State, c: Call, urgency: Call["urgency"], why: string) {
  c.handler = "duty";
  c.escalated = true;
  c.urgency = urgency;
  c.ownerId = "sinead";
  c.fallbackAt = d.clock + 1;
  c.routingReason = why;
  c.sim!.waiting = true;
  ev(d, "reception", "Passed to Sinéad Walsh with the caller's details and a summary. 60 second fallback timer started.", [{ type: "call", id: c.id }, { type: "staff", id: "sinead" }]);
}

const SCRIPTS: Record<ScenarioId, Step[]> = {
  tap: [
    (d, c) => {
      ev(d, "reception", "Call answered by the receptionist in 2 seconds.", [{ type: "call", id: c.id }]);
      return say("caller", "Hi, it's Niamh in Terenure. The kitchen tap's dripping. Could someone come tomorrow afternoon?");
    },
    (d, c) => {
      const site = siteOf(d, NIAMH.siteId)!;
      Object.assign(c, NIAMH, { callerName: "Niamh Gallagher", verified: true });
      c.extracted = [["Name", "Niamh Gallagher"], ["Phone", c.phone], ["Job address", site.address], ["Description", "Kitchen tap dripping"], ["Preferred time", "Tomorrow afternoon"], ["Attachments", "None"]];
      ev(d, "reception", "Caller matched to Niamh Gallagher on the phone number.", [{ type: "call", id: c.id }]);
      return say("reception", `Hi Niamh. I can help with that. Is it still ${site.address.split(",").slice(0, 2).join(",")}, and how will the plumber get in?`, "Customer matched on number");
    },
    () => say("caller", "That's it. The side gate is open, just ring the bell. The dog will be out the back."),
    (d, c) => {
      const dup = niamhJob(d);
      c.extracted.push(["Access", "Side gate open. Ring the bell. Dog in the back garden."]);
      if (dup) {
        const v = currentVisit(d, dup);
        c.sim!.ctx.dup = dup.id;
        c.intent = "eta";
        c.jobIds = [dup.id];
        ev(d, "reception", `Duplicate check: this matches ${dup.id}, already booked. No second job or visit created.`, [{ type: "call", id: c.id }, { type: "job", id: dup.id }]);
        return say("reception", `Thanks, Niamh. I already have that booked: ${v ? `${first(staffName(d, v.staffId))} is coming ${win(d, v)}` : "it is waiting for a time"}. I won't book it twice. Is that still all right?`, `Duplicate check: matches ${dup.id}. Nothing new created.`);
      }
      c.extracted.push(["Trade", "Plumbing"], ["Urgency", "Routine"]);
      ev(d, "reception", "Address and access confirmed. No open request for this address. A dripping tap is routine plumbing on the approved list.", [{ type: "call", id: c.id }]);
      return say("reception", "Thanks, that's noted for the plumber. There's nothing else open for your address, so this is a new job. A dripping tap is routine plumbing, so I can book it now.", "No duplicate. Routine plumbing: approved to book without a person.");
    },
    (d, c) => {
      if (c.sim!.ctx.dup) return say("caller", "Yes, that's fine. I only wanted to be sure it went through.");
      const slot = suggest(d, "plumbing", 120, { day: today(d) + 1, min: 720 }, { windowsOnly: true });
      if (!slot) {
        handOver(d, c, "routine", "No plumbing slot inside four days, so a person decides what to offer.");
        return say("reception", "I don't have a free plumber in the next few days, so I'm passing you to our duty coordinator to find the best time.", "No slot found: handed to a person");
      }
      Object.assign(c.sim!.ctx, { staffId: slot.staffId, day: slot.day, start: slot.start, end: slot.end });
      ev(d, "reception", `Earliest eligible crew: ${staffName(d, slot.staffId)}, ${win(d, slot)}. ${slot.why.join(" ")}`, [{ type: "call", id: c.id }, { type: "staff", id: slot.staffId }]);
      return say("reception", `I have ${first(staffName(d, slot.staffId))} free ${win(d, slot)}. Will that suit?`, `Earliest eligible crew: ${staffName(d, slot.staffId)}`);
    },
    (d, c) => {
      if (c.sim!.ctx.dup) return null;
      ev(d, "customer", "Niamh accepted the window offered.", [{ type: "call", id: c.id }]);
      return say("caller", "That's perfect, thanks.", "Acceptance captured");
    },
    (d, c) => {
      const x = c.sim!.ctx;
      if (x.dup) return say("reception", "It did. You'll get a text when the plumber is on the way.");
      const job = newJob(d, { ...NIAMH, id: TAP_JOB, title: "Dripping kitchen tap", trade: "plumbing", estimateHours: 1.5, callId: c.id, scope: "Kitchen mixer tap is dripping. Repair or replace the cartridge, test and leave dry.", notes: "Access: side gate is open, ring the bell. The dog stays in the back garden." });
      const v = newVisit(d, job, { staffId: x.staffId as ID, day: x.day as number, start: x.start as number, end: x.end as number });
      const lead = { id: nid(d, "lead", "L-"), campaignId: "referral", channel: "referral" as const, method: "phone" as const, name: "Niamh Gallagher", area: "Terenure", trade: "plumbing" as const, day: today(d), qualified: true, responseMins: 0, callId: c.id };
      d.leads.push(lead);
      c.leadId = lead.id;
      c.jobIds = [job.id];
      const eng = first(staffName(d, v.staffId));
      ev(d, "reception", `${job.id} created and booked with ${staffName(d, v.staffId)}, ${win(d, v)}. Access notes attached.`, [{ type: "call", id: c.id }, { type: "job", id: job.id }, { type: "visit", id: v.id }]);
      const n = text(d, job, `A1 Tradesmen: ${eng} is booked to look at your kitchen tap ${win(d, v)}. We will text when ${eng} is on the way. Reply to this message if anything changes.`);
      c.notificationId = n.id;
      ev(d, "system", "Confirmation text sent to Niamh (simulated).", [{ type: "call", id: c.id }, { type: "job", id: job.id }]);
      c.outcome = "Job booked";
      c.summary = `Dripping kitchen tap, Terenure. Booked with ${staffName(d, v.staffId)}, ${win(d, v)}.`;
      return say("reception", `That's booked, Niamh. A text with the details is on its way, and you'll get another when ${eng} sets off.`);
    },
  ],
  eta: [
    (d, c) => {
      ev(d, "reception", "Call answered by the receptionist in 2 seconds.", [{ type: "call", id: c.id }]);
      return say("caller", "Hi, it's Niamh in Terenure again. What time is the plumber coming?");
    },
    () => say("reception", "I can check that for you. Can you confirm the address on the booking?"),
    () => say("caller", "14 Fortfield Close."),
    (d, c) => {
      Object.assign(c, NIAMH, { callerName: "Niamh Gallagher", verified: true });
      const job = niamhJob(d);
      c.extracted = [["Name", "Niamh Gallagher"], ["Phone", c.phone], ["Job address", siteOf(d, NIAMH.siteId)!.address], ["Description", "Asking for an arrival time"], ["Attachments", "None"]];
      if (!job) {
        c.outcome = "No booking found";
        c.summary = "Asked for an arrival time. No open booking for the address, so nothing was read out.";
        ev(d, "reception", "Identity verified. No open booking found for the address.", [{ type: "call", id: c.id }]);
        return say("reception", "Thanks, Niamh. I don't have an open booking for your address. If you'd like one, I can book it for you.", "Verified. No booking on file.");
      }
      const v = currentVisit(d, job);
      c.jobIds = [job.id];
      c.extracted.push(["Booking", job.id]);
      c.outcome = "Arrival time given";
      c.summary = `Asked when the plumber is coming. Read from ${job.id}: ${v ? `${staffName(d, v.staffId)}, ${win(d, v)}` : "not yet scheduled"}.`;
      ev(d, "reception", `Identity verified. Arrival time read from ${job.id}. No new enquiry or visit created.`, [{ type: "call", id: c.id }, { type: "job", id: job.id }]);
      return say("reception", `Thanks, Niamh. ${v ? `${staffName(d, v.staffId)} is booked ${win(d, v)}` : "That job is waiting for a time"}. You'll get a text when ${v ? first(staffName(d, v.staffId)) : "the plumber"} sets off.`, `Verified. Read from ${job.id}. Nothing new created.`);
    },
    () => say("caller", "Great, thanks."),
  ],
  urgent: [
    (d, c) => {
      ev(d, "reception", "Call answered by the receptionist in 2 seconds.", [{ type: "call", id: c.id }]);
      c.extracted = [["Name", "Brendan Kavanagh"], ["Phone", c.phone], ["Job address", "38 Greenhills Road, Greenhills"], ["Description", "Water through the kitchen ceiling, near a light fitting"], ["Urgency", "Urgent"], ["Attachments", "None"]];
      return say("caller", "It's Brendan Kavanagh in Greenhills. There's water coming through the kitchen ceiling and it's dripping onto the light fitting. I need someone now.");
    },
    (d, c) => {
      handOver(d, c, "urgent", "Possible hazard. The receptionist gives no safety advice and books nothing: straight to the duty coordinator.");
      c.summary = "Water through a kitchen ceiling near a light fitting. Treated as a possible hazard and passed to a person at once.";
      c.outcome = "Waiting for the duty team";
      return say("reception", "I'm putting you straight through to our duty coordinator now. Please stay on the line.", "Urgent hazard: no advice given, nothing booked, handed to a person.");
    },
  ],
  unverified: [
    (d, c) => {
      ev(d, "reception", "Call answered by the receptionist in 2 seconds.", [{ type: "call", id: c.id }]);
      c.extracted = [["Name", "Not given"], ["Phone", c.phone], ["Job address", "Withheld until verified"], ["Description", "Third party asking about someone else's booking"], ["Attachments", "None"]];
      return say("caller", "Hi, I'm ringing about the plumber going to 14 Fortfield Close. What time are they there, and what's the story with getting in the side gate?");
    },
    () => say("reception", "Can I take your name and the phone number the booking was made with?"),
    () => say("caller", "I'm a neighbour. I don't have the number to hand."),
    (d, c) => {
      handOver(d, c, "routine", "Identity could not be confirmed against the booking, so no job details were given. Passed to the duty coordinator.");
      c.summary = "A neighbour asked for the arrival time and access details for another address. Not verified, so nothing was shared.";
      c.outcome = "Waiting for the duty team";
      const job = niamhJob(d);
      if (job) c.jobIds = [job.id];
      return say("reception", "I can't share details of a booking unless I can confirm you're on it. I'll ask our duty coordinator to check with the customer.", "Identity not confirmed: no job details given.");
    },
  ],
};

function settle(d: State, c: Call) {
  c.sim!.done = true;
  if (c.sim!.waiting) return; // a person owns it now
  c.status = "resolved";
  c.durationSec = 40 + c.transcript.length * 14;
  if (c.sim!.ctx.dup) {
    c.outcome = "Existing booking confirmed";
    c.summary = `Rang about the dripping tap again. Matched to ${c.sim!.ctx.dup}; no second job, lead or visit created.`;
  }
  if (!c.routingReason) c.routingReason = c.intent === "eta" ? "Verified customer asking about their own booking: answered from the live schedule." : "Routine plumbing on the approved list: booked without a person.";
}
/** Start a scripted call. It joins today's calls at once, as in progress. */
export const startScenario = (id: ScenarioId): ID =>
  update((d) => {
    const sc = SCENARIOS.find((s) => s.id === id)!;
    const known = id === "tap" || id === "eta";
    const c: Call = {
      id: nid(d, "call", "C-"), at: d.clock, durationSec: 0, callerName: known ? "Niamh Gallagher" : sc.caller, phone: known ? contactOf(d, NIAMH.contactId)!.phone : id === "urgent" ? "085 555 0177" : "Number withheld",
      verified: false, answered: true, intent: id === "tap" || id === "urgent" ? "new_work" : "eta", urgency: "routine", handler: "auto", escalated: false, status: "pending",
      outcome: "In progress", routingReason: "", summary: sc.blurb, transcript: [], extracted: [], jobIds: [], simulated: true, sim: { id, step: 0, done: false, ctx: {} },
    };
    d.calls.push(c);
    d.ran[id] = c.id;
    return c.id;
  });
/** Play the next line of a scripted call. Returns false once there is nothing left to play. */
export const stepScenario = (callId: ID): boolean =>
  update((d) => {
    const c = d.calls.find((x) => x.id === callId);
    if (!c?.sim || c.sim.done) return false;
    const script = SCRIPTS[c.sim.id as ScenarioId];
    while (c.sim.step < script.length) {
      const turn = script[c.sim.step++](d, c);
      if (turn) {
        c.transcript.push(turn);
        break;
      }
    }
    if (c.sim.step >= script.length || c.sim.waiting) settle(d, c);
    return !c.sim.done;
  });
/** Skip to the end of a scripted call. */
export const finishScenario = (callId: ID) => {
  for (let i = 0; i < 20 && stepScenario(callId); i++);
};

function fallback(d: State, c: Call) {
  if (c.status !== "pending" || c.fallbackAt === undefined) return;
  c.fallbackAt = undefined;
  c.ownerId = "conor";
  c.transcript.push(say("duty", "Conor Daly here. I have the notes from the call in front of me."));
  ev(d, "system", "Handoff not picked up: Sinéad Walsh was on another call. After 60 seconds it went to Conor Daly with the same summary.", [{ type: "call", id: c.id }, { type: "staff", id: "conor" }]);
  ev(d, "conor", "Conor Daly picked up.", [{ type: "call", id: c.id }], true);
}
/** The fallback timer ran out before anyone picked up. */
export const fallbackCall = (callId: ID) =>
  update((d) => {
    const c = d.calls.find((x) => x.id === callId);
    if (c) fallback(d, c);
  });
/** A person takes a call that was handed to the duty team. If Eugene takes it, it counts as reaching Eugene. */
export const takeOver = (callId: ID) =>
  update((d) => {
    const c = d.calls.find((x) => x.id === callId);
    if (!c || c.status !== "pending") return;
    const p = persona(d);
    c.fallbackAt = undefined;
    c.ownerId = p.id;
    if (d.role === "eugene") c.handler = "eugene";
    c.transcript.push(say("duty", `${p.name} here. I have your details in front of me.`));
    ev(d, p.id, `${p.name} took the call over.`, [{ type: "call", id: c.id }], true);
  });
export type ResolveEffect = "urgent_visit" | "routine_visit" | "none";
/** Close a call a person owns. An outcome is required; it is recorded against whoever resolved it. */
export const resolveCall = (callId: ID, outcome: string, note: string, effect: ResolveEffect = "none"): { ok: boolean; reason?: string; jobId?: ID; taskId?: ID } =>
  update((d) => {
    const c = d.calls.find((x) => x.id === callId);
    if (!c) return { ok: false, reason: "No such call." };
    if (!outcome.trim()) return { ok: false, reason: "Choose an outcome before resolving." };
    const p = persona(d);
    if (c.fallbackAt !== undefined) {
      c.fallbackAt = undefined;
      c.ownerId = p.id;
    }
    // Whoever closes it owns it. A call Eugene closes himself has reached Eugene and is counted that way.
    if (c.status === "pending" && d.role === "eugene") {
      c.ownerId = p.id;
      c.handler = "eugene";
    }
    c.status = "resolved";
    c.resolvedBy = p.id;
    c.outcome = outcome;
    c.resolution = `${p.name}: ${outcome}.${note.trim() ? " " + note.trim() : ""}`;
    c.durationSec = c.durationSec || 180;
    let jobId: ID | undefined;
    let taskId: ID | undefined;
    if (effect !== "none") {
      const address = c.extracted.find((e) => e[0] === "Job address")?.[1] || "Address to be confirmed";
      const desc = c.extracted.find((e) => e[0] === "Description")?.[1] || c.summary;
      let contactId = c.contactId;
      let siteId = c.siteId;
      if (!contactId) {
        contactId = "CT-" + c.id;
        siteId = "ST-" + c.id;
        d.contacts.push({ id: contactId, name: c.callerName, phone: c.phone, kind: "residential" });
        d.sites.push({ id: siteId, contactId, address, area: address.split(",").pop()!.trim(), access: "Not captured on the call. Ring on arrival." });
        Object.assign(c, { contactId, siteId });
      }
      const job = newJob(d, { contactId, siteId: siteId!, title: effect === "urgent_visit" ? "Urgent call-out: " + desc.toLowerCase() : desc, trade: "plumbing", callId: c.id, estimateHours: 2, scope: desc + ".", deadline: effect === "urgent_visit" ? d.clock + 120 : undefined });
      c.jobIds.push(job.id);
      jobId = job.id;
      const slot = effect === "urgent_visit" ? suggest(d, "plumbing", 120, fromNow(d), { horizon: 0 }) : suggest(d, "plumbing", 120, { day: today(d) + 1, min: 480 }, { windowsOnly: true });
      if (slot) {
        const v = newVisit(d, job, slot);
        ev(d, p.id, `${job.id} created and given to ${staffName(d, slot.staffId)}, ${win(d, v)}.`, [{ type: "call", id: c.id }, { type: "job", id: job.id }, { type: "visit", id: v.id }], true);
        c.notificationId = text(d, job, effect === "urgent_visit" ? `A1 Tradesmen: ${first(staffName(d, slot.staffId))} is on the way to you, expected ${win(d, v)}.` : `A1 Tradesmen: ${first(staffName(d, slot.staffId))} is booked for you ${win(d, v)}. We will text when ${first(staffName(d, slot.staffId))} is on the way.`).id;
      } else {
        const t = dutyTask(d, `No plumbing crew free today for ${job.id}. Arrange cover and ring ${first(c.callerName)} back.`, [{ type: "job", id: job.id }, { type: "call", id: c.id }], 15, "Every plumbing crew is booked to the end of the shift.");
        taskId = t.id;
        ev(d, p.id, `${job.id} created. No eligible crew is free today, so it is waiting in dispatch with a timed duty task.`, [{ type: "call", id: c.id }, { type: "job", id: job.id }], true);
      }
    }
    ev(d, p.id, `Call resolved by ${p.name}: ${outcome}.`, [{ type: "call", id: c.id }], true);
    return { ok: true, jobId, taskId };
  });

/* ── dispatch ──────────────────────────────────────────────────────────── */

export type MoveCheck = { ok: true } | { ok: false; reason: string; alternative: Slot | null };
/** Would this move work? If not, the reason and the nearest slot that would. */
export function checkMove(s: State, visitId: ID, staffId: ID, day: number, start: number): MoveCheck {
  const v = s.visits.find((x) => x.id === visitId);
  const job = v && jobOf(s, v.jobId);
  if (!v || !job) return { ok: false, reason: "No such visit.", alternative: null };
  const len = v.end - v.start;
  const alt = () => suggest(s, job.trade, len, { day, min: start }, { prefer: staffId, ignore: v.id, exclude: { staffId, day, start } });
  if (v.status !== "planned") return { ok: false, reason: "This visit has already started, so it cannot be moved.", alternative: null };
  if (day * 1440 + start < s.clock) return { ok: false, reason: "That time has already passed.", alternative: suggest(s, job.trade, len, fromNow(s), { prefer: staffId, ignore: v.id }) };
  const f = fits(s, staffId, job.trade, day, start, start + len, v.id);
  if (!f.ok) return { ok: false, reason: f.reason, alternative: alt() };
  return { ok: true };
}
/** Move a booking. Checked first; if it goes through, the old slot is released and the customer gets one revised message. */
export const moveVisit = (visitId: ID, staffId: ID, day: number, start: number): MoveCheck & { noteId?: ID } =>
  update((d) => {
    const chk = checkMove(d, visitId, staffId, day, start);
    if (!chk.ok) return chk;
    const v = d.visits.find((x) => x.id === visitId)!;
    const job = jobOf(d, v.jobId)!;
    const old = v.staffId ? `${staffName(d, v.staffId)}, ${win(d, v)}` : "unassigned";
    const len = v.end - v.start;
    Object.assign(v, { staffId, day, start, end: start + len, late: undefined, cause: undefined, causeNote: undefined });
    const p = persona(d);
    ev(d, p.id, `${job.id} moved from ${old} to ${staffName(d, staffId)}, ${win(d, v)}. The old slot is released.`, [{ type: "job", id: job.id }, { type: "visit", id: v.id }, { type: "staff", id: staffId }], true);
    const n = text(d, job, `A1 Tradesmen: your booking for ${job.title.toLowerCase()} is now ${win(d, v)} with ${first(staffName(d, staffId))}. This replaces the earlier time.`, true);
    coverFound(d, job);
    return { ok: true as const, noteId: n.id };
  });
/** The earliest eligible crew for a job with no visit yet. */
export function suggestForJob(s: State, jobId: ID): Slot | null {
  const job = jobOf(s, jobId);
  if (!job) return null;
  const prev = jobVisits(s, jobId).filter((v) => v.staffId).pop();
  return suggest(s, job.trade, minutesOf(job), fromNow(s), { prefer: prev?.staffId || undefined });
}
/** Give a job with no visit to a crew. With no slot passed it takes the earliest eligible one;
    if nobody is eligible inside four days a timed duty task is raised instead. */
export const assignJob = (jobId: ID, slot?: Slot | null): { ok: boolean; visitId?: ID; taskId?: ID; reason?: string } =>
  update((d) => {
    const job = jobOf(d, jobId);
    if (!job) return { ok: false, reason: "No such job." };
    const s = slot || suggestForJob(d, jobId);
    if (!s) {
      const t = dutyTask(d, `No ${TRADE_LABEL[job.trade].toLowerCase()} crew is free in the next four days for ${job.id}. Ring the customer with options.`, [{ type: "job", id: job.id }], 30);
      return { ok: false, taskId: t.id, reason: "No eligible crew is free. A timed duty task has been raised." };
    }
    const f = fits(d, s.staffId, job.trade, s.day, s.start, s.end);
    if (!f.ok) return { ok: false, reason: f.reason };
    const v = newVisit(d, job, s);
    if (job.status === "reopened") job.status = "reopened";
    ev(d, who(d), `${job.id} given to ${staffName(d, s.staffId)}, ${win(d, v)}.`, [{ type: "job", id: job.id }, { type: "visit", id: v.id }, { type: "staff", id: s.staffId }], d.role !== "eugene" || true);
    text(d, job, `A1 Tradesmen: ${first(staffName(d, s.staffId))} is booked for ${job.title.toLowerCase()} ${win(d, v)}. We will text when ${first(staffName(d, s.staffId))} is on the way.`, true);
    coverFound(d, job);
    return { ok: true, visitId: v.id };
  });
/** Take a crew member off a day. Their visits go back to unassigned; any with no same-day cover get a timed duty task. */
export const markOff = (staffId: ID, day: number, reason: string): { moved: number; uncovered: number } =>
  update((d) => {
    const p = staffOf(d, staffId);
    if (!p) return { moved: 0, uncovered: 0 };
    p.off[day] = reason || "Unavailable";
    const mine = d.visits.filter((v) => v.staffId === staffId && v.day === day && v.status === "planned");
    let uncovered = 0;
    ev(d, who(d), `${p.name} marked unavailable ${win(d, { day, start: p.shift[0], end: p.shift[1] })}: ${p.off[day].toLowerCase()}. ${mine.length} ${mine.length === 1 ? "visit" : "visits"} returned to unassigned.`, [{ type: "staff", id: staffId }], true);
    for (const v of mine) {
      const job = jobOf(d, v.jobId)!;
      v.staffId = null;
      const cover = suggest(d, job.trade, v.end - v.start, { day, min: day === today(d) ? fromNow(d).min : 480 }, { horizon: 0, ignore: v.id });
      if (!cover) {
        uncovered++;
        dutyTask(d, `No ${TRADE_LABEL[job.trade].toLowerCase()} cover ${win(d, v).split(" ")[0]} for ${job.id}. Ring ${first(contactOf(d, job.contactId)?.name || "the customer")} to rebook.`, [{ type: "job", id: job.id }, { type: "visit", id: v.id }], 30, `${p.name} is unavailable and nobody else with the skill is free that day.`);
      }
    }
    return { moved: mine.length, uncovered };
  });
export const markBack = (staffId: ID, day: number) =>
  update((d) => {
    const p = staffOf(d, staffId);
    if (!p || !p.off[day]) return;
    delete p.off[day];
    ev(d, who(d), `${p.name} is available again ${win(d, { day, start: p.shift[0], end: p.shift[1] }).split(" ")[0]}.`, [{ type: "staff", id: staffId }], true);
  });

/* ── on the job ────────────────────────────────────────────────────────── */

const jobAnd = <T>(jobId: ID, fn: (d: State, job: Job) => T) => update((d) => fn(d, jobOf(d, jobId)!));

export const checkIn = (visitId: ID) =>
  update((d) => {
    const v = d.visits.find((x) => x.id === visitId);
    const job = v && jobOf(d, v.jobId);
    if (!v || !job || v.status !== "planned") return;
    v.status = "on_site";
    v.checkIn = d.clock;
    if (d.clock > v.day * 1440 + v.end) v.late = true;
    if (job.status !== "reopened") job.status = "in_progress";
    ev(d, v.staffId || who(d), `${staffName(d, v.staffId)} checked in on site.`, [{ type: "job", id: job.id }, { type: "visit", id: v.id }]);
  });
export const toggleCheck = (jobId: ID, checkId: ID) =>
  jobAnd(jobId, (_d, job) => {
    const c = job.checklist.find((x) => x.id === checkId);
    if (c) c.done = !c.done;
  });
export const addPart = (jobId: ID, name: string, qty: number, cost: number) =>
  jobAnd(jobId, (d, job) => {
    if (!name.trim() || !(qty > 0)) return;
    job.parts.push({ name: name.trim(), qty, cost });
    if (job.demo) recost(job);
    else job.directCost += qty * cost;
    ev(d, who(d), `Part recorded: ${qty} × ${name.trim()}.`, [{ type: "job", id: job.id }]);
  });
export const setHours = (jobId: ID, hours: number) =>
  jobAnd(jobId, (d, job) => {
    if (!(hours > 0)) return;
    job.actualHours = hours;
    recost(job);
    ev(d, who(d), `Time recorded: ${hours} ${hours === 1 ? "hour" : "hours"}.`, [{ type: "job", id: job.id }]);
  });
/** Adds a sample photo tile. The demo holds no real images. */
export const addEvidence = (jobId: ID, kind: "before" | "after") =>
  jobAnd(jobId, (d, job) => {
    job.evidence.push({ id: `${job.id}-${kind[0]}${job.evidence.length + 1}`, kind, label: `${kind === "before" ? "Before" : "After"}: ${job.title.toLowerCase()} (sample)`, at: d.clock, by: who(d) });
    ev(d, who(d), `${kind === "before" ? "Before" : "After"} photo added.`, [{ type: "job", id: job.id }]);
  });
/** The engineer leaves. That ends the visit; it does not complete the job. */
export const leaveSite = (visitId: ID) =>
  update((d) => {
    const v = d.visits.find((x) => x.id === visitId);
    const job = v && jobOf(d, v.jobId);
    if (!v || !job || v.status !== "on_site") return;
    v.status = "done";
    v.checkOut = d.clock;
    if (job.status === "in_progress" || job.status === "reopened") job.status = "left_site";
    ev(d, v.staffId || who(d), `${staffName(d, v.staffId)} left site. The job stays open until it is signed off.`, [{ type: "job", id: job.id }, { type: "visit", id: v.id }]);
  });
/** Customer sign-off. Blocked, with the exact things to fix, until the checklist, photos and time are all there. */
export const signOff = (jobId: ID): { ok: boolean; blockers: string[]; invoiceId?: ID } =>
  jobAnd(jobId, (d, job) => {
    const blockers = closeBlockers(job);
    if (job.status === "signed_off") return { ok: true, blockers: [], invoiceId: job.invoiceId };
    if (blockers.length) {
      ev(d, who(d), `Sign-off blocked on ${job.id}: ${blockers.join(" ")}`, [{ type: "job", id: job.id }]);
      return { ok: false, blockers };
    }
    const name = contactOf(d, job.contactId)?.name || "Customer";
    const wasReopened = job.reopenedAt !== undefined;
    // The demo clock stands still while a crew works. Signing off moves it on by the time recorded, so the
    // record shows a visit with a start and an end rather than one minute.
    const here = jobVisits(d, job.id).find((v) => v.status === "on_site" && v.checkIn !== undefined);
    if (here && job.demo && job.actualHours) {
      const end = Math.min(CLOCK_END, here.checkIn! + Math.round(job.actualHours * 60));
      if (end > d.clock) {
        simulate(d, end);
        d.clock = end;
      }
    }
    jobVisits(d, job.id).filter((v) => v.status === "on_site").forEach((v) => {
      v.status = "done";
      v.checkOut = d.clock;
    });
    job.status = "signed_off";
    job.signoff = { by: name, at: d.clock, method: "Signed on the engineer's phone" };
    ev(d, "customer", `${name} signed off the work.`, [{ type: "job", id: job.id }]);
    let inv = d.invoices.find((i) => i.id === job.invoiceId);
    if (job.returnOf) ev(d, "system", "Return visit under workmanship cover: no invoice raised.", [{ type: "job", id: job.id }]);
    else if (!inv) {
      if (!job.value) job.value = Math.round(job.actualHours * DEMO_LABOUR_RATE + job.parts.reduce((t, p) => t + p.qty * p.cost, 0) * 1.25);
      inv = { id: nid(d, "invoice", "INV-"), jobId: job.id, amount: job.value, directCost: job.directCost, status: "draft", createdAt: d.clock };
      d.invoices.push(inv);
      job.invoiceId = inv.id;
      ev(d, "system", `Invoice draft ${inv.id} released to billing. Dispatch item cleared.`, [{ type: "job", id: job.id }, { type: "invoice", id: inv.id }]);
    } else if (wasReopened) {
      inv.directCost = job.directCost;
      inv.status = inv.status === "draft" ? "review" : inv.status;
      inv.flag = undefined;
      inv.hold = "The job was reopened and closed again. Check the amount before it goes out.";
      ev(d, "system", `${inv.id} sent for billing review after the job was closed again.`, [{ type: "job", id: job.id }, { type: "invoice", id: inv.id }]);
    }
    text(d, job, `A1 Tradesmen: thanks, ${first(name)}. Your ${job.title.toLowerCase()} is complete and signed off. Ring us if anything is not right.`);
    return { ok: true, blockers: [], invoiceId: inv?.id };
  });
/** Reopen a job that was signed off. Progress rolls back and any billing behind it is flagged. */
export const reopenJob = (jobId: ID, reason: string): { ok: boolean; reason?: string } =>
  jobAnd(jobId, (d, job) => {
    if (!reason.trim()) return { ok: false, reason: "Give a reason for reopening." };
    if (job.status !== "signed_off" && job.status !== "left_site") return { ok: false, reason: "Only finished work can be reopened." };
    const p = persona(d);
    const was = job.signoff;
    job.status = "reopened";
    job.reopenedAt = d.clock;
    job.signoff = undefined;
    if (job.checklist.length) job.checklist[job.checklist.length - 1].done = false;
    ev(d, p.id, `${job.id} reopened by ${p.name}: ${reason.trim()}${was ? ` The sign-off by ${was.by} no longer stands.` : ""}`, [{ type: "job", id: job.id }], true);
    const inv = d.invoices.find((i) => i.id === job.invoiceId);
    if (inv) {
      inv.flag = `Job reopened: ${reason.trim()}`;
      const out = inv.status === "issued" || inv.status === "paid";
      const t = task(d, { title: `${inv.id}: job ${job.id} was reopened. ${out ? "The invoice has gone out, so agree a credit or hold with the customer." : "Hold the invoice until the job is closed again."}`, kind: "billing", assigneeId: "marek", due: d.clock + 240, refs: [{ type: "invoice", id: inv.id }, { type: "job", id: job.id }] });
      ev(d, "system", `Billing flagged on ${inv.id} (${out ? "already issued" : "not yet issued"}). Task raised for Marek Nowak.`, [{ type: "job", id: job.id }, { type: "invoice", id: inv.id }, { type: "task", id: t.id }]);
    }
    if (job.projectId) {
      const pr = d.projects.find((x) => x.id === job.projectId)!;
      const view = projectView(d, pr);
      ev(d, "system", `${pr.id} progress rolled back to ${view.signed} of ${view.required} required jobs signed off.`, [{ type: "project", id: pr.id }, { type: "job", id: job.id }]);
    }
    return { ok: true };
  });
/** The customer reports the same fault again. Opens one linked return visit and marks the first fix as missed. */
export const repeatFault = (jobId: ID): { jobId: ID; visitId?: ID } =>
  jobAnd(jobId, (d, job) => {
    const open = d.jobs.find((j) => j.returnOf === job.id && j.status !== "signed_off" && j.status !== "cancelled");
    if (open) return { jobId: open.id, visitId: currentVisit(d, open)?.id };
    job.callback = true;
    const name = contactOf(d, job.contactId)?.name || "Customer";
    const orig = jobVisits(d, job.id).filter((v) => v.staffId).pop();
    const c: Call = {
      id: nid(d, "call", "C-"), at: d.clock, durationSec: 95, callerName: name, phone: contactOf(d, job.contactId)?.phone || "", contactId: job.contactId, siteId: job.siteId, verified: true, answered: true,
      intent: "repeat_fault", urgency: "soon", handler: "auto", escalated: false, status: "resolved", outcome: "Return visit booked", simulated: true,
      routingReason: "Repeat fault inside the workmanship cover period: a return visit is approved without a person.",
      summary: `Same fault as ${job.id} ${job.title.toLowerCase()}. Return visit opened, no charge.`,
      transcript: [say("caller", `Hi, it's ${first(name)}. You were out to me for the ${job.title.toLowerCase()} and the same problem is back.`), say("reception", "I'm sorry to hear that. That work is covered, so there is no charge. I'll book a return visit now and text you the time.", `Linked to ${job.id}`)],
      extracted: [["Name", name], ["Job address", siteOf(d, job.siteId)?.address || ""], ["Description", "The earlier fault has come back"], ["Original job", job.id]], jobIds: [job.id],
    };
    d.calls.push(c);
    const ret = newJob(d, { contactId: job.contactId, siteId: job.siteId, trade: job.trade, title: "Return visit: " + job.title.toLowerCase(), returnOf: job.id, callId: c.id, estimateHours: Math.min(2, job.estimateHours), scope: `Return visit under workmanship cover for ${job.id}. No charge to the customer.` });
    c.jobIds.push(ret.id);
    ev(d, "reception", `Repeat fault reported on ${job.id}. Return visit ${ret.id} opened and linked. First-time fix for ${job.id} now counts as missed.`, [{ type: "call", id: c.id }, { type: "job", id: job.id }, { type: "job", id: ret.id }]);
    const slot = suggest(d, ret.trade, minutesOf(ret), { day: today(d) + 1, min: 480 }, { prefer: orig?.staffId || undefined, windowsOnly: true });
    if (!slot) {
      dutyTask(d, `No crew free in the next four days for return visit ${ret.id}. Ring ${first(name)} with options.`, [{ type: "job", id: ret.id }], 30);
      return { jobId: ret.id };
    }
    const v = newVisit(d, ret, slot);
    ev(d, "reception", `${ret.id} booked with ${staffName(d, slot.staffId)}, ${win(d, v)}.`, [{ type: "job", id: ret.id }, { type: "visit", id: v.id }]);
    const n = text(d, ret, `A1 Tradesmen: ${first(staffName(d, slot.staffId))} will be back ${win(d, v)} to put this right. There is no charge for this visit.`);
    c.notificationId = n.id;
    return { jobId: ret.id, visitId: v.id };
  });

/* ── projects ──────────────────────────────────────────────────────────── */

function approveDelivery(d: State, pr: Project) {
  const del = pr.deliveries.find((x) => x.status === "delayed" && x.alternative);
  if (!del) return;
  const alt = del.alternative!;
  const was = del.supplier;
  Object.assign(del, { firstSupplier: was, supplier: alt.supplier, etaDay: alt.day, etaMin: alt.min, status: "alternative_approved" });
  const fit = jobOf(d, del.blocksJobId)!;
  fit.directCost += alt.extraCost;
  fit.parts.push({ name: `Alternative delivery surcharge (${alt.supplier})`, qty: 1, cost: alt.extraCost });
  ev(d, who(d), `Alternative delivery approved: ${alt.supplier}, ${win(d, { day: alt.day, start: alt.min, end: alt.min }).replace(/ to .*/, "")}, €${alt.extraCost} more. Order with ${was} cancelled (simulated).`, [{ type: "project", id: pr.id }, { type: "job", id: fit.id }], true);
  // Reschedule in sequence: the fit-out first, then whatever waits on it.
  const chain = [fit, ...pr.jobIds.map((id) => jobOf(d, id)!).filter((j) => j.blocker?.dependsOn === fit.id)];
  let earliest = Math.max(today(d), alt.min >= 720 ? alt.day + 1 : alt.day);
  for (const job of chain) {
    job.blocker = undefined;
    const v = jobVisits(d, job.id).find((x) => x.status === "planned");
    if (!v) continue;
    const len = v.end - v.start;
    const old = win(d, v);
    const slot = suggest(d, job.trade, len, { day: earliest, min: earliest === today(d) ? fromNow(d).min : 480 }, { prefer: v.staffId || undefined, ignore: v.id, horizon: 6 });
    if (slot) Object.assign(v, { staffId: slot.staffId, day: slot.day, start: slot.start, end: slot.end });
    v.hold = undefined;
    ev(d, "system", `${job.id} ${job.title} moved from ${old} to ${win(d, v)} with ${staffName(d, v.staffId)}. Old slot released.`, [{ type: "project", id: pr.id }, { type: "job", id: job.id }, { type: "visit", id: v.id }]);
    text(d, job, `A1 Tradesmen: update on your shop refurbishment. ${job.title} is now ${win(d, v)} with ${first(staffName(d, v.staffId))}. The fittings are coming from another supplier so the work can go ahead.`, true);
    earliest = v.day + 1;
  }
  const view = projectView(d, pr);
  ev(d, "system", `${pr.id} forecast finish is now ${view.slip} ${view.slip === 1 ? "day" : "days"} behind the agreed date. Progress stays at ${view.signed} of ${view.required} until the remaining jobs are signed off.`, [{ type: "project", id: pr.id }]);
}

/* ── sales ─────────────────────────────────────────────────────────────── */

/** One follow-up task per quote, however often it is pressed. */
export const followUpQuote = (quoteId: ID): ID | undefined =>
  update((d) => followUp(d, quoteId)?.id);
function followUp(d: State, quoteId: ID, actionId?: ID): Task | undefined {
  const q = quoteOf(d, quoteId);
  if (!q || q.status !== "sent") return undefined;
  const have = d.tasks.find((t) => t.id === q.followUpTaskId);
  if (have) {
    if (actionId && !have.refs.some((r) => r.type === "action")) have.refs.push({ type: "action", id: actionId });
    return have;
  }
  const refs: Ref[] = [{ type: "quote", id: q.id }];
  if (actionId) refs.push({ type: "action", id: actionId });
  const t = task(d, { title: `Ring ${q.name} about ${q.id}: ${q.title.toLowerCase()}`, kind: "follow_up", assigneeId: "orla", due: T(today(d) + 1, "12:00"), refs });
  q.followUpTaskId = t.id;
  ev(d, who(d), `Follow-up call created for ${q.id} with Orla Keane, due tomorrow 12:00.`, [{ type: "quote", id: q.id }, { type: "task", id: t.id }], true);
  return t;
}
const STREETS = ["Cherryfield Road", "Limekiln Lane", "Wainsfort Grove", "Rossmore Avenue", "Glendown Park"];
/** Accept a quote. Makes one linked job, ready for dispatch. Pressing it again returns the same job. */
export const acceptQuote = (quoteId: ID): ID | undefined =>
  update((d) => {
    const q = quoteOf(d, quoteId);
    if (!q) return undefined;
    if (q.jobId) return q.jobId;
    if (q.status !== "sent") return undefined;
    const num = Number(q.id.replace(/\D/g, "")) || 1;
    const contactId = "CT-" + q.id;
    d.contacts.push({ id: contactId, name: q.name, phone: "085 555 01" + String(10 + (num % 89)), kind: "residential" });
    d.sites.push({ id: "ST-" + q.id, contactId, address: `${10 + (num % 90)} ${STREETS[num % STREETS.length]}, ${q.area}`, area: q.area, access: "No access notes. Ring on arrival." });
    const job = newJob(d, { contactId, siteId: "ST-" + q.id, title: q.title, trade: q.trade, value: q.value, quoteId: q.id, estimateHours: Math.min(8, Math.max(2, Math.round(q.value / 280))) });
    q.status = "accepted";
    q.jobId = job.id;
    q.lastContactDay = today(d);
    const open = d.tasks.find((t) => t.id === q.followUpTaskId && t.status === "open");
    if (open) done(d, open);
    ev(d, who(d), `${q.id} accepted by ${q.name}. ${job.id} created and sent to dispatch for a crew.`, [{ type: "quote", id: q.id }, { type: "job", id: job.id }], true);
    return job.id;
  });
export const loseQuote = (quoteId: ID, reason: string) =>
  update((d) => {
    const q = quoteOf(d, quoteId);
    if (!q || q.status !== "sent" || !reason.trim()) return;
    q.status = "lost";
    q.lostReason = reason.trim();
    const open = d.tasks.find((t) => t.id === q.followUpTaskId && t.status === "open");
    if (open) done(d, open);
    ev(d, who(d), `${q.id} marked lost: ${reason.trim().toLowerCase()}.`, [{ type: "quote", id: q.id }], true);
  });

/* ── the management queue ──────────────────────────────────────────────── */

const log = (d: State, a: Action, t: string) => a.history.push({ at: d.clock, by: who(d), text: t });
function done(d: State, t: Task) {
  t.status = "done";
  const quote = t.refs.find((r) => r.type === "quote");
  if (quote && t.kind === "follow_up") {
    const q = quoteOf(d, quote.id);
    if (q) q.lastContactDay = today(d);
  }
  for (const r of t.refs.filter((x) => x.type === "action")) {
    const a = d.actions.find((x) => x.id === r.id);
    if (!a || a.status !== "assigned") continue;
    const left = d.tasks.filter((x) => x.status === "open" && x.refs.some((y) => y.type === "action" && y.id === a.id));
    if (!left.length) {
      a.status = "resolved";
      log(d, a, "Resolved: every linked task is done.");
      ev(d, "system", `Resolved: ${a.title}.`, [{ type: "action", id: a.id }]);
    }
  }
}
export const completeTask = (taskId: ID) =>
  update((d) => {
    const t = d.tasks.find((x) => x.id === taskId);
    if (!t || t.status === "done") return;
    done(d, t);
    ev(d, who(d), `Task done: ${t.title}`, [{ type: "task", id: t.id }, ...t.refs], true);
  });

/** Approve an action. It changes the record it is about, or makes the linked task. Returns what happened. */
export const approveAction = (idOrKey: ID): { ok: boolean; reason?: string; result?: string } =>
  update((d) => {
    const a = actionOf(d, idOrKey);
    if (!a) return { ok: false, reason: "No such action." };
    if (a.status === "resolved" || a.status === "dismissed") return { ok: true, result: "Already closed." };
    const can = canApprove(d, a);
    if (!can.ok) return { ok: false, reason: can.reason };
    const p = persona(d);
    let result = "";
    let status: Action["status"] = "resolved";
    switch (a.kind) {
      case "delivery": {
        const pr = d.projects.find((x) => a.refs.some((r) => r.type === "project" && r.id === x.id));
        if (pr) approveDelivery(d, pr);
        const view = pr && projectView(d, pr);
        result = view ? `Delivery switched. Both visits rescheduled and the customer updated. Forecast slip is now ${view.slip} ${view.slip === 1 ? "day" : "days"}; progress stays ${view.signed} of ${view.required}.` : "Delivery switched.";
        break;
      }
      case "invoice": {
        const ref = a.refs.find((r) => r.type === "invoice");
        const inv = d.invoices.find((i) => i.id === ref?.id);
        if (inv && inv.status !== "issued" && inv.status !== "paid") {
          inv.status = "issued";
          inv.issuedAt = d.clock;
          inv.hold = undefined;
          ev(d, p.id, `${inv.id} approved and issued to the customer (simulated).`, [{ type: "invoice", id: inv.id }, { type: "job", id: inv.jobId }], true);
        }
        result = inv ? `${inv.id} issued for ${inv.jobId}.` : "Invoice issued.";
        break;
      }
      case "collection":
      case "rebook": {
        const ref = a.refs.find((r) => r.type === "job");
        const job = jobOf(d, ref?.id);
        if (!job) break;
        const old = jobVisits(d, job.id).find((v) => v.status === "planned");
        const len = old ? old.end - old.start : minutesOf(job);
        const slot = suggest(d, job.trade, len, { day: today(d) + 1, min: 480 }, { prefer: old?.staffId || (job.trade === "hire" ? "kevin" : undefined), ignore: old?.id });
        if (!slot) {
          const t = dutyTask(d, `No crew free in the next four days for ${job.id}. Ring the customer with options.`, [{ type: "job", id: job.id }, { type: "action", id: a.id }], 30);
          status = "assigned";
          a.assignedTo = t.assigneeId;
          result = "No eligible crew is free, so a timed duty task was raised instead.";
          break;
        }
        if (old) {
          // The missed window stays on the record; the new time is a new visit.
          old.status = "missed";
          old.late = true;
        }
        const v = newVisit(d, job, slot);
        ev(d, p.id, `${job.id} ${old ? "rebooked" : "allocated"} to ${staffName(d, slot.staffId)}, ${win(d, v)}.`, [{ type: "job", id: job.id }, { type: "visit", id: v.id }, { type: "staff", id: slot.staffId }], true);
        text(d, job, `A1 Tradesmen: ${first(staffName(d, slot.staffId))} will be with you ${win(d, v)} for ${job.title.toLowerCase()}.${old ? " This replaces the earlier time." : ""}`, true);
        result = `${job.id} is with ${staffName(d, slot.staffId)}, ${win(d, v)}. One text sent to the customer.`;
        break;
      }
      case "evidence": {
        const jobs = a.refs.filter((r) => r.type === "job");
        const t = task(d, { title: "Go through four painting close-outs with Dara Kelly and record the cause of each", kind: "review", assigneeId: "declan", due: a.due, refs: [{ type: "action", id: a.id }, { type: "staff", id: "dara" }, ...jobs], note: "A review to find the cause. Not a disciplinary step." });
        ev(d, p.id, "Supervisor review assigned to Declan Farrell.", [{ type: "action", id: a.id }, { type: "task", id: t.id }, { type: "staff", id: "dara" }], true);
        status = "assigned";
        a.assignedTo = "declan";
        result = "Review assigned to Declan Farrell. It stays open until the review is done.";
        break;
      }
      case "capacity": {
        const t = task(d, { title: "Review the plumbing ad budget once the backlog is under three days", kind: "process", assigneeId: "orla", due: T(today(d) + 3, "10:00"), refs: [{ type: "campaign", id: "g-plumb" }] });
        ev(d, p.id, "Plumbing ad budget held at its current level. Review set for Orla Keane.", [{ type: "campaign", id: "g-plumb" }, { type: "task", id: t.id }], true);
        result = "Budget held. A review is set for Orla Keane in three days.";
        break;
      }
      case "stale_quotes": {
        const made = a.refs.filter((r) => r.type === "quote").map((r) => followUp(d, r.id, a.id)).filter(Boolean) as Task[];
        const open = made.filter((t) => t.status === "open");
        if (open.length) {
          status = "assigned";
          a.assignedTo = "orla";
        }
        result = `${made.length} follow-up ${made.length === 1 ? "call" : "calls"} with Orla Keane, due tomorrow.`;
        break;
      }
    }
    a.status = status;
    log(d, a, `Approved by ${p.name}. ${result}`);
    ev(d, p.id, `Approved: ${a.title}.`, [{ type: "action", id: a.id }], true);
    return { ok: true, result };
  });
export const delegateAction = (id: ID, staffId: ID) =>
  update((d) => {
    const a = actionOf(d, id);
    const to = staffOf(d, staffId);
    if (!a || !to) return;
    const p = persona(d);
    a.status = "assigned";
    a.assignedTo = staffId;
    const t = task(d, { title: a.title, kind: "duty", assigneeId: staffId, due: a.due, refs: [{ type: "action", id: a.id }, ...a.refs], note: a.proposed });
    log(d, a, `Delegated to ${to.name} by ${p.name}.`);
    ev(d, p.id, `Delegated to ${to.name}: ${a.title}.`, [{ type: "action", id: a.id }, { type: "task", id: t.id }, { type: "staff", id: staffId }], true);
  });
export const snoozeAction = (id: ID, mins: number) =>
  update((d) => {
    const a = actionOf(d, id);
    if (!a) return;
    a.status = "snoozed";
    a.snoozedUntil = d.clock + mins;
    log(d, a, `Snoozed by ${persona(d).name} until ${hhmm(minOf(a.snoozedUntil))}${dayOf(a.snoozedUntil) > today(d) ? " tomorrow" : ""}.`);
  });
export const dismissAction = (id: ID, reason: string): { ok: boolean; reason?: string } =>
  update((d) => {
    const a = actionOf(d, id);
    if (!a) return { ok: false, reason: "No such action." };
    if (!reason.trim()) return { ok: false, reason: "Give a reason for dismissing it." };
    a.status = "dismissed";
    log(d, a, `Dismissed by ${persona(d).name}: ${reason.trim()}`);
    ev(d, who(d), `Dismissed: ${a.title}. Reason: ${reason.trim()}`, [{ type: "action", id: a.id }], true);
    return { ok: true };
  });
/** Put a snoozed or dismissed item back in the queue. It does not undo an approval. */
export const reopenAction = (id: ID) =>
  update((d) => {
    const a = actionOf(d, id);
    if (!a || (a.status !== "snoozed" && a.status !== "dismissed")) return;
    a.status = "open";
    a.snoozedUntil = undefined;
    log(d, a, `Put back in the queue by ${persona(d).name}.`);
  });

/* ── performance ───────────────────────────────────────────────────────── */

export const setTarget = (key: MetricKey, value: number) =>
  update((d) => {
    if (!Number.isFinite(value) || value <= 0) return;
    d.targets[key] = value;
    ev(d, who(d), `Demo target changed: ${key.replace("_", " ")}.`, [], true);
  });
/** Record why a job or visit missed a measure. Flags are worked out again straight away. */
export const annotate = (p: { jobId?: ID; visitId?: ID; metric: MetricKey; cause: Cause; note: string }) =>
  update((d) => {
    const by = who(d);
    if (p.visitId) {
      const v = d.visits.find((x) => x.id === p.visitId);
      if (v) Object.assign(v, { cause: p.cause, causeNote: p.note.trim() || v.causeNote, annotatedBy: by });
    } else if (p.jobId) {
      const job = jobOf(d, p.jobId);
      if (job) job.reviews = [...(job.reviews || []).filter((r) => r.metric !== p.metric), { metric: p.metric, cause: p.cause, note: p.note.trim(), by }];
    }
    const ref: Ref[] = p.jobId ? [{ type: "job", id: p.jobId }] : p.visitId ? [{ type: "visit", id: p.visitId }] : [];
    ev(d, by, `Cause recorded (${p.cause}): ${p.note.trim() || "no note"}.`, ref, true);
  });
/** Assign coaching or a process change off the back of a review. Never a disciplinary step. */
export const assignFollow = (p: { dept: Dept; staffId?: ID; metric: MetricKey; follow: "coaching" | "process"; text: string; assigneeId: ID }): ID =>
  update((d) => {
    const by = who(d);
    const about = p.staffId ? staffName(d, p.staffId) : "the team";
    const refs: Ref[] = p.staffId ? [{ type: "staff", id: p.staffId }] : [];
    const t = task(d, { title: `${p.follow === "coaching" ? "Coaching with " + about : "Process change"}: ${p.text.trim()}`, kind: p.follow, assigneeId: p.assigneeId, due: T(today(d) + 3, "17:00"), refs });
    d.perfNotes.push({ id: nid(d, "perf", "PN-"), at: d.clock, by, staffId: p.staffId, dept: p.dept, metric: p.metric, text: p.text.trim(), follow: p.follow, taskId: t.id });
    ev(d, by, `${p.follow === "coaching" ? "Coaching" : "Process change"} assigned to ${staffName(d, p.assigneeId)}: ${p.text.trim()}`, [...refs, { type: "task", id: t.id }], true);
    return t.id;
  });
