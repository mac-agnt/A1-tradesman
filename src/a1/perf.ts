import { dayOf, euro, pct } from "./format";
import { TRADE_LABEL } from "./schedule";
import { callsToday, bucketOf, cohort, DEPT_LABEL, invoiceOf, jobOf, jobVisits, projectView, staffOf, today } from "./selectors";
import type { Cause, Dept, ID, Job, MetricKey, Staff, State, Trade, Visit } from "./types";

/* Performance, worked out from the same jobs, visits, calls and invoices as every other page.
   A flag is a prompt for a manager to look, never a decision about a person. Only misses a
   manager has not put down to a supplier, dispatch, access or weather count against someone. */

export const PERIOD_DAYS = 30;
/** Fewer records than this and a person is never flagged. */
export const MIN_SAMPLE = 5;

export const METRIC: Record<MetricKey, { label: string; better: "high" | "low"; unit: "pct" | "ratio" | "days" | "mins"; what: string }> = {
  auto_handled: { label: "Calls handled without a person", better: "high", unit: "pct", what: "Answered calls the receptionist finished with nobody in the office touching them." },
  response_time: { label: "Time to first response", better: "low", unit: "mins", what: "Median minutes from a written enquiry arriving to the first reply." },
  quote_win: { label: "Quotes won", better: "high", unit: "pct", what: "Accepted quotes as a share of quotes sent." },
  commitments: { label: "Arrival windows met", better: "high", unit: "pct", what: "Visits where the crew checked in inside the window the customer was given." },
  first_fix: { label: "First-time fixes", better: "high", unit: "pct", what: "Jobs closed where the customer did not ring back with the same fault." },
  evidence: { label: "Close-out evidence", better: "high", unit: "pct", what: "Jobs closed with both a before and an after photo." },
  hours: { label: "Hours against estimate", better: "low", unit: "ratio", what: "Hours worked divided by hours estimated, on closed jobs." },
  margin: { label: "Gross margin", better: "high", unit: "pct", what: "Job value less direct costs, as a share of job value, on closed jobs." },
  invoice_delay: { label: "Completion to invoice", better: "low", unit: "days", what: "Average days from customer sign-off to the invoice going out." },
  milestones: { label: "Milestones on time", better: "high", unit: "pct", what: "Required project jobs finished, or forecast to finish, by their agreed date." },
};
export const CAUSE_LABEL: Record<Cause | "unreviewed", string> = {
  supplier: "Supplier delay", dispatch: "Incorrect dispatch", access: "Access issue", weather: "Weather", individual: "Individual omission", unreviewed: "Cause not reviewed",
};

export function showMetric(key: MetricKey, v: number): string {
  if (!Number.isFinite(v)) return "No data";
  const u = METRIC[key].unit;
  return u === "pct" ? pct(v) : u === "ratio" ? Math.round(v * 100) + "% of estimate" : u === "days" ? v.toFixed(1) + " days" : Math.round(v) + " min";
}

export type Miss = { jobId?: ID; visitId?: ID; quoteId?: ID; callId?: ID; staffId?: ID; day: number; text: string; cause?: Cause; note?: string };
export type Measure = {
  key: MetricKey; label: string; value: number; show: string; target: number; targetShow: string; ok: boolean;
  /** how many records the figure is built on */
  n: number; basis: string;
  misses: Miss[];
  /** misses still counted against the person or team: no cause recorded, or recorded as an individual omission */
  attributable: number;
  causes: Partial<Record<Cause | "unreviewed", number>>;
  /** change between the first and second half of the period, in the metric's own unit; null when either half is too thin */
  trend: number | null;
  /** the figure with excused records left out: what a person is judged on */
  own: number;
};

type JobRec = { job: Job; staffId: ID; day: number; trade: Trade };
type VisitRec = { visit: Visit; job: Job; staffId: ID; day: number; trade: Trade };

