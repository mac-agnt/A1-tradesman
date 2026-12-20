import { dayOf, euro, hhmm, pct, ratio, windowLabel } from "./format";
import { capacity, live, TRADE_LABEL } from "./schedule";
import type {
  Action, ApprovalLevel, Call, CallIntent, Campaign, Channel, Dept, Event, ID, Intervention, InterventionKind, Invoice, Job, JobStatus, Lead, Method,
  Project, Quote, Ref, Role, Staff, State, Trade, Urgency, Visit,
} from "./types";

/* Everything a page shows is worked out here from the store. No page keeps its own totals. */

export const today = (s: State) => dayOf(s.clock);
export const first = (name: string) => name.split(" ")[0];
export const staffOf = (s: State, id?: ID | null) => s.staff.find((p) => p.id === id);
export const staffName = (s: State, id?: ID | null) => staffOf(s, id)?.name || (id === "reception" ? "Receptionist" : id === "system" ? "Pulse" : id === "customer" ? "Customer" : "Unassigned");
export const contactOf = (s: State, id?: ID) => s.contacts.find((c) => c.id === id);
export const siteOf = (s: State, id?: ID) => s.sites.find((c) => c.id === id);
export const jobOf = (s: State, id?: ID) => s.jobs.find((j) => j.id === id);
export const callOf = (s: State, id?: ID) => s.calls.find((c) => c.id === id);
export const quoteOf = (s: State, id?: ID) => s.quotes.find((q) => q.id === id);
export const invoiceOf = (s: State, id?: ID) => s.invoices.find((i) => i.id === id);
export const projectOf = (s: State, id?: ID) => s.projects.find((p) => p.id === id);
export const actionOf = (s: State, idOrKey?: ID) => s.actions.find((a) => a.id === idOrKey || a.key === idOrKey);

/** Who the app is signed in as for the current view. */
export function persona(s: State): Staff {
  return staffOf(s, s.role === "eugene" ? "eugene" : s.role === "duty" ? "sinead" : s.engineerId)!;
}
export const ROLE_LABEL: Record<Role, string> = { eugene: "Managing director", duty: "Duty coordinator", engineer: "Mobile engineer" };

/* ── calls ─────────────────────────────────────────────────────────────── */

export const INTENT_LABEL: Record<CallIntent, string> = {
  new_work: "New work", eta: "Arrival time", reschedule: "Reschedule", repeat_fault: "Repeat fault", complaint: "Complaint", quote: "Quote question", hire: "Hire", other: "General",
};
export const URGENCY_LABEL: Record<Urgency, string> = { routine: "Routine", soon: "Soon", urgent: "Urgent" };

/** Each call sits in exactly one bucket, so the buckets always add up to the total.
    A call nobody answered is `missed` and is never counted as handled. */
export type CallBucket = "auto" | "duty" | "eugene" | "live" | "missed";
export function bucketOf(c: Call): CallBucket {
  if (!c.answered) return "missed";
  if (c.handler === "eugene") return "eugene";
  if (c.handler === "duty") return "duty";
  return c.status === "resolved" ? "auto" : "live";
}
export const BUCKET_LABEL: Record<CallBucket, string> = {
  auto: "Handled automatically", duty: "Duty team", eugene: "Reached Eugene", live: "In progress", missed: "Not answered",
};
export const callsToday = (s: State) => s.calls.filter((c) => dayOf(c.at) === today(s)).sort((a, b) => b.at - a.at);

export function callStats(s: State) {
  const calls = callsToday(s);
  const n = (b: CallBucket) => calls.filter((c) => bucketOf(c) === b).length;
  const st = {
    total: calls.length, auto: n("auto"), duty: n("duty"), eugene: n("eugene"), live: n("live"), missed: n("missed"),
    answered: calls.filter((c) => c.answered).length,
    resolved: calls.filter((c) => c.answered && c.status === "resolved").length,
    pending: calls.filter((c) => c.answered && c.status === "pending").length,
    escalated: calls.filter((c) => c.escalated).length,
    line: "",
  };
  st.line = `${st.total} ${st.total === 1 ? "call" : "calls"} · ${st.auto} handled automatically · ${st.duty} duty team · ${st.eugene} Eugene`;
  return st;
}

