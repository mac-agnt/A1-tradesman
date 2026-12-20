import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Avatar, Btn, Card, Chip, Drawer, Empty, IconBtn, Menu, PageHead, SectionHead, Seg, type MenuItem, type Tone } from "../../../components/ui";
import { getState, useA1 } from "../../../a1/store";
import { openA1, useNav } from "../../../a1/nav";
import { assignJob, checkMove, completeTask, markBack, markOff, moveVisit, suggestForJob } from "../../../a1/actions";
import { dayVisits, eligible, engineers, live, suggest, TRADE_LABEL, TRAVEL, type Slot } from "../../../a1/schedule";
import { dateLabel, dayLabel, dayOf, hhmm, minOf, span, when, windowLabel } from "../../../a1/format";
import { contactOf, first, jobOf, jobVisits, lateReason, siteOf, staffName, staffOf, today, TRADES } from "../../../a1/selectors";
import type { Cause, ID, Job, Staff, State, Task, Trade, Visit } from "../../../a1/types";
import { KV, Note, RefLink, Refs, Sms, Who } from "./shared";
import "../../../styles/a1-dispatch.css";

/* Dispatch: each crew's day on one board, unassigned work with the earliest eligible crew,
   and a checked way to move a booking. Every count is worked out from the store on render. */

const DAY_START = 480;
const DAY_END = 1020;
const DAY_SPAN = DAY_END - DAY_START;
/** The shortest piece of work the scheduler books. A gap smaller than this is not offered as free. */
const MIN_JOB = 60;
const OFF_REASONS = ["Sick", "Vehicle off the road", "Training"];
const SHORT_TRADE: Record<Trade, string> = { plumbing: "Plumbing", boiler: "Boilers", roofing: "Roofing", painting: "Painting", construction: "Construction", hire: "Hire" };
const CAUSE_WORD: Record<Cause, string> = { supplier: "supplier", dispatch: "dispatch", access: "access", individual: "under review", weather: "weather" };

const cls = (...xs: (string | false | null | undefined)[]) => xs.filter(Boolean).join(" ");
const clamp = (m: number) => Math.min(DAY_END, Math.max(DAY_START, m));
const pos = (m: number) => ((clamp(m) - DAY_START) / DAY_SPAN) * 100;
/** A day or window label for the middle of a sentence: "tomorrow 14:00", "Thu 24 Dec 14:00". */
const lower = (w: string) => (/^(Today|Tomorrow|Yesterday)/.test(w) ? w[0].toLowerCase() + w.slice(1) : w.replace(/^(\p{L}+),/u, "$1"));
const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
/** The next half hour a visit could start today, the same rule the store uses. */
const nextStart = (s: State) => Math.ceil((minOf(s.clock) + 30) / 30) * 30;
const dayWord = (s: State, day: number) => lower(dayLabel(s.baseDate, day, today(s)));
const slotWindow = (s: State, x: { day: number; start: number; end: number }) => lower(windowLabel(s.baseDate, x.day, x.start, x.end, s.clock));
const skillWords = (p: Staff) => p.skills.map((t) => TRADE_LABEL[t]).join(", ");

/* ── what a visit looks like on the board ──────────────────────────────── */

/** `short` is the same status in a word or two, for a block too narrow for the full label. */
type Look = { kind: "done" | "ended" | "on" | "planned" | "held" | "late"; word: string; short: string; tone: Tone; detail?: string };
function lookOf(s: State, v: Visit, job: Job): Look {
  const cause = v.cause ? CAUSE_WORD[v.cause] : "";
  if (v.status === "planned" && v.hold) return { kind: "held", word: "Held, provisional", short: "Held", tone: "neutral", detail: v.hold };
  const overdue = v.status === "planned" && v.day * 1440 + v.end < s.clock;
  if (v.status !== "done" && (v.late || overdue)) {
    const where = v.status === "on_site" ? "Late, on site" : "Late";
    return {
      kind: "late",
      short: "Late",
      word: cause ? `${where}, ${cause}` : where,
      tone: "warn",
      detail: v.causeNote || (v.status === "on_site" && v.checkIn !== undefined ? `Checked in ${hhmm(minOf(v.checkIn))}, after the arrival window. Cause not recorded yet.` : "Arrival window passed and nobody has checked in."),
    };
  }
  if (v.status === "on_site") return { kind: "on", word: "On site", short: "On site", tone: "info", detail: v.checkIn !== undefined ? `Checked in ${hhmm(minOf(v.checkIn))}.` : undefined };
  if (v.status === "done") {
    const word = job.status === "signed_off" ? "Done, signed off" : job.status === "left_site" ? "Left site, not signed off" : "Visit done";
    // Only a signed-off job reads as complete. A visit that ended without sign-off is drawn as ended, not done.
    return { kind: job.status === "signed_off" ? "done" : "ended", word, short: job.status === "signed_off" ? "Done" : job.status === "left_site" ? "Left site" : "Visit done", tone: job.status === "signed_off" ? "ok" : job.status === "left_site" ? "warn" : "neutral", detail: v.late ? `Arrived late${cause ? ", " + cause : ""}.` : undefined };
  }
  return { kind: "planned", word: "Planned", short: "Planned", tone: "neutral" };
}