/** Jobs signed off in the period, each credited to whoever did the last visit. */
function closedJobs(s: State): JobRec[] {
  const from = today(s) - PERIOD_DAYS;
  const out: JobRec[] = [];
  for (const job of s.jobs) {
    if (job.status !== "signed_off" || !job.signoff) continue;
    const day = dayOf(job.signoff.at);
    if (day < from) continue;
    const last = jobVisits(s, job.id).filter((v) => v.status === "done" && v.staffId).pop();
    if (last) out.push({ job, staffId: last.staffId!, day, trade: job.trade });
  }
  return out;
}
function attended(s: State): VisitRec[] {
  const from = today(s) - PERIOD_DAYS;
  const out: VisitRec[] = [];
  for (const visit of s.visits) {
    if (!visit.staffId || visit.day < from || visit.day > today(s)) continue;
    const started = visit.status === "done" || visit.status === "on_site";
    // A planned visit only counts once its window has been missed.
    if (!started && !visit.late) continue;
    const job = jobOf(s, visit.jobId);
    if (job) out.push({ visit, job, staffId: visit.staffId, day: visit.day, trade: job.trade });
  }
  return out;
}

const reviewOf = (job: Job, metric: MetricKey) => job.reviews?.find((r) => r.metric === metric);
const excused = (c?: Cause) => !!c && c !== "individual";

function build(s: State, key: MetricKey, n: number, value: number, own: number, misses: Miss[], basis: string, halves?: [number, number, number, number]): Measure {
  const target = s.targets[key];
  const better = METRIC[key].better;
  const ok = !Number.isFinite(value) || (better === "high" ? value >= target : value <= target);
  const causes: Measure["causes"] = {};
  misses.forEach((m) => {
    const k = m.cause || "unreviewed";
    causes[k] = (causes[k] || 0) + 1;
  });
  let trend: number | null = null;
  if (halves && halves[1] >= 3 && halves[3] >= 3) trend = halves[2] - halves[0];
  return {
    key, label: METRIC[key].label, value, show: showMetric(key, value), target, targetShow: showMetric(key, target), ok, n, basis, misses,
    attributable: misses.filter((m) => !excused(m.cause)).length, causes, trend, own,
  };
}

const rate = (pass: number, n: number) => (n ? pass / n : NaN);
const mid = (s: State) => today(s) - PERIOD_DAYS / 2;
const period = "last 30 days";