export const INTERVENTION_LABEL: Record<InterventionKind, string> = {
  manual_booking: "Manual booking", copying_details: "Copying details", chasing_crew: "Chasing crews", relaying_update: "Relaying updates",
};
export function interventionStats(s: State) {
  const list = s.interventions.filter((i) => dayOf(i.at) === today(s)).sort((a, b) => a.at - b.at);
  const byKind = {} as Record<InterventionKind, Intervention[]>;
  (Object.keys(INTERVENTION_LABEL) as InterventionKind[]).forEach((k) => (byKind[k] = list.filter((i) => i.kind === k)));
  return { total: list.length, list, byKind };
}

const hasRef = (refs: Ref[], type: Ref["type"], id: ID) => refs.some((r) => r.type === type && r.id === id);
export const refEvents = (s: State, type: Ref["type"], id: ID): Event[] => s.events.filter((e) => hasRef(e.refs, type, id)).sort((a, b) => a.at - b.at);
/** How many things a person did by hand for this record. Zero is the proof a call needed nobody. */
export const manualTouches = (s: State, type: Ref["type"], id: ID) => refEvents(s, type, id).filter((e) => e.manual).length;
export const jobCalls = (s: State, jobId: ID) => s.calls.filter((c) => c.jobIds.includes(jobId)).sort((a, b) => a.at - b.at);
export const contactJobs = (s: State, contactId?: ID) => (contactId ? s.jobs.filter((j) => j.contactId === contactId).sort((a, b) => b.createdAt - a.createdAt) : []);
export const jobNotes = (s: State, jobId: ID) => s.notifications.filter((n) => n.jobId === jobId).sort((a, b) => a.at - b.at);

/* ── jobs ──────────────────────────────────────────────────────────────── */

export const JOB_STATUS_LABEL: Record<JobStatus, string> = {
  unscheduled: "Needs a crew", scheduled: "Scheduled", in_progress: "On site", left_site: "Left site, not signed off", signed_off: "Signed off", reopened: "Reopened", cancelled: "Cancelled",
};
export const isOpen = (j: Job) => j.status !== "signed_off" && j.status !== "cancelled";
export const jobVisits = (s: State, jobId: ID) => s.visits.filter((v) => v.jobId === jobId).sort((a, b) => a.day - b.day || a.start - b.start);
/** The visit that matters now: the one on site, else the next planned, else the last one. */
export function currentVisit(s: State, job: Job): Visit | undefined {
  const vs = jobVisits(s, job.id).filter(live);
  return vs.find((v) => v.status === "on_site") || vs.find((v) => v.status === "planned") || vs[vs.length - 1];
}
export const jobAssignee = (s: State, job: Job) => staffOf(s, currentVisit(s, job)?.staffId);
export const visitWindow = (s: State, v?: Visit) => (v ? windowLabel(s.baseDate, v.day, v.start, v.end, s.clock) : "Not scheduled");

/** A job is late when a promise to the customer has been missed and the job is still open. */
export function lateReason(s: State, job: Job): string | null {
  if (!isOpen(job)) return null;
  const vs = jobVisits(s, job.id).filter(live);
  const missed = vs.find((v) => v.late && v.status !== "done");
  if (missed) return missed.causeNote || (missed.status === "planned" ? "Arrival window passed and nobody has checked in." : "Checked in after the arrival window.");
  const overdue = vs.find((v) => v.status === "planned" && !v.hold && v.day * 1440 + v.end < s.clock);
  if (overdue) return "Arrival window passed and nobody has checked in.";
  if (job.deadline !== undefined && job.deadline < s.clock) return job.status === "unscheduled" ? "Past its date and no crew allocated." : "Past its agreed date.";
  return null;
}
export const isLate = (s: State, job: Job) => lateReason(s, job) !== null;

/** What still stops this job being closed, each written as the thing to do. Empty means it can be signed off. */
export function closeBlockers(job: Job): string[] {
  const out: string[] = [];
  const open = job.checklist.filter((c) => !c.done);
  if (open.length) out.push(open.length === 1 ? `Tick off the last checklist item: ${open[0].label.toLowerCase()}.` : `Tick off ${open.length} checklist items, starting with: ${open[0].label.toLowerCase()}.`);
  if (!job.evidence.some((e) => e.kind === "before")) out.push("Add a before photo.");
  if (!job.evidence.some((e) => e.kind === "after")) out.push("Add an after photo.");
  if (!job.actualHours) out.push("Record the time spent.");
  return out;
}