/** Where a visit is drawn. One that has started is drawn at its actual times, so a call-out that pushed the next job shows. */
function drawn(s: State, v: Visit): { start: number; end: number; actual: boolean } {
  if (v.checkIn === undefined || dayOf(v.checkIn) !== v.day) return { start: v.start, end: v.end, actual: false };
  const start = minOf(v.checkIn);
  const end = v.checkOut !== undefined ? minOf(v.checkOut) : Math.max(start + (v.end - v.start), v.day === today(s) ? minOf(s.clock) : 0);
  return { start, end: Math.max(end, start + 10), actual: true };
}

/** Travel bands for a lane: 30 minutes either side of each visit, merged where they meet. */
function travelBands(spans: { start: number; end: number }[]): [number, number][] {
  const out: [number, number][] = [];
  for (const x of spans.map((d) => [clamp(d.start - TRAVEL), clamp(d.end + TRAVEL)] as [number, number]).sort((a, b) => a[0] - b[0])) {
    const last = out[out.length - 1];
    if (last && x[0] <= last[1]) last[1] = Math.max(last[1], x[1]);
    else out.push(x);
  }
  return out;
}

/** The stretches a new visit could go in: inside the shift, clear of every visit and its travel time. */
function freeGaps(s: State, p: Staff, day: number): [number, number][] {
  const t = today(s);
  if (p.off[day] || day < t) return [];
  const floor = day === t ? nextStart(s) : 0;
  const out: [number, number][] = [];
  const push = (a: number, b: number) => {
    const from = Math.ceil(Math.max(a, floor) / 30) * 30;
    if (b - from >= MIN_JOB) out.push([from, b]);
  };
  let cursor = p.shift[0];
  for (const v of dayVisits(s, p.id, day)) {
    push(cursor, v.start - TRAVEL);
    cursor = Math.max(cursor, v.end + TRAVEL);
  }
  push(cursor, p.shift[1]);
  return out;
}

/* ── unassigned work ───────────────────────────────────────────────────── */

type Item = { key: string; job: Job; visit?: Visit; slot: Slot | null; why: string; late: string | null; tasks: Task[] };

function whyHere(s: State, job: Job, visit?: Visit): string {
  if (visit) {
    const away = engineers(s).filter((p) => p.off[visit.day] && eligible(p, job.trade));
    const was = `It was booked ${slotWindow(s, visit)}.`;
    return away.length === 1 ? `Crew unavailable: ${away[0].name} is off ${dayWord(s, visit.day)} (${away[0].off[visit.day].toLowerCase()}). ${was}` : `Crew unavailable: the crew booked for this visit was taken off the day. ${was}`;
  }
  if (job.status === "reopened") return "Reopened after sign-off and no return visit is booked yet.";
  if (job.notes) return job.notes;
  if (job.returnOf) return `Return visit for ${job.returnOf}, not yet given to a crew.`;
  if (job.quoteId) return `New from accepted quote ${job.quoteId}, ready for a crew.`;
  if (job.callId) return "New from a call, not yet given to a crew.";
  return "Not yet given to a crew.";
}

function unassignedWork(s: State): Item[] {
  const t = today(s);
  const out: Item[] = [];
  const seen = new Set<ID>();
  const tasksFor = (job: Job, visit?: Visit) =>
    s.tasks.filter((x) => x.kind === "duty" && x.status === "open" && x.refs.some((r) => (visit && r.type === "visit" ? r.id === visit.id : !visit && r.type === "job" && r.id === job.id)));
  for (const v of s.visits) {
    if (v.staffId !== null || v.status !== "planned") continue;
    const job = jobOf(s, v.jobId);
    if (!job || job.status === "cancelled" || job.status === "signed_off") continue;
    seen.add(job.id);
    const slot = suggest(s, job.trade, v.end - v.start, v.day > t ? { day: v.day, min: DAY_START } : { day: t, min: nextStart(s) }, { ignore: v.id });
    out.push({ key: v.id, job, visit: v, slot, why: whyHere(s, job, v), late: lateReason(s, job), tasks: tasksFor(job, v) });
  }
  for (const job of s.jobs) {
    if (seen.has(job.id)) continue;
    const planned = jobVisits(s, job.id).some((v) => v.status === "planned" && live(v));
    if (job.status !== "unscheduled" && !(job.status === "reopened" && !planned)) continue;
    out.push({ key: job.id, job, slot: suggestForJob(s, job.id), why: whyHere(s, job), late: lateReason(s, job), tasks: tasksFor(job) });
  }
  const due = (i: Item) => (i.job.deadline !== undefined ? i.job.deadline : i.visit ? i.visit.day * 1440 + i.visit.start : Infinity);
  return out.sort((a, b) => Number(!!b.late) - Number(!!a.late) || due(a) - due(b) || a.job.createdAt - b.job.createdAt);
}

type Outcome = { tone: Tone; title: string; body: string; noteIds: ID[]; show?: { day: number; staffId: ID; jobId: ID } };

/* ── the page ──────────────────────────────────────────────────────────── */