function commitments(s: State, recs: VisitRec[], who: string): Measure {
  const miss = recs.filter((r) => r.visit.late);
  const misses: Miss[] = miss.map((r) => ({ jobId: r.job.id, visitId: r.visit.id, staffId: r.staffId, day: r.day, cause: r.visit.cause, note: r.visit.causeNote, text: `${r.job.id} ${r.job.title}: arrival window missed.` }));
  const ex = miss.filter((r) => excused(r.visit.cause)).length;
  const h = (older: boolean) => recs.filter((r) => (r.day < mid(s)) === older);
  const hv = (rs: VisitRec[]) => rate(rs.filter((r) => !r.visit.late).length, rs.length);
  return build(s, "commitments", recs.length, rate(recs.length - miss.length, recs.length), rate(recs.length - miss.length, recs.length - ex), misses, `${recs.length} visits by ${who}, ${period}`, [hv(h(true)), h(true).length, hv(h(false)), h(false).length]);
}
function jobRate(s: State, key: "first_fix" | "evidence", recs: JobRec[], who: string): Measure {
  const pool = key === "first_fix" ? recs.filter((r) => r.trade !== "hire" && !r.job.returnOf) : recs;
  const failed = (r: JobRec) => (key === "first_fix" ? !!r.job.callback : !(r.job.evidence.some((e) => e.kind === "before") && r.job.evidence.some((e) => e.kind === "after")));
  const miss = pool.filter(failed);
  const misses: Miss[] = miss.map((r) => {
    const rv = reviewOf(r.job, key);
    return { jobId: r.job.id, staffId: r.staffId, day: r.day, cause: rv?.cause, note: rv?.note, text: `${r.job.id} ${r.job.title}: ${key === "first_fix" ? "the customer rang back with the same fault" : "closed without an after photo"}.` };
  });
  const ex = misses.filter((m) => excused(m.cause)).length;
  const h = (older: boolean) => pool.filter((r) => (r.day < mid(s)) === older);
  const hv = (rs: JobRec[]) => rate(rs.filter((r) => !failed(r)).length, rs.length);
  return build(s, key, pool.length, rate(pool.length - miss.length, pool.length), rate(pool.length - miss.length, pool.length - ex), misses, `${pool.length} jobs closed by ${who}, ${period}`, [hv(h(true)), h(true).length, hv(h(false)), h(false).length]);
}
function hours(s: State, recs: JobRec[], who: string): Measure {
  const pool = recs.filter((r) => r.job.estimateHours > 0 && r.job.actualHours > 0);
  const t = s.targets.hours;
  const calc = (rs: JobRec[]) => (rs.length ? rs.reduce((a, r) => a + r.job.actualHours, 0) / rs.reduce((a, r) => a + r.job.estimateHours, 0) : NaN);
  const miss = pool.filter((r) => r.job.actualHours > r.job.estimateHours * t);
  const misses: Miss[] = miss.map((r) => {
    const rv = reviewOf(r.job, "hours");
    return { jobId: r.job.id, staffId: r.staffId, day: r.day, cause: rv?.cause, note: rv?.note, text: `${r.job.id} ${r.job.title}: ${r.job.actualHours} h against ${r.job.estimateHours} h estimated.` };
  });
  const kept = pool.filter((r) => !excused(reviewOf(r.job, "hours")?.cause));
  const h = (older: boolean) => pool.filter((r) => (r.day < mid(s)) === older);
  return build(s, "hours", pool.length, calc(pool), calc(kept), misses, `${pool.length} jobs closed by ${who}, ${period}`, [calc(h(true)), h(true).length, calc(h(false)), h(false).length]);
}
function margin(s: State, recs: JobRec[], who: string): Measure {
  const pool = recs.filter((r) => r.job.value > 0);
  const t = s.targets.margin;
  const calc = (rs: JobRec[]) => (rs.length ? 1 - rs.reduce((a, r) => a + r.job.directCost, 0) / rs.reduce((a, r) => a + r.job.value, 0) : NaN);
  const miss = pool.filter((r) => 1 - r.job.directCost / r.job.value < t - 0.03);
  const misses: Miss[] = miss.map((r) => {
    const rv = reviewOf(r.job, "margin");
    return { jobId: r.job.id, staffId: r.staffId, day: r.day, cause: rv?.cause, note: rv?.note, text: `${r.job.id} ${r.job.title}: ${euro(r.job.value - r.job.directCost)} margin on ${euro(r.job.value)} (${pct(1 - r.job.directCost / r.job.value)}).` };
  });
  const kept = pool.filter((r) => !excused(reviewOf(r.job, "margin")?.cause));
  const h = (older: boolean) => pool.filter((r) => (r.day < mid(s)) === older);
  return build(s, "margin", pool.length, calc(pool), calc(kept), misses, `${pool.length} charged jobs closed by ${who}, ${period}`, [calc(h(true)), h(true).length, calc(h(false)), h(false).length]);
}

const TRADE_DEPTS: Dept[] = ["plumbing", "roofing", "painting", "construction", "hire"];
export const DEPTS: Dept[] = ["intake", "estimating", "dispatch", "plumbing", "roofing", "painting", "construction", "hire", "projects", "billing"];
export const deptPeople = (s: State, dept: Dept): Staff[] => s.staff.filter((p) => p.dept === dept && p.kind !== "director");

/** What one crew member is measured on, against work of the same type. */
export function staffMeasures(s: State, staffId: ID): Measure[] {
  const p = staffOf(s, staffId);
  if (!p || p.kind !== "engineer") return [];
  const who = p.name;
  const jobs = closedJobs(s).filter((r) => r.staffId === staffId);
  const visits = attended(s).filter((r) => r.staffId === staffId);
  return [commitments(s, visits, who), jobRate(s, "first_fix", jobs, who), jobRate(s, "evidence", jobs, who), hours(s, jobs, who), margin(s, jobs, who)].filter((m) => m.n > 0);
}