export type CommercialKey = "none" | "not_ready" | "draft" | "held" | "review" | "invoiced" | "paid";
export const COMMERCIAL_LABEL: Record<CommercialKey, string> = {
  none: "No charge", not_ready: "Not ready to bill", draft: "Draft, goes on the 17:00 run", held: "Invoice held", review: "Awaiting billing review", invoiced: "Invoiced", paid: "Paid",
};
export function commercial(s: State, job: Job): { key: CommercialKey; label: string; invoice?: Invoice } {
  const invoice = invoiceOf(s, job.invoiceId);
  let key: CommercialKey;
  if (!invoice) key = job.returnOf || (!job.value && job.status === "signed_off") ? "none" : "not_ready";
  else if (invoice.status === "paid") key = "paid";
  else if (invoice.status === "issued") key = invoice.flag ? "held" : "invoiced";
  else if (invoice.status === "review") key = "review";
  else key = invoice.hold || invoice.flag ? "held" : "draft";
  return { key, label: COMMERCIAL_LABEL[key], invoice };
}
/** Finished work that has not been invoiced yet. */
export const awaitingBilling = (s: State, job: Job) => job.status === "signed_off" && ["draft", "held", "review"].includes(commercial(s, job).key);

export function nextStep(s: State, job: Job): string {
  const v = currentVisit(s, job);
  if (job.blocker) return "Blocked: " + job.blocker.reason;
  switch (job.status) {
    case "unscheduled": return "Allocate a crew";
    case "reopened": return v && v.status === "planned" ? "Return visit " + visitWindow(s, v) : "Book the return visit";
    case "scheduled": return v ? "Visit " + visitWindow(s, v) : "Allocate a crew";
    case "in_progress": {
      const b = closeBlockers(job);
      return b.length ? b[0] : "Get the customer's sign-off";
    }
    case "left_site": {
      const b = closeBlockers(job);
      return b.length ? b[0] : "Get the customer's sign-off";
    }
    case "signed_off": {
      const c = commercial(s, job);
      return c.key === "review" ? "Billing review" : c.key === "held" ? c.invoice?.flag || c.invoice?.hold || "Clear the invoice hold" : c.key === "draft" ? "Invoice goes on the 17:00 run" : "Nothing: complete";
    }
    default: return "Nothing";
  }
}

export type JobFilter = "all" | "active" | "late" | "blocked" | "billing" | "signoffs" | "today";
export const JOB_FILTER_LABEL: Record<JobFilter, string> = {
  all: "All jobs", active: "Active", late: "Late", blocked: "Blocked", billing: "Awaiting billing", signoffs: "Outstanding sign-offs", today: "On today",
};
export function matchJob(s: State, job: Job, f: JobFilter): boolean {
  switch (f) {
    case "active": return isOpen(job);
    case "late": return isLate(s, job);
    case "blocked": return !!job.blocker;
    case "billing": return awaitingBilling(s, job);
    case "signoffs": return job.status === "left_site" || (job.status === "in_progress" && jobVisits(s, job.id).every((v) => v.status === "done"));
    case "today": return jobVisits(s, job.id).some((v) => v.day === today(s) && live(v));
    default: return true;
  }
}
export function jobCounts(s: State) {
  const n = (f: JobFilter) => s.jobs.filter((j) => matchJob(s, j, f)).length;
  const billing = s.jobs.filter((j) => matchJob(s, j, "billing"));
  return {
    active: n("active"), late: n("late"), blocked: n("blocked"), signoffs: n("signoffs"), today: n("today"),
    billing: billing.length, billingValue: billing.reduce((t, j) => t + j.value, 0),
    blockedProjects: s.projects.filter((p) => p.jobIds.some((id) => jobOf(s, id)?.blocker)).length,
    unassigned: s.jobs.filter((j) => j.status === "unscheduled" || (j.status === "reopened" && !jobVisits(s, j.id).some((v) => v.status === "planned"))).length,
  };
}
/** Everything that happened to a job, oldest first: its own events and those of its visits. */
export function jobTimeline(s: State, job: Job): Event[] {
  const visitIds = jobVisits(s, job.id).map((v) => v.id);
  return s.events.filter((e) => e.refs.some((r) => (r.type === "job" && r.id === job.id) || (r.type === "visit" && visitIds.includes(r.id)))).sort((a, b) => a.at - b.at);
}
export const returnVisits = (s: State, jobId: ID) => s.jobs.filter((j) => j.returnOf === jobId);