export function Dispatch() {
  const s = useA1();
  const [nav, setNav] = useNav("Dispatch");
  const root = useRef<HTMLDivElement>(null);
  const [placed, setPlaced] = useState<Outcome | null>(null);
  const [crewMsg, setCrewMsg] = useState<Outcome | null>(null);

  const t = today(s);
  const navDay = nav.day === undefined || nav.day === "" ? NaN : Number(nav.day);
  const day = Number.isFinite(navDay) ? navDay : t;
  const trade = TRADES.includes(nav.trade as Trade) ? (nav.trade as Trade) : "all";
  const hiJob = typeof nav.jobId === "string" ? nav.jobId : "";
  const openVisit = typeof nav.visitId === "string" ? s.visits.find((v) => v.id === nav.visitId) : undefined;

  const crew = engineers(s);
  const lanes = crew.filter((p) => trade === "all" || p.skills.includes(trade));
  const selected = crew.find((p) => p.id === nav.staffId) || lanes[0] || crew[0];
  const booked = (d: number) => s.visits.filter((v) => v.day === d && live(v) && v.staffId).length;
  const crewsOn = crew.filter((p) => !p.off[day]).length;
  const items = unassignedWork(s);
  const shownItems = items.filter((i) => trade === "all" || i.job.trade === trade);
  const duty = s.tasks.filter((x) => x.kind === "duty" && x.status === "open").sort((a, b) => a.due - b.due);
  const dutyDone = s.tasks.filter((x) => x.kind === "duty" && x.status === "done").length;

  const days = Array.from({ length: 5 }, (_, i) => t + i);
  if (!days.includes(day)) days.push(day);
  days.sort((a, b) => a - b);
  const isToday = day === t;
  const nowMin = minOf(s.clock);
  const showNow = isToday && nowMin >= DAY_START && nowMin <= DAY_END;

  /* A deep link to a job or a visit turns the board to the day it is on. */
  const handled = useRef("");
  useEffect(() => {
    const key = hiJob + "|" + (typeof nav.visitId === "string" ? nav.visitId : "");
    if (key === "|" || handled.current === key) return;
    handled.current = key;
    const st = getState();
    let v = typeof nav.visitId === "string" ? st.visits.find((x) => x.id === nav.visitId) : undefined;
    if (!v && hiJob && !unassignedWork(st).some((i) => i.job.id === hiJob)) {
      const vs = jobVisits(st, hiJob).filter((x) => live(x) && x.staffId);
      v = vs.find((x) => x.status === "on_site") || vs.find((x) => x.status === "planned") || vs[vs.length - 1];
    }
    if (v && v.staffId && v.day !== day) setNav({ day: v.day });
  });
  const scrolled = useRef("");
  useEffect(() => {
    if (!hiJob || scrolled.current === hiJob || !root.current) return;
    const hit = Array.from(root.current.querySelectorAll<HTMLElement>(`[data-a1d-job="${CSS.escape(hiJob)}"]`)).find((el) => el.offsetParent !== null);
    if (!hit) return;
    scrolled.current = hiJob;
    hit.scrollIntoView({ block: "center" });
  });

  const jump = (selector: string, focus = false) => {
    const el = root.current?.querySelector<HTMLElement>(selector);
    if (!el) return;
    el.scrollIntoView({ block: "center" });
    if (focus) el.focus({ preventScroll: true });
  };
  const placeNext = () => {
    if (!shownItems.length && trade !== "all") setNav({ trade: "all" });
    window.setTimeout(() => jump(".a1d-un .ui-btn.is-primary", true), 0);
  };

  if (s.role === "engineer") {
    return (
      <div className="ui-page a1d">
        <PageHead title="Dispatch" sub="The dispatch board is for the scheduler and the duty coordinator." />
        <Card>
          <Empty title="Your own list is on the crew view" sub="Dispatch shows every crew's day, so it stays with the office." action={<Btn variant="primary" onClick={() => openA1("Crew")}>Open my list</Btn>} />
        </Card>
      </div>
    );
  }

  /* ── actions ── */

  const place = (it: Item) => {
    const { job, visit, slot } = it;
    const customer = contactOf(s, job.contactId)?.name || "the customer";
    const before = getState().notifications.length;
    const made = () => getState().notifications.slice(before).map((n) => n.id);
    const texts = (ids: ID[]) => (ids.length === 1 ? `One text to ${customer} was created.` : ids.length ? `${ids.length} texts to ${customer} were created.` : "No text was created.");
    if (slot) {
      const r = visit ? moveVisit(visit.id, slot.staffId, slot.day, slot.start) : assignJob(job.id, slot);
      if (!r.ok) return setPlaced({ tone: "warn", title: `${job.id} was not placed`, body: r.reason || "That slot is no longer free. Nothing was changed.", noteIds: [] });
      const ids = made();
      return setPlaced({
        tone: "ok", title: `${job.id} placed`, noteIds: ids, show: { day: slot.day, staffId: slot.staffId, jobId: job.id },
        body: `${job.title} went to ${staffName(s, slot.staffId)}, ${slotWindow(s, slot)}. ${texts(ids)}`,
      });
    }
    const r = assignJob(job.id);
    const ids = made();
    if (r.ok) return setPlaced({ tone: "ok", title: `${job.id} placed`, body: `A crew came free and ${job.title.toLowerCase()} was booked. ${texts(ids)}`, noteIds: ids });
    const task = getState().tasks.find((x) => x.id === r.taskId);
    setPlaced({
      tone: "warn", title: `Duty task raised for ${job.id}`, noteIds: [],
      body: `${r.reason || "No eligible crew is free."}${task ? ` It is with ${staffName(s, task.assigneeId)}, due ${lower(when(s.baseDate, task.due, s.clock))}.` : ""}`,
    });
  };

  const setOff = (p: Staff, reason: string) => {
    const r = markOff(p.id, day, reason);
    const parts = [`${p.name} is off ${dayWord(s, day)}: ${reason.toLowerCase()}.`];
    parts.push(r.moved ? `${plural(r.moved, "planned visit")} returned to unassigned.` : "No planned visits were affected.");
    const raised = r.uncovered === 1 ? "a timed duty task was raised" : `${r.uncovered} timed duty tasks were raised`;
    if (r.uncovered && r.uncovered === r.moved) parts.push(`Nobody else with the skill is free that day, so ${raised}.`);
    else if (r.uncovered) parts.push(`${r.uncovered} of them ${r.uncovered === 1 ? "has" : "have"} no same-day cover, so ${raised}.`);
    else if (r.moved) parts.push("Same-day cover is suggested for each one above.");
    setCrewMsg({ tone: r.moved ? "warn" : "neutral", title: "Crew marked unavailable", body: parts.join(" "), noteIds: [] });
  };
  const setBack = (p: Staff) => {
    markBack(p.id, day);
    setCrewMsg({ tone: "ok", title: "Crew available again", body: `${p.name} is back on ${dayWord(s, day)}, ${hhmm(p.shift[0])} to ${hhmm(p.shift[1])}. Visits that went back to unassigned stay there until they are placed.`, noteIds: [] });
  };

  /* ── pieces ── */

  const outcome = (o: Outcome, clear: () => void) => (
    <div className="a1d-outcome">
      <Note
        tone={o.tone}
        title={o.title}
        action={
          <span className="a1-rowx">
            {o.show && <Btn size="sm" onClick={() => { const to = o.show!; setNav({ day: to.day, staffId: to.staffId, jobId: to.jobId }); scrolled.current = ""; }}>Show on the board</Btn>}
            <Btn size="sm" variant="ghost" onClick={clear}>Dismiss</Btn>
          </span>
        }
      >
        {o.body}
      </Note>
      {o.noteIds.map((id) => <Sms key={id} s={s} note={s.notifications.find((n) => n.id === id)} />)}
    </div>
  );

  const visitLabel = (v: Visit, job: Job, look: Look) => {
    const site = siteOf(s, job.siteId);
    return `${job.id} ${job.title}, ${site?.area || "no area"}, ${hhmm(v.start)} to ${hhmm(v.end)}. ${look.word}.${look.detail ? " " + look.detail : ""}`;
  };

  const lane = (p: Staff, i: number) => {
    const off = p.off[day];
    const visits = dayVisits(s, p.id, day);
    const spans = visits.map((v) => ({ v, d: drawn(s, v) }));
    const gaps = freeGaps(s, p, day);
    const stack = [...visits.map((v) => ({ at: v.start, v, gap: null as [number, number] | null })), ...gaps.map((g) => ({ at: g[0], v: null as Visit | null, gap: g }))].sort((a, b) => a.at - b.at);
    const menu: MenuItem[] = [
      { label: `Show ${first(p.name)}'s list`, onSelect: () => { setNav({ staffId: p.id }); window.setTimeout(() => jump(".a1d-crewlist"), 0); } },
      "divider",
      ...(off
        ? [{ label: "Mark available again", onSelect: () => setBack(p) }]
        : OFF_REASONS.map((r) => ({ label: `Mark unavailable ${dayWord(s, day)}: ${r.toLowerCase()}`, onSelect: () => setOff(p, r) }))),
    ];
    return (
      <div key={p.id} className={cls("a1d-lane", off && "is-off", selected?.id === p.id && "is-picked")} style={{ "--i": i } as CSSProperties}>
        <div className="a1d-lane-head">
          <button type="button" className="a1d-person" aria-pressed={selected?.id === p.id} onClick={() => setNav({ staffId: p.id })} title={`${p.name}: ${skillWords(p)}. Shift ${hhmm(p.shift[0])} to ${hhmm(p.shift[1])}.`}>
            <Avatar name={p.name} size={30} />
            <span>
              <b>{p.name}</b>
              <small>{skillWords(p)}</small>
              <small>{off ? `Off: ${off.toLowerCase()}` : `${hhmm(p.shift[0])} to ${hhmm(p.shift[1])}, ${plural(visits.length, "visit")}`}</small>
            </span>
          </button>
          <Menu
            label={`Availability for ${p.name}`}
            items={menu}
            trigger={(open, toggle) => (
              <IconBtn label={`Availability and list for ${p.name}`} aria-expanded={open} onClick={toggle}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
              </IconBtn>
            )}
          />
        </div>

        {/* the timeline, on wide layouts */}
        <div className="a1d-track">
          {showNow && <i className="a1d-past" style={{ width: pos(nowMin) + "%" }} />}
          {travelBands(spans.map((x) => x.d)).map(([a, b]) => <i key={a} className="a1d-band" style={{ left: pos(a) + "%", width: pos(b) - pos(a) + "%" }} />)}
          {gaps.filter(([a, b]) => b - a >= 90).map(([a, b]) => (
            <span key={a} className="a1d-free" style={{ left: pos(a) + "%", width: pos(b) - pos(a) + "%" }}><span>Free {hhmm(a)} to {hhmm(b)}</span></span>
          ))}
          {spans.map(({ v, d }) => {
            const job = jobOf(s, v.jobId);
            if (!job) return null;
            const look = lookOf(s, v, job);
            const site = siteOf(s, job.siteId);
            return (
              <button
                key={v.id}
                type="button"
                className={cls("a1d-vis", "is-" + look.kind, hiJob === job.id && "is-hi", openVisit?.id === v.id && "is-open")}
                style={{ left: pos(d.start) + "%", width: Math.max(pos(d.end) - pos(d.start), 1.6) + "%" }}
                data-a1d-job={job.id}
                aria-label={visitLabel(v, job, look)}
                title={visitLabel(v, job, look)}
                onClick={() => setNav({ visitId: v.id })}
              >
                <span className="a1d-vis-top"><b>{job.id}</b><em>{look.word}</em></span>
                <span className="a1d-vis-title">{job.title}</span>
                <span className="a1d-vis-short">{look.short}</span>
                <span className="a1d-vis-meta">{look.kind === "held" ? `Held: ${v.hold}` : `${site?.area || ""}, ${hhmm(v.start)} to ${hhmm(v.end)}`}</span>
              </button>
            );
          })}
          {off && <span className="a1d-offtag">Off: {off.toLowerCase()}</span>}
          {showNow && <i className="a1d-now" style={{ left: pos(nowMin) + "%" }} />}
        </div>

        {/* the same day as a list, on narrow layouts */}
        <ol className="a1d-stack">
          {off && <li className="a1d-stack-off">Off {dayWord(s, day)}: {off.toLowerCase()}</li>}
          {stack.map((row) => {
            if (row.gap) return <li key={"g" + row.at} className="a1d-stack-free">Free {hhmm(row.gap[0])} to {hhmm(row.gap[1])}</li>;
            const v = row.v!;
            const job = jobOf(s, v.jobId);
            if (!job) return null;
            const look = lookOf(s, v, job);
            const site = siteOf(s, job.siteId);
            const d = drawn(s, v);
            return (
              <li key={v.id}>
                <button type="button" className={cls("a1d-card", "is-" + look.kind, hiJob === job.id && "is-hi")} data-a1d-job={job.id} onClick={() => setNav({ visitId: v.id })}>
                  <span className="a1d-card-time">{hhmm(v.start)} to {hhmm(v.end)}</span>
                  <span className="a1d-card-main">
                    <b>{job.id} {job.title}</b>
                    <small>{site?.area}{d.actual ? `, on site ${hhmm(d.start)}${v.checkOut !== undefined ? " to " + hhmm(d.end) : ""}` : ""}</small>
                    {look.detail && <small>{look.detail}</small>}
                  </span>
                  <Chip tone={look.tone}>{look.word}</Chip>
                </button>
              </li>
            );
          })}
          {!off && !stack.length && <li className="a1d-stack-free">Nothing booked and no time left to book {dayWord(s, day)}</li>}
        </ol>
      </div>
    );
  };

  const selVisits = selected ? dayVisits(s, selected.id, day) : [];

  return (
    <div className="ui-page a1d" ref={root}>
      <PageHead
        title="Dispatch"
        sub={
          <>
            {day - t === 0 || day - t === 1 ? `${dayLabel(s.baseDate, day, t)} (${dateLabel(s.baseDate, day)})` : dateLabel(s.baseDate, day)}: {plural(booked(day), "visit")} booked, {crewsOn} of {plural(crew.length, "crew")} on,{" "}
            <button type="button" className="a1-link" onClick={() => jump(".a1d-un")}>{plural(items.length, "job")} unassigned</button>,{" "}
            <button type="button" className="a1-link" onClick={() => jump(".a1d-duty")}>{plural(duty.length, "open duty task")}</button>.
          </>
        }
        actions={items.length ? <Btn variant="primary" onClick={placeNext}>Place next job</Btn> : undefined}
      >
        <Seg
          label="Day"
          value={String(day)}
          onPick={(id) => setNav({ day: Number(id) })}
          items={days.map((d) => ({ id: String(d), label: d - t === 0 || d - t === 1 ? dayLabel(s.baseDate, d, t) : dateLabel(s.baseDate, d), count: booked(d) }))}
        />
        <Seg label="Trade" size="sm" value={trade} onPick={(id) => setNav({ trade: id })} items={[{ id: "all", label: "All trades" }, ...TRADES.map((x) => ({ id: x, label: SHORT_TRADE[x] }))]} />
      </PageHead>

      {/* ── unassigned work ── */}
      <div className="a1d-un">
        <SectionHead title="Unassigned work" meta={shownItems.length === items.length ? `${plural(items.length, "job")} waiting for a crew` : `${shownItems.length} of ${items.length} shown, ${SHORT_TRADE[trade as Trade].toLowerCase()} only`} />
        {placed && outcome(placed, () => setPlaced(null))}
        {shownItems.length ? (
          <div className="a1d-un-grid">
            {shownItems.map((it, i) => {
              const { job, visit, slot } = it;
              const site = siteOf(s, job.siteId);
              const p = slot ? staffOf(s, slot.staffId) : undefined;
              const side: MenuItem[] = [{ label: "Open the job", onSelect: () => openA1("Jobs", { tab: "all", jobId: job.id }) }];
              if (slot) side.push({ label: `Show ${first(p?.name || "the crew")}'s ${dayWord(s, slot.day)} on the board`, onSelect: () => { setNav({ day: slot.day, staffId: slot.staffId }); window.setTimeout(() => jump(".a1d-board"), 0); } });
              return (
                <Card key={it.key} className={cls("a1d-un-card", hiJob === job.id && "is-hi")} style={{ "--i": i } as CSSProperties}>
                  <div className="a1d-un-body">
                  <div className="a1d-un-what">
                  <div className="a1d-un-head" data-a1d-job={job.id}>
                    <div>
                      <h3><RefLink s={s} r={{ type: "job", id: job.id }}>{job.id}</RefLink> {job.title}</h3>
                      <p>{TRADE_LABEL[job.trade]}, {site?.area || "no area on file"}{visit ? `, ${span(visit.end - visit.start)} visit` : ""}</p>
                    </div>
                    {it.late ? <Chip tone="bad">Overdue</Chip> : <Chip tone="warn">Needs a crew</Chip>}
                  </div>
                  <p className="a1d-un-why"><b>Why it is here.</b> {it.why}</p>
                  {(job.deadline !== undefined || it.late) && (
                    <p className={cls("a1d-un-due", it.late && "is-late")}>
                      {job.deadline !== undefined ? `Due ${lower(when(s.baseDate, job.deadline, s.clock))}. ` : ""}{it.late || "Still inside its date."}
                    </p>
                  )}
                  </div>
                  <div className="a1d-un-how">
                  {slot && p ? (
                    <div className="a1d-sug">
                      <Who s={s} id={p.id} sub={`Suggested: ${slotWindow(s, slot)}`} size={30} />
                      <p className="a1d-sug-t">Why this crew</p>
                      <ul>{slot.why.map((w) => <li key={w}>{w}</li>)}</ul>
                    </div>
                  ) : (
                    <div className="a1d-sug is-none">
                      <p className="a1d-sug-t">No eligible crew is free</p>
                      <p className="a1-quiet">Nobody with the {TRADE_LABEL[job.trade].toLowerCase()} skill has room in the next four days. {it.tasks.length ? "The duty team already has it." : "Hand it to the duty team to ring the customer with options."}</p>
                    </div>
                  )}
                  {it.tasks.map((x) => (
                    <p key={x.id} className="a1d-un-task">Duty task open with {staffName(s, x.assigneeId)}, due {lower(when(s.baseDate, x.due, s.clock))}. <button type="button" className="a1-link" onClick={() => jump(".a1d-duty")}>See duty tasks</button></p>
                  ))}
                  <div className="a1d-un-foot">
                    {slot && p ? (
                      <Btn variant="primary" onClick={() => place(it)}>Assign to {first(p.name)}, {dayWord(s, slot.day)} {hhmm(slot.start)}</Btn>
                    ) : !it.tasks.length ? (
                      <Btn variant="primary" onClick={() => place(it)}>Raise duty task</Btn>
                    ) : (
                      <Btn onClick={() => jump(".a1d-duty")}>See duty tasks</Btn>
                    )}
                    <Menu
                      align="end"
                      label={`More for ${job.id}`}
                      items={side}
                      trigger={(open, toggle) => (
                        <IconBtn label={`More for ${job.id}`} aria-expanded={open} onClick={toggle}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
                        </IconBtn>
                      )}
                    />
                  </div>
                  </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card><Empty title={items.length ? `No unassigned ${SHORT_TRADE[trade as Trade].toLowerCase()} work` : "Every job has a crew"} sub={items.length ? `${plural(items.length, "job")} in other trades still ${items.length === 1 ? "needs" : "need"} a crew.` : "New jobs, reopened jobs and visits returned by an unavailable crew land here."} action={items.length ? <Btn onClick={() => setNav({ trade: "all" })}>Show all trades</Btn> : undefined} /></Card>
        )}
      </div>

      {/* ── the board ── */}
      <SectionHead title={`Crews, ${dayWord(s, day)}`} meta={`${dateLabel(s.baseDate, day)}, ${hhmm(DAY_START)} to ${hhmm(DAY_END)}. ${plural(lanes.length, "crew")}${trade === "all" ? "" : " with the " + TRADE_LABEL[trade as Trade].toLowerCase() + " skill"}, ${plural(lanes.reduce((n, p) => n + dayVisits(s, p.id, day).length, 0), "visit")}.`} />
      {crewMsg && outcome(crewMsg, () => setCrewMsg(null))}
      <Card pad={false} className="a1d-board">
        <div className="a1d-axis" aria-hidden="true">
          <span />
          <div className="a1d-axis-track">
            {Array.from({ length: 10 }, (_, i) => DAY_START + i * 60).map((m, i) => <span key={m} className={cls("a1d-tick", i === 0 && "is-first", i === 9 && "is-last")} style={{ left: pos(m) + "%" }}>{hhmm(m)}</span>)}
            {showNow && <span className="a1d-nowtag" style={{ left: pos(nowMin) + "%" }}>Now {hhmm(nowMin)}</span>}
          </div>
        </div>
        {lanes.map(lane)}
        <p className="a1d-legend">
          <span className="a1d-legend-wide"><i className="a1d-key is-band" />Shaded band: {TRAVEL} minutes of travel either side of a visit, so it cannot be booked.</span>
          <span className="a1d-legend-wide"><i className="a1d-key is-held" />Dashed: held, provisional.</span>
          <span className="a1d-legend-wide">Visits that have started are drawn at their actual times.</span>
          <span>Free times already allow {TRAVEL} minutes of travel either side of a visit.</span>
          {showNow && <span className="a1d-legend-now">It is {hhmm(nowMin)} now.</span>}
        </p>
      </Card>

      <div className="a1d-lower">
        {/* ── the selected person's list ── */}
        <div className="a1d-crewlist">
          <SectionHead title={selected ? `${selected.name}'s list` : "Crew list"} meta={selected ? `${dayLabel(s.baseDate, day, t)}, in the order the crew sees it` : undefined} />
          <Card pad={false}>
            {selected && selected.off[day] && <p className="a1d-list-off">Off {dayWord(s, day)}: {selected.off[day].toLowerCase()}.</p>}
            {selVisits.length ? (
              <ol className="a1d-list">
                {selVisits.map((v, i) => {
                  const job = jobOf(s, v.jobId);
                  if (!job) return null;
                  const look = lookOf(s, v, job);
                  return (
                    <li key={v.id}>
                      <button type="button" className="a1d-li" onClick={() => setNav({ visitId: v.id })}>
                        <span className="a1d-li-n">{i + 1}</span>
                        <span className="a1d-li-time">{hhmm(v.start)} to {hhmm(v.end)}</span>
                        <span className="a1d-li-main"><b>{job.id} {job.title}</b><small>{siteOf(s, job.siteId)?.area}, {contactOf(s, job.contactId)?.name}</small></span>
                        <Chip tone={look.tone}>{look.word}</Chip>
                      </button>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <Empty title={selected?.off[day] ? "Nothing on the list" : `Nothing booked ${dayWord(s, day)}`} sub={selected && !selected.off[day] && freeGaps(s, selected, day).length ? `Free ${freeGaps(s, selected, day).map(([a, b]) => `${hhmm(a)} to ${hhmm(b)}`).join(", ")}.` : "Pick another crew on the board to see their list."} />
            )}
          </Card>
        </div>

        {/* ── duty tasks ── */}
        <div className="a1d-duty">
          <SectionHead title="Duty tasks" meta={`${duty.length} open, ${dutyDone} done`} />
          <Card pad={false}>
            {duty.length ? (
              <ul className="a1d-tasks">
                {duty.map((x) => {
                  const over = x.due < s.clock;
                  return (
                    <li key={x.id}>
                      <div className="a1d-task-main">
                        <b>{x.title}</b>
                        {x.note && <p>{x.note}</p>}
                        <p className="a1d-task-meta">
                          <span>{staffName(s, x.assigneeId)}</span>
                          <span>Due {lower(when(s.baseDate, x.due, s.clock))}</span>
                          {over ? <Chip tone="bad">Overdue by {span(s.clock - x.due)}</Chip> : <Chip>Due in {span(x.due - s.clock)}</Chip>}
                        </p>
                        <Refs s={s} refs={x.refs.filter((r) => r.type !== "visit")} />
                      </div>
                      <Btn variant="primary" size="sm" onClick={() => completeTask(x.id)}>Mark done</Btn>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Empty title="No open duty tasks" sub="A timed task is raised here when a visit loses its crew and nobody else with the skill is free." />
            )}
          </Card>
        </div>
      </div>

      <Drawer
        open={!!openVisit}
        onClose={() => setNav({ visitId: undefined })}
        title={openVisit ? `${jobOf(s, openVisit.jobId)?.id || ""} ${jobOf(s, openVisit.jobId)?.title || ""}` : ""}
        sub={openVisit ? `${openVisit.staffId ? staffName(s, openVisit.staffId) : "Unassigned"}, ${slotWindow(s, openVisit)}` : undefined}
        width={520}
      >
        {openVisit && <MovePanel key={openVisit.id} s={s} visit={openVisit} onMoved={(d, staffId) => setNav({ day: d, staffId })} onClose={() => setNav({ visitId: undefined })} />}
      </Drawer>
    </div>
  );
}

/* ── the visit sheet: details and a checked move ───────────────────────── */

function MovePanel({ s, visit, onMoved, onClose }: { s: State; visit: Visit; onMoved: (day: number, staffId: ID) => void; onClose: () => void }) {
  const job = jobOf(s, visit.jobId);
  const t = today(s);
  const crew = engineers(s);
  const [staffId, setStaff] = useState<ID>(visit.staffId || crew.find((p) => job && eligible(p, job.trade))?.id || crew[0]?.id || "");
  const [day, setDay] = useState(Math.max(visit.day, t));
  const [start, setStart] = useState(visit.start);
  const [done, setDone] = useState<{ old: string; noteIds: ID[] } | null>(null);
  const [refused, setRefused] = useState("");
  if (!job) return <p className="a1-quiet">This visit has no job behind it.</p>;

  const len = visit.end - visit.start;
  const look = lookOf(s, visit, job);
  const contact = contactOf(s, job.contactId);
  const site = siteOf(s, job.siteId);
  const d = drawn(s, visit);
  const movable = visit.status === "planned";
  const unchanged = staffId === visit.staffId && day === visit.day && start === visit.start;
  const check = checkMove(s, visit.id, staffId, day, start);
  const days = Array.from({ length: 5 }, (_, i) => t + i);
  const starts = Array.from({ length: 19 }, (_, i) => DAY_START + i * 30).filter((m) => m + len <= DAY_END);
  if (!starts.includes(start)) starts.push(start);
  starts.sort((a, b) => a - b);

  const pick = (fn: () => void) => {
    setDone(null);
    setRefused("");
    fn();
  };
  const move = (toStaff: ID, toDay: number, toStart: number) => {
    const old = `${visit.staffId ? staffName(s, visit.staffId) : "unassigned"}, ${slotWindow(s, visit)}`;
    const before = getState().notifications.length;
    const r = moveVisit(visit.id, toStaff, toDay, toStart);
    if (!r.ok) {
      setDone(null);
      return setRefused(r.reason);
    }
    const made = getState().notifications.slice(before).map((n) => n.id);
    setRefused("");
    setStaff(toStaff);
    setDay(toDay);
    setStart(toStart);
    setDone({ old, noteIds: made.length ? made : r.noteId ? [r.noteId] : [] });
    onMoved(toDay, toStaff);
  };

  return (
    <>
      <div className="a1-rowx">
        <Chip tone={look.tone} dot>{look.word}</Chip>
        <Chip>{TRADE_LABEL[job.trade]}</Chip>
      </div>
      <KV
        rows={[
          ["Job", <RefLink s={s} r={{ type: "job", id: job.id }} />],
          ["Customer", `${contact?.name || "Not on file"}${contact?.org ? ", " + contact.org : ""}`],
          ["Site", site ? `${site.address} (${site.area})` : "Not on file"],
          ["Window", windowLabel(s.baseDate, visit.day, visit.start, visit.end, s.clock)],
          ...(d.actual ? [["On site", `${hhmm(d.start)}${visit.checkOut !== undefined ? " to " + hhmm(d.end) : ", still there"}`] as [string, string]] : []),
          ["Crew", <Who s={s} id={visit.staffId} size={24} />],
          ...(visit.hold ? [["Hold", `Provisional: ${visit.hold}.`] as [string, string]] : []),
          ...(look.kind === "late" && look.detail ? [["Late", look.detail] as [string, string]] : []),
        ]}
      />

      {done ? (
        <div className="a1-stack">
          <Note tone="ok" title="Booking moved">
            The old slot ({done.old}) is released. {first(staffName(s, visit.staffId))}'s list for {dayWord(s, visit.day)} now shows it. {done.noteIds.length === 1 ? "One revised message to the customer was created." : `${done.noteIds.length} revised messages were created.`}
          </Note>
          {done.noteIds.map((id) => <Sms key={id} s={s} note={s.notifications.find((n) => n.id === id)} />)}
          <div className="a1-rowx">
            <Btn variant="primary" onClick={onClose}>Show on the board</Btn>
            <Btn onClick={() => setDone(null)}>Move again</Btn>
          </div>
        </div>
      ) : !movable ? (
        <Note tone="neutral" title="This booking cannot be moved">{check.ok ? "Only a planned visit can be moved." : check.reason}</Note>
      ) : (
        <form className="a1-form a1d-move" onSubmit={(e) => { e.preventDefault(); if (check.ok && !unchanged) move(staffId, day, start); }}>
          <h3 className="a1d-move-t">Move this booking</h3>
          <label className="a1-label">
            Crew
            <select className="a1-select" value={staffId} onChange={(e) => pick(() => setStaff(e.target.value))}>
              {crew.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}, {eligible(p, job.trade) ? `holds ${TRADE_LABEL[job.trade].toLowerCase()}` : `no ${TRADE_LABEL[job.trade].toLowerCase()} skill`}
                </option>
              ))}
            </select>
          </label>
          <div className="a1d-move-row">
            <label className="a1-label">
              Day
              <select className="a1-select" value={day} onChange={(e) => pick(() => setDay(Number(e.target.value)))}>
                {days.map((x) => <option key={x} value={x}>{dayLabel(s.baseDate, x, t)}{x - t > 1 ? "" : ", " + dateLabel(s.baseDate, x)}</option>)}
              </select>
            </label>
            <label className="a1-label">
              Start
              <select className="a1-select" value={start} onChange={(e) => pick(() => setStart(Number(e.target.value)))}>
                {starts.map((m) => <option key={m} value={m}>{hhmm(m)} to {hhmm(m + len)}</option>)}
              </select>
            </label>
          </div>

          {unchanged ? (
            <Note tone="neutral" title="This is the current booking">Pick a different crew, day or time to check it.</Note>
          ) : check.ok ? (
            <Note tone="ok" title="This slot is free">
              {staffName(s, staffId)} holds the {TRADE_LABEL[job.trade].toLowerCase()} skill and has {slotWindow(s, { day, start, end: start + len })} clear, with {TRAVEL} minutes to travel either side.
            </Note>
          ) : (
            <Note
              tone="warn"
              title="This move would be refused"
              action={check.alternative ? <Btn variant="primary" size="sm" onClick={() => { const a = check.alternative!; move(a.staffId, a.day, a.start); }}>Use this</Btn> : undefined}
            >
              {check.reason}{" "}
              {check.alternative
                ? `Nearest free slot: ${first(staffName(s, check.alternative.staffId))}, ${slotWindow(s, check.alternative)}.`
                : "No other eligible crew is free in the next four days."}
            </Note>
          )}
          {refused && <p className="a1-err" role="alert">Not moved: {refused} Nothing was changed.</p>}
          <div className="a1-rowx">
            <Btn type="submit" variant={check.ok && !unchanged ? "primary" : "secondary"} disabled={!check.ok || unchanged}>Confirm move</Btn>
            <span className="a1-quiet">A move sends the customer one revised message.</span>
          </div>
        </form>
      )}
    </>
  );
}