export function deptMeasures(s: State, dept: Dept): Measure[] {
  if (TRADE_DEPTS.includes(dept)) {
    const ids = new Set(deptPeople(s, dept).map((p) => p.id));
    const who = "the " + DEPT_LABEL[dept].toLowerCase() + " crews";
    const jobs = closedJobs(s).filter((r) => ids.has(r.staffId));
    const visits = attended(s).filter((r) => ids.has(r.staffId));
    return [commitments(s, visits, who), jobRate(s, "first_fix", jobs, who), jobRate(s, "evidence", jobs, who), hours(s, jobs, who), margin(s, jobs, who)].filter((m) => m.n > 0);
  }
  if (dept === "intake") {
    const calls = callsToday(s).filter((c) => c.answered);
    const notAuto = calls.filter((c) => bucketOf(c) !== "auto");
    const misses: Miss[] = notAuto.map((c) => ({ callId: c.id, day: today(s), staffId: c.ownerId, cause: "dispatch" as Cause, note: c.routingReason, text: `Call ${c.id} ${c.callerName}: ${c.routingReason}` }));
    const m = build(s, "auto_handled", calls.length, rate(calls.length - notAuto.length, calls.length), rate(calls.length - notAuto.length, calls.length), misses, `${calls.length} answered calls today`);
    // Routing to a person is the rule working, not a miss by anyone.
    m.causes = {};
    m.attributable = 0;
    const c = cohort(s);
    const written = c.leads.filter((l) => l.method !== "phone");
    const sorted = written.map((l) => l.responseMins).sort((a, b) => a - b);
    const med = sorted.length ? sorted[Math.floor(sorted.length / 2)] : NaN;
    const slow = written.filter((l) => l.responseMins > s.targets.response_time * 4);
    const r = build(s, "response_time", written.length, med, med, slow.map((l) => ({ day: l.day, text: `${l.name}, ${l.area}: first reply after ${l.responseMins >= 120 ? Math.round(l.responseMins / 60) + " hours" : l.responseMins + " minutes"} (${l.method.replace("_", " ")}).` })), `${written.length} written enquiries, ${period}`);
    return [m, r];
  }
  if (dept === "estimating") {
    const c = cohort(s);
    const closed = c.wins.length + c.lost.length + c.open.length;
    const misses: Miss[] = c.lost.map((q) => ({ quoteId: q.id, day: q.sentDay, text: `${q.id} ${q.name}: ${q.title.toLowerCase()}, ${euro(q.value)}. Lost: ${(q.lostReason || "not recorded").toLowerCase()}.` }));
    const m = build(s, "quote_win", closed, rate(c.wins.length, closed), rate(c.wins.length, closed), misses, `${closed} quotes sent, ${period}`);
    m.causes = {};
    m.attributable = 0;
    return [m];
  }
  if (dept === "dispatch") {
    const visits = attended(s);
    const m = commitments(s, visits, "all crews");
    // Dispatch owns the misses put down to dispatch; the rest belong elsewhere.
    m.attributable = m.misses.filter((x) => x.cause === "dispatch").length;
    return [m];
  }
  if (dept === "projects") {
    const rows = s.projects.flatMap((p) => projectView(s, p).rows.filter((r) => r.job.required).map((r) => ({ p, r })));
    const late = rows.filter((x) => x.r.slip > 0);
    const misses: Miss[] = late.map((x) => ({ jobId: x.r.job.id, day: x.r.forecast, cause: x.r.job.blocker?.cause, note: x.r.job.blocker?.reason, text: `${x.r.job.id} ${x.r.job.title} (${x.p.id}): forecast ${x.r.slip} ${x.r.slip === 1 ? "day" : "days"} late.` }));
    const ex = misses.filter((x) => excused(x.cause)).length;
    return [build(s, "milestones", rows.length, rate(rows.length - late.length, rows.length), rate(rows.length - late.length, rows.length - ex), misses, `${rows.length} required jobs across ${s.projects.length} live ${s.projects.length === 1 ? "project" : "projects"}`)];
  }
  // billing
  const from = today(s) - PERIOD_DAYS;
  const done = s.invoices.filter((i) => i.issuedAt !== undefined).map((i) => ({ i, job: jobOf(s, i.jobId)! })).filter((x) => x.job?.signoff && dayOf(x.job.signoff.at) >= from);
  const delay = (x: { i: { issuedAt?: number }; job: Job }) => dayOf(x.i.issuedAt!) - dayOf(x.job.signoff!.at);
  const avg = done.length ? done.reduce((t, x) => t + delay(x), 0) / done.length : NaN;
  const waiting = s.jobs.filter((j) => j.status === "signed_off" && j.signoff && j.value > 0 && invoiceOf(s, j.invoiceId)?.issuedAt === undefined && today(s) - dayOf(j.signoff.at) > s.targets.invoice_delay);
  const slow = done.filter((x) => delay(x) > s.targets.invoice_delay);
  const misses: Miss[] = [
    ...waiting.map((j) => ({ jobId: j.id, day: dayOf(j.signoff!.at), text: `${j.id} ${j.title}: ${euro(j.value)} signed off ${today(s) - dayOf(j.signoff!.at)} days ago and not invoiced. ${invoiceOf(s, j.invoiceId)?.hold || ""}`.trim() })),
    ...slow.map((x) => ({ jobId: x.job.id, day: dayOf(x.job.signoff!.at), text: `${x.job.id} ${x.job.title}: invoiced ${delay(x)} days after sign-off.` })),
  ];
  const m = build(s, "invoice_delay", done.length, avg, avg, misses, `${done.length} invoices issued, ${period}`);
  m.causes = {};
  m.attributable = 0;
  return [m];
}