/* ── projects ──────────────────────────────────────────────────────────── */

export type ProjectJob = { job: Job; visit?: Visit; assignee?: Staff; signed: boolean; baseline: number; forecast: number; slip: number; waitsOn?: Job };
export function projectView(s: State, p: Project) {
  const jobs = p.jobIds.map((id) => jobOf(s, id)!).filter(Boolean);
  const rows: ProjectJob[] = [];
  const done: Record<ID, number> = {};
  for (const job of jobs) {
    const vs = jobVisits(s, job.id).filter(live);
    const visit = currentVisit(s, job);
    const signed = job.status === "signed_off";
    const planned = vs.length ? vs[vs.length - 1].day : today(s);
    const baseline = job.deadline !== undefined ? dayOf(job.deadline) : planned;
    let forecast = signed ? dayOf(job.signoff!.at) : Math.max(planned, today(s));
    let waitsOn: Job | undefined;
    if (!signed) {
      for (const dep of job.dependsOn || []) {
        const d = jobOf(s, dep);
        if (d && d.status !== "signed_off" && done[dep] + 1 > forecast) {
          forecast = done[dep] + 1;
          waitsOn = d;
        } else if (d && d.status !== "signed_off" && !waitsOn && job.blocker?.dependsOn === dep) waitsOn = d;
      }
      const del = p.deliveries.find((d) => d.blocksJobId === job.id && d.status !== "delivered");
      // Goods that land after midday are fitted the next morning.
      if (del) forecast = Math.max(forecast, del.etaMin >= 720 ? del.etaDay + 1 : del.etaDay);
    }
    done[job.id] = forecast;
    rows.push({ job, visit, assignee: staffOf(s, visit?.staffId), signed, baseline, forecast, slip: signed ? 0 : Math.max(0, forecast - baseline), waitsOn });
  }
  const required = rows.filter((r) => r.job.required);
  const forecastFinish = Math.max(...rows.map((r) => r.forecast));
  const delivery = p.deliveries.find((d) => d.status === "delayed");
  return {
    project: p, rows, required: required.length, signed: required.filter((r) => r.signed).length,
    forecastFinish, slip: Math.max(0, forecastFinish - p.baselineFinish), delivery, blocked: rows.filter((r) => r.job.blocker),
    rootCause: delivery ? `Root cause: late delivery from ${delivery.supplier}, the supplier.` : null,
  };
}

/* ── sales and marketing ───────────────────────────────────────────────── */

export const CHANNEL_LABEL: Record<Channel, string> = { google: "Google Ads", meta: "Meta", organic: "Organic", referral: "Referrals", unknown: "Unknown" };
export const METHOD_LABEL: Record<Method, string> = { phone: "Phone", web_form: "Web form", email: "Email", whatsapp: "WhatsApp" };
/** The acquisition cohort: enquiries that arrived in the thirty days up to yesterday. */
export const COHORT = { from: -30, to: -1 };
export type CohortFilter = { campaignId?: ID; channel?: Channel };
export type Stage = "leads" | "qualified" | "quotes" | "wins" | "invoiced";
export const STAGE_LABEL: Record<Stage, string> = { leads: "Unique leads", qualified: "Qualified", quotes: "Quotes sent", wins: "Won", invoiced: "Invoiced" };

export function cohort(s: State, f: CohortFilter = {}) {
  const camps = s.campaigns.filter((c) => (!f.campaignId || c.id === f.campaignId) && (!f.channel || c.channel === f.channel));
  const ids = new Set(camps.map((c) => c.id));
  const rows = s.leads.filter((l) => ids.has(l.campaignId) && l.day >= COHORT.from && l.day <= COHORT.to);
  const leads = rows.filter((l) => !l.duplicateOf);
  const duplicates = rows.filter((l) => l.duplicateOf);
  const qualified = leads.filter((l) => l.qualified);
  const leadIds = new Set(leads.map((l) => l.id));
  const quotes = s.quotes.filter((q) => leadIds.has(q.leadId));
  const wins = quotes.filter((q) => q.status === "accepted");
  const lost = quotes.filter((q) => q.status === "lost");
  const open = quotes.filter((q) => q.status === "sent");
  const jobs = wins.map((q) => jobOf(s, q.jobId)).filter(Boolean) as Job[];
  const invoices = jobs.map((j) => invoiceOf(s, j.invoiceId)).filter((i): i is Invoice => !!i && (i.status === "issued" || i.status === "paid"));
  const spend = camps.reduce((t, c) => t + c.spend, 0);
  const booked = wins.reduce((t, q) => t + q.value, 0);
  const invoiced = invoices.reduce((t, i) => t + i.amount, 0);
  const costs = invoices.reduce((t, i) => t + i.directCost, 0);
  const div = (a: number, b: number) => (b ? a / b : NaN);
  return {
    campaigns: camps, rows, leads, duplicates, qualified, quotes, wins, lost, open, jobs, invoices,
    spend, booked, invoiced, costs, grossProfit: invoiced - costs,
    costPerLead: div(spend, leads.length), acquisitionCost: div(spend, wins.length), winRate: div(wins.length, quotes.length),
    roas: div(booked, spend), invoicedReturn: div(invoiced, spend),
    show: {
      spend: euro(spend), booked: euro(booked), invoiced: euro(invoiced), grossProfit: euro(invoiced - costs),
      costPerLead: spend ? euro(div(spend, leads.length), 0) : "No spend", acquisitionCost: spend && wins.length ? euro(div(spend, wins.length), 0) : spend ? "No wins yet" : "No spend",
      winRate: pct(div(wins.length, quotes.length)), roas: spend ? ratio(div(booked, spend)) : "No spend", invoicedReturn: spend ? ratio(div(invoiced, spend)) : "No spend",
    },
  };
}
export type Cohort = ReturnType<typeof cohort>;

export function lostReasons(c: Cohort) {
  const m = new Map<string, Quote[]>();
  c.lost.forEach((q) => m.set(q.lostReason || "Not recorded", [...(m.get(q.lostReason || "Not recorded") || []), q]));
  return [...m.entries()].map(([reason, quotes]) => ({ reason, quotes })).sort((a, b) => b.quotes.length - a.quotes.length);
}
const median = (xs: number[]) => {
  if (!xs.length) return NaN;
  const a = xs.slice().sort((x, y) => x - y);
  return a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2;
};
/** Minutes to a first response, by how the enquiry arrived. Phone is answered at once by the receptionist. */
export function responseTimes(c: Cohort) {
  return (Object.keys(METHOD_LABEL) as Method[]).map((method) => {
    const ls = c.leads.filter((l) => l.method === method);
    return { method, label: METHOD_LABEL[method], leads: ls, median: median(ls.map((l) => l.responseMins)), slow: ls.filter((l) => l.responseMins > 60) };
  });
}
/** A quote is stale after a week with no contact. */
export const STALE_DAYS = 7;
export function quoteQueue(s: State) {
  const t = today(s);
  return s.quotes
    .filter((q) => q.status === "sent")
    .map((q) => ({ quote: q, age: t - q.sentDay, quiet: t - q.lastContactDay, stale: t - q.lastContactDay >= STALE_DAYS, task: s.tasks.find((x) => x.id === q.followUpTaskId) }))
    .sort((a, b) => b.quiet - a.quiet || b.quote.value - a.quote.value);
}
export const TRADES: Trade[] = ["plumbing", "boiler", "roofing", "painting", "construction", "hire"];
/** Booked share of the next three working days per trade, from tomorrow. */
export const capacities = (s: State) => TRADES.map((t) => capacity(s, t, today(s) + 1));
/** Should this campaign get more money? Only if the crews it feeds can start the work. */
export function spendAdvice(s: State, camp: Campaign): { more: boolean; text: string } {
  if (camp.trade === "mixed" || !camp.spend) return { more: false, text: "No ad spend on this source, so there is nothing to raise." };
  const cap = capacity(s, camp.trade, today(s) + 1);
  const c = cohort(s, { campaignId: camp.id });
  const label = TRADE_LABEL[camp.trade].toLowerCase();
  if (cap.full) return { more: false, text: `${TRADE_LABEL[camp.trade]} crews are ${pct(cap.used)} booked for the next three days. Clear the backlog before raising spend: more leads now would wait.` };
  if (!(c.roas >= 3)) return { more: false, text: `Booked work is ${c.show.roas} spend. Look at lost reasons and response times before raising spend.` };
  return { more: true, text: `${TRADE_LABEL[camp.trade]} crews are ${pct(cap.used)} booked for the next three days and booked work is ${c.show.roas} spend. There is room to take more ${label} leads.` };
}
export const leadOf = (s: State, id?: ID): Lead | undefined => s.leads.find((l) => l.id === id);