export type Flag = { staff: Staff; dept: Dept; measure: Measure; text: string; compare?: string };
/** People a manager should look at: enough records, at least two unexplained misses, and short of target on what is left. */
export function flags(s: State): Flag[] {
  const out: Flag[] = [];
  for (const p of s.staff.filter((x) => x.kind === "engineer")) {
    for (const m of staffMeasures(s, p.id)) {
      if (m.n < MIN_SAMPLE || m.attributable < 2) continue;
      const short = METRIC[m.key].better === "high" ? m.own < m.target : m.own > m.target;
      if (!short) continue;
      const trade = TRADE_LABEL[p.skills[0]].toLowerCase();
      const peers = s.staff.filter((x) => x.kind === "engineer" && x.dept === p.dept && x.id !== p.id).map((x) => ({ x, m: staffMeasures(s, x.id).find((y) => y.key === m.key)! })).filter((y) => y.m && y.m.n >= MIN_SAMPLE);
      out.push({
        staff: p, dept: p.dept, measure: m,
        text: `${p.name}: ${m.label.toLowerCase()} at ${showMetric(m.key, m.own)} against a ${m.targetShow} target, on ${m.n} comparable ${trade} ${m.key === "commitments" ? "visits" : "jobs"}. ${m.attributable} with no cause recorded.`,
        compare: peers.length ? peers.map((y) => `${y.x.name}: ${y.m.show} on ${y.m.n}`).join(". ") + "." : undefined,
      });
    }
  }
  return out.sort((a, b) => b.measure.attributable - a.measure.attributable);
}

export function deptRows(s: State) {
  const fl = flags(s);
  return DEPTS.map((dept) => {
    const measures = deptMeasures(s, dept);
    return { dept, label: DEPT_LABEL[dept], people: deptPeople(s, dept), measures, off: measures.filter((m) => !m.ok), flags: fl.filter((f) => f.dept === dept), notes: s.perfNotes.filter((n) => n.dept === dept) };
  });
}