/* ── actions ───────────────────────────────────────────────────────────── */

export const LEVEL_LABEL: Record<ApprovalLevel, string> = { duty: "Duty team", manager: "Manager", director: "Managing director" };
export const DEPT_LABEL: Record<Dept, string> = {
  intake: "Intake", estimating: "Estimating", dispatch: "Dispatch", plumbing: "Plumbing and heating", roofing: "Roofing", painting: "Painting",
  construction: "Construction", hire: "Skip and portaloo hire", projects: "Project delivery", billing: "Billing",
};
const RANK: Record<ApprovalLevel, number> = { duty: 1, manager: 2, director: 3 };
/** Eugene can approve anything. The duty coordinator can approve duty-level items only. */
export function canApprove(s: State, a: Action): { ok: boolean; reason?: string } {
  const have = s.role === "eugene" ? 3 : s.role === "duty" ? 1 : 0;
  return have >= RANK[a.level] ? { ok: true } : { ok: false, reason: `Needs ${LEVEL_LABEL[a.level].toLowerCase()} approval.` };
}
export const isLive = (s: State, a: Action) => a.status === "open" || (a.status === "snoozed" && (a.snoozedUntil ?? 0) <= s.clock);
/** The ranked queue. `mine` keeps to what the signed-in role may act on. */
export function actionQueue(s: State, mine = false) {
  const list = s.actions.slice().sort((a, b) => b.rank - a.rank);
  const seen = mine && s.role === "duty" ? list.filter((a) => a.level === "duty") : list;
  return {
    open: seen.filter((a) => isLive(s, a)),
    assigned: seen.filter((a) => a.status === "assigned"),
    snoozed: seen.filter((a) => a.status === "snoozed" && !isLive(s, a)),
    closed: seen.filter((a) => a.status === "resolved" || a.status === "dismissed"),
  };
}
export const actionTasks = (s: State, a: Action) => s.tasks.filter((t) => t.refs.some((r) => r.type === "action" && r.id === a.id));
/** The three most urgent decisions still waiting. Assigned, resolved and dismissed items leave Home. */
export const homeDecisions = (s: State) => actionQueue(s, true).open.slice(0, 3);

/* ── labels for record links ───────────────────────────────────────────── */

export function refLabel(s: State, r: Ref): string {
  switch (r.type) {
    case "job": { const j = jobOf(s, r.id); return j ? `${j.id} ${j.title}` : r.id; }
    case "call": { const c = callOf(s, r.id); return c ? `Call ${hhmm(c.at)} ${c.callerName}` : r.id; }
    case "quote": { const q = quoteOf(s, r.id); return q ? `${q.id} ${q.name}` : r.id; }
    case "project": return projectOf(s, r.id) ? `${r.id} ${projectOf(s, r.id)!.name}` : r.id;
    case "invoice": return r.id;
    case "staff": return staffName(s, r.id);
    case "campaign": return s.campaigns.find((c) => c.id === r.id)?.name || r.id;
    case "task": return s.tasks.find((t) => t.id === r.id)?.title || r.id;
    default: return r.id;
  }
}
