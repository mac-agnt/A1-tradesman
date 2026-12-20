import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Btn, Card, Chip, Empty, PageHead, SectionHead, Seg, type Tone } from "../../../components/ui";
import { useA1 } from "../../../a1/store";
import { useNav } from "../../../a1/nav";
import { annotate, assignFollow, setTarget } from "../../../a1/actions";
import { dayLabel, euro, when } from "../../../a1/format";
import { CAUSE_LABEL, deptMeasures, deptPeople, deptRows, DEPTS, flags, METRIC, MIN_SAMPLE, PERIOD_DAYS, showMetric, staffMeasures, type Flag, type Measure, type Miss } from "../../../a1/perf";
import { TRADE_LABEL } from "../../../a1/schedule";
import { DEPT_LABEL, jobOf, staffName, staffOf, today } from "../../../a1/selectors";
import type { Cause, Dept, ID, MetricKey, PerfNote, Ref, Staff, State } from "../../../a1/types";
import { KV, Note, RefLink, Who } from "./shared";
import "../../../styles/a1-perf.css";

/* Performance: departments against demo targets, then the people, then the actual jobs.
   Every figure is worked out from the store on render. A flag is a prompt to look, never a decision. */

const CAUSES: Cause[] = ["supplier", "dispatch", "access", "weather", "individual"];
const CAUSE_ORDER: (Cause | "unreviewed")[] = [...CAUSES, "unreviewed"];
const MANAGERS: ID[] = ["declan", "conor", "orla", "marek", "sinead"];
/** Measures where a manager's recorded cause changes the figure. */
const REVIEWABLE: MetricKey[] = ["commitments", "first_fix", "evidence", "hours", "margin"];
const METRIC_KEYS = Object.keys(METRIC) as MetricKey[];

const NOUN: Record<MetricKey, [string, string]> = {
  auto_handled: ["call", "calls"], response_time: ["enquiry", "enquiries"], quote_win: ["quote", "quotes"], commitments: ["visit", "visits"],
  first_fix: ["job", "jobs"], evidence: ["job", "jobs"], hours: ["job", "jobs"], margin: ["job", "jobs"], invoice_delay: ["invoice", "invoices"], milestones: ["job", "jobs"],
};
const MISS_TITLE: Record<MetricKey, string> = {
  auto_handled: "Calls routed to a person", response_time: "Slow first replies", quote_win: "Quotes lost", commitments: "Arrival windows missed",
  first_fix: "Callbacks: the customer rang back", evidence: "Closed without an after photo", hours: "Jobs over the hours estimate", margin: "Margin leakage",
  invoice_delay: "Slow or waiting invoices", milestones: "Jobs forecast late",
};
const FLAG_PHRASE: Record<MetricKey, string> = {
  auto_handled: "Routed to a person on", response_time: "Slow first reply on", quote_win: "Lost", commitments: "Arrival window missed on",
  first_fix: "Customer rang back on", evidence: "Close-out evidence missing on", hours: "Over the hours estimate on", margin: "Margin short on",
  invoice_delay: "Slow invoice on", milestones: "Forecast late on",
};
const periodOf = (key: MetricKey) => (key === "auto_handled" ? "Today" : key === "milestones" ? "Live projects, as forecast today" : `Last ${PERIOD_DAYS} days to today`);
const plural = (n: number, [one, many]: [string, string]) => `${n} ${n === 1 ? one : many}`;
const lower = (t: string) => t[0].toLowerCase() + t.slice(1);

function workType(s: State, dept: Dept, key: MetricKey, staffId?: ID): string {
  const p = staffOf(s, staffId);
  const unit = NOUN[key][1];
  if (p && p.skills.length) return `${TRADE_LABEL[p.skills[0]]} ${unit}`;
  switch (key) {
    case "auto_handled": return "Answered calls, all trades";
    case "response_time": return "Written enquiries: web form, email and WhatsApp";
    case "quote_win": return "Quotes sent, all trades";
    case "invoice_delay": return "Invoices issued, all trades";
    case "milestones": return "Required project jobs";
    default: return dept === "dispatch" ? "Visits, all trades" : `${DEPT_LABEL[dept]} ${unit}`;
  }
}

function trendOf(m: Measure): { word: string; tone: Tone; detail: string } {
  if (m.trend === null || !Number.isFinite(m.trend)) return { word: "Not enough data", tone: "neutral", detail: "Too few records in one half of the period to compare." };
  const u = METRIC[m.key].unit;
  const size = Math.abs(m.trend);
  if (size < (u === "days" ? 0.2 : u === "mins" ? 2 : 0.02)) return { word: "Steady", tone: "neutral", detail: "Little change between the first and second half of the period." };
  const points = Math.round(size * 100);
  const by = u === "days" ? size.toFixed(1) + " days" : u === "mins" ? Math.round(size) + " min" : points + (points === 1 ? " point" : " points");
  const up = m.trend > 0;
  const good = METRIC[m.key].better === "high" ? up : !up;
  return { word: good ? "Improving" : "Slipping", tone: good ? "ok" : "warn", detail: `${up ? "Up" : "Down"} ${by} between the first and second half of the period.` };
}

const statusOf = (m: Measure): { word: string; tone: Tone } =>
  !Number.isFinite(m.value) ? { word: "No data", tone: "neutral" } : m.ok ? { word: "On target", tone: "ok" } : { word: "Off target", tone: "warn" };
const hasCauses = (m: Measure) => m.key !== "response_time" && Object.keys(m.causes).length > 0;
const causeLine = (m: Measure) =>
  CAUSE_ORDER.filter((c) => m.causes[c]).map((c) => `${m.causes[c]} ${c === "unreviewed" ? "not reviewed" : CAUSE_LABEL[c].toLowerCase()}`).join(", ");

const missRef = (m: Miss): Ref | null =>
  m.jobId ? { type: "job", id: m.jobId } : m.visitId ? { type: "visit", id: m.visitId } : m.quoteId ? { type: "quote", id: m.quoteId } : m.callId ? { type: "call", id: m.callId } : null;
const missId = (m: Miss, i: number) => m.visitId || m.jobId || m.quoteId || m.callId || "m" + i;
function missText(m: Miss): string {
  const id = m.jobId || m.quoteId;
  if (id && m.text.startsWith(id + " ")) return m.text.slice(id.length + 1);
  if (m.callId && m.text.includes(": ")) return m.text.slice(m.text.indexOf(": ") + 2);
  return m.text;
}
/** Euro a job fell short of the margin target by. */
function shortfall(s: State, m: Measure, miss: Miss): number {
  const job = jobOf(s, miss.jobId);
  return job ? Math.max(0, job.value * m.target - (job.value - job.directCost)) : 0;
}
const flagCount = (s: State, dept: Dept, key: MetricKey, staffId?: ID) =>
  flags(s).filter((f) => f.measure.key === key && (staffId ? f.staff.id === staffId : f.dept === dept)).length;

/* ── page ──────────────────────────────────────────────────────────────── */

export function Performance() {
  const s = useA1();
  const [nav, setNav] = useNav("Performance");
  const [editing, setEditing] = useState(false);

  if (s.role !== "eugene") {
    return (
      <div className="ui-page">
        <PageHead title="Performance" sub="Department and individual measures against targets." />
        <Card>
          <Empty title="Performance is for managers" sub="This view is open to the managing director. Switch to Eugene's view to see department measures and flags for review." />
        </Card>
      </div>
    );
  }

  const rows = deptRows(s);
  const fl = flags(s);
  const flagged = new Set(fl.map((f) => f.staff.id)).size;
  const off = rows.filter((r) => r.off.length).length;

  const person = staffOf(s, typeof nav.staffId === "string" ? nav.staffId : undefined);
  const engineer = person && person.kind === "engineer" ? person : undefined;
  const navDept = DEPTS.find((d) => d === nav.dept);
  const dept: Dept | undefined = engineer ? engineer.dept : navDept || (person && person.kind === "office" ? person.dept : undefined);
  const metric = METRIC_KEYS.find((k) => k === nav.metric);
  const home = () => setNav({ dept: undefined, staffId: undefined, metric: undefined });
  const openDept = (d: Dept, key?: MetricKey) => setNav({ dept: d, staffId: undefined, metric: key });
  const openStaff = (p: Staff, key?: MetricKey) => setNav({ dept: p.dept, staffId: p.id, metric: key });

  return (
    <div className="ui-page">
      <PageHead
        title="Performance"
        sub={`Last ${PERIOD_DAYS} days to today · ${off} of ${rows.length} departments off target · ${plural(flagged, ["person", "people"])} flagged for review`}
      >
        {dept && (
          <nav className="a1p-crumbs" aria-label="Where you are">
            <button type="button" onClick={home}>All departments</button>
            <span aria-hidden="true">/</span>
            {engineer ? <button type="button" onClick={() => openDept(dept)}>{DEPT_LABEL[dept]}</button> : <b aria-current="page">{DEPT_LABEL[dept]}</b>}
            {engineer && (
              <>
                <span aria-hidden="true">/</span>
                <b aria-current="page">{engineer.name}</b>
              </>
            )}
          </nav>
        )}
      </PageHead>

      {!dept && (
        <>
          <SectionHead title="Flags for review" meta={fl.length ? `${plural(fl.length, ["flag", "flags"])} on ${plural(flagged, ["person", "people"])}` : "Nobody is flagged"} />
          <div className="a1-stack">
            <Framing />
            <FlagList s={s} list={fl} onReview={(f) => openStaff(f.staff, f.measure.key)} />
          </div>

          <SectionHead
            title="Departments"
            meta={`${rows.length} departments against demo targets`}
            actions={
              <>
                <Chip>Demo targets</Chip>
                <Btn size="sm" className="a1p-edit" on={editing} aria-expanded={editing} onClick={() => setEditing((e) => !e)}>{editing ? "Close targets" : "Edit targets"}</Btn>
              </>
            }
          />
          {editing && <TargetsEditor s={s} />}
          <Card pad={false} className="a1p-table">
            <div className="a1p-row is-head" aria-hidden="true">
              <span>Measure</span><span>Figure</span><span>Demo target</span><span>Against target</span><span>Sample</span><span>Trend</span>
            </div>
            {rows.map((r) => (
              <section key={r.dept} className="a1p-dept" aria-label={r.label}>
                <header className="a1p-dept-head">
                  <div className="a1p-dept-name">
                    <h3>{r.label}</h3>
                    <small>{r.people.map((p) => p.name).join(", ") || "No one assigned"}</small>
                  </div>
                  <div className="a1p-dept-state">
                    <Chip tone={r.off.length ? "warn" : "ok"}>{r.off.length ? `${r.off.length} of ${r.measures.length} off target` : "All on target"}</Chip>
                    {r.flags.length > 0 && <Chip tone="accent">{plural(new Set(r.flags.map((f) => f.staff.id)).size, ["person", "people"])} flagged for review</Chip>}
                    {r.notes.length > 0 && <Chip>{plural(r.notes.length, ["follow-up", "follow-ups"])}</Chip>}
                    <Btn size="sm" onClick={() => openDept(r.dept)}>Open</Btn>
                  </div>
                </header>
                {r.measures.map((m) => {
                  const st = statusOf(m);
                  const tr = trendOf(m);
                  return (
                    <button key={m.key} type="button" className="a1p-row" onClick={() => openDept(r.dept, m.key)} aria-label={`${r.label}, ${m.label}: ${m.show}, ${st.word.toLowerCase()}. Open the records.`}>
                      <span className="a1p-row-label">
                        <b>{m.label}</b>
                        {m.misses.length > 0 && hasCauses(m) && <small>{plural(m.misses.length, ["miss", "misses"])}: {causeLine(m)}</small>}
                      </span>
                      <span className="a1p-fig"><small className="a1p-k">Figure</small>{m.show}</span>
                      <span><small className="a1p-k">Demo target</small>{m.targetShow}</span>
                      <span><small className="a1p-k">Against target</small><Chip tone={st.tone}>{st.word}</Chip></span>
                      <span><small className="a1p-k">Sample</small>{plural(m.n, NOUN[m.key])}</span>
                      <span title={tr.detail}><small className="a1p-k">Trend</small>{tr.word}</span>
                    </button>
                  );
                })}
              </section>
            ))}
          </Card>

          <SectionHead title="Follow-ups recorded" meta={s.perfNotes.length ? plural(s.perfNotes.length, ["follow-up", "follow-ups"]) : undefined} />
          <FollowUps s={s} notes={s.perfNotes} empty="No coaching or process change has been assigned yet. Open a department or a person to assign one." />
        </>
      )}

      {dept && !engineer && <DeptView s={s} dept={dept} metric={metric} onMetric={(key) => setNav({ metric: key })} onStaff={openStaff} />}
      {dept && engineer && <PersonView s={s} person={engineer} metric={metric} onMetric={(key) => setNav({ metric: key })} onStaff={openStaff} />}
    </div>
  );
}

const Framing = () => (
  <Note tone="accent" title="A flag is a prompt for a manager to look, never a decision about a person.">
    Nothing on this page starts a disciplinary step. A miss put down to a supplier, dispatch, access or the weather does not count against anyone, and nobody is flagged on fewer than {MIN_SAMPLE} records.
  </Note>
);

/* ── flags ─────────────────────────────────────────────────────────────── */

function FlagList({ s, list, onReview }: { s: State; list: Flag[]; onReview: (f: Flag) => void }) {
  if (!list.length) return <p className="a1-quiet">Nobody is flagged for review on the current targets and recorded causes.</p>;
  return (
    <Card pad={false}>
      <ul className="a1p-flags">
        {list.map((f) => {
          const m = f.measure;
          const unreviewed = m.causes.unreviewed || 0;
          const individual = m.causes.individual || 0;
          return (
            <li key={f.staff.id + m.key} className="a1p-flag">
              <Who s={s} id={f.staff.id} size={34} />
              <div className="a1p-flag-body">
                <b>{FLAG_PHRASE[m.key]} {m.misses.length} of {m.n} comparable {lower(workType(s, f.dept, m.key, f.staff.id))}</b>
                <p>
                  {m.label}: {showMetric(m.key, m.own)} against a {m.targetShow} target. {unreviewed} with no recorded cause
                  {individual ? `, ${individual} recorded as an individual omission` : ""}.
                </p>
                <p className="a1p-flag-peer">{f.compare ? `Same work type: ${f.compare}` : "Nobody else does this work type, so there is no peer figure."}</p>
              </div>
              <Btn variant="primary" size="sm" onClick={() => onReview(f)}>Review</Btn>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* ── demo targets ──────────────────────────────────────────────────────── */

const SUFFIX = { pct: "%", ratio: "% of estimate", days: "days", mins: "minutes" } as const;
const toField = (key: MetricKey, v: number) => (METRIC[key].unit === "pct" || METRIC[key].unit === "ratio" ? String(Math.round(v * 100)) : String(v));
function parseTarget(key: MetricKey, raw: string): { ok: true; value: number } | { ok: false; reason: string } {
  const t = raw.trim();
  if (!/^\d+(\.\d+)?$/.test(t)) return { ok: false, reason: "Enter a number." };
  const n = Number(t);
  switch (METRIC[key].unit) {
    case "pct": return Number.isInteger(n) && n >= 1 && n <= 100 ? { ok: true, value: n / 100 } : { ok: false, reason: "Enter a whole number from 1 to 100." };
    case "ratio": return Number.isInteger(n) && n >= 50 && n <= 300 ? { ok: true, value: n / 100 } : { ok: false, reason: "Enter a whole number from 50 to 300." };
    case "days": return n >= 0.5 && n <= 30 ? { ok: true, value: n } : { ok: false, reason: "Enter a number of days from 0.5 to 30." };
    default: return Number.isInteger(n) && n >= 1 && n <= 240 ? { ok: true, value: n } : { ok: false, reason: "Enter whole minutes from 1 to 240." };
  }
}

function TargetsEditor({ s }: { s: State }) {
  return (
    <Card title="Demo targets" meta="Illustrative figures for the demo, not A1's agreed targets. Change one and every row, state and flag is worked out again at once." className="a1p-targets">
      <div className="a1p-target-grid">
        {METRIC_KEYS.map((key) => <TargetRow key={key} s={s} metric={key} />)}
      </div>
    </Card>
  );
}

function TargetRow({ s, metric }: { s: State; metric: MetricKey }) {
  const current = toField(metric, s.targets[metric]);
  const [draft, setDraft] = useState(current);
  const [err, setErr] = useState("");
  const def = METRIC[metric];
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const p = parseTarget(metric, draft);
    if (!p.ok) return setErr(p.reason);
    setErr("");
    setTarget(metric, p.value);
    setDraft(toField(metric, p.value));
  };
  return (
    <form className="a1p-target" onSubmit={submit} noValidate>
      <label className="a1-label" htmlFor={"a1p-t-" + metric}>
        <b>{def.label}</b>
        <span>Now {def.better === "high" ? "at least" : "at most"} {showMetric(metric, s.targets[metric])}</span>
      </label>
      <div className="a1p-target-field">
        <input id={"a1p-t-" + metric} className="a1-input" inputMode="decimal" value={draft} aria-invalid={!!err} aria-describedby={err ? "a1p-te-" + metric : undefined}
          onChange={(e) => { setDraft(e.target.value); setErr(""); }} />
        <span>{SUFFIX[def.unit]}</span>
        <Btn type="submit" size="sm" disabled={draft.trim() === current}>Set</Btn>
      </div>
      {err && <p className="a1-err" id={"a1p-te-" + metric} role="alert">{err}</p>}
    </form>
  );
}

/* ── level 2: a department ─────────────────────────────────────────────── */

type DrillProps = { metric?: MetricKey; onMetric: (key?: MetricKey) => void; onStaff: (p: Staff, key?: MetricKey) => void };

function DeptView({ s, dept, metric, onMetric, onStaff }: { s: State; dept: Dept } & DrillProps) {
  const measures = deptMeasures(s, dept);
  const crew = deptPeople(s, dept).filter((p) => p.kind === "engineer");
  const fl = flags(s).filter((f) => f.dept === dept);
  const off = measures.filter((m) => !m.ok).length;
  const notes = s.perfNotes.filter((n) => n.dept === dept);
  return (
    <>
      <SectionHead
        title={DEPT_LABEL[dept]}
        meta={`${plural(measures.length, ["measure", "measures"])} · ${off} off target · ${plural(new Set(fl.map((f) => f.staff.id)).size, ["person", "people"])} flagged for review`}
      />
      {fl.length > 0 && (
        <div className="a1-stack">
          <Framing />
          <FlagList s={s} list={fl} onReview={(f) => onStaff(f.staff, f.measure.key)} />
        </div>
      )}

      {crew.length > 0 && (
        <>
          <SectionHead title="People" meta={`${plural(crew.length, ["engineer", "engineers"])}, each measured on their own ${lower(DEPT_LABEL[dept])} work`} />
          <Card pad={false}>
            <div className="a1p-people" style={{ "--n": measures.length } as CSSProperties}>
              <div className="a1p-person is-head" aria-hidden="true">
                <span>Engineer</span>
                {measures.map((m) => <span key={m.key}>{m.label}</span>)}
                <span />
              </div>
              {crew.map((p) => {
                const own = staffMeasures(s, p.id);
                const mine = fl.filter((f) => f.staff.id === p.id);
                return (
                  <div key={p.id} className="a1p-person">
                    <div className="a1p-person-who">
                      <Who s={s} id={p.id} size={30} />
                      {mine.length > 0 && <Chip tone="accent">{plural(mine.length, ["flag", "flags"])} for review</Chip>}
                    </div>
                    {measures.map((dm) => {
                      const m = own.find((x) => x.key === dm.key);
                      if (!m) return <span key={dm.key} className="a1p-cell is-none"><small className="a1p-k">{dm.label}</small>No records</span>;
                      return (
                        <button key={dm.key} type="button" className={"a1p-cell" + (m.ok ? "" : " is-off")} onClick={() => onStaff(p, m.key)}
                          aria-label={`${p.name}, ${m.label}: ${m.show} on ${plural(m.n, NOUN[m.key])}, ${statusOf(m).word.toLowerCase()}. Open the records.`}>
                          <small className="a1p-k">{dm.label}</small>
                          <b>{m.show}</b>
                          <small>{statusOf(m).word} · {plural(m.n, NOUN[m.key])}</small>
                        </button>
                      );
                    })}
                    <Btn size="sm" onClick={() => onStaff(p)}>Open</Btn>
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      )}

      <SectionHead title="Measures" meta={`Target, sample, period, work type, trend and cause for each`} />
      <div className="a1-stack">
        {measures.map((m, i) => (
          <MeasureCard key={m.key} s={s} m={m} dept={dept} i={i} open={metric === m.key} onToggle={() => onMetric(metric === m.key ? undefined : m.key)} onStaff={onStaff} />
        ))}
      </div>

      <SectionHead title="Follow-ups recorded" meta={notes.length ? plural(notes.length, ["follow-up", "follow-ups"]) : undefined} />
      <FollowUps s={s} notes={notes} empty="Nothing assigned for this department yet. Open a measure to assign coaching or a process change." />
    </>
  );
}

/* ── level 3: a person ─────────────────────────────────────────────────── */

function PersonView({ s, person, metric, onMetric, onStaff }: { s: State; person: Staff } & DrillProps) {
  const measures = staffMeasures(s, person.id);
  const fl = flags(s).filter((f) => f.staff.id === person.id);
  const notes = s.perfNotes.filter((n) => n.staffId === person.id);
  const off = measures.filter((m) => !m.ok).length;
  return (
    <>
      <div className="a1p-person-head">
        <Who s={s} id={person.id} size={44} sub={`${person.role} · ${DEPT_LABEL[person.dept]}`} />
        <span className="a1p-person-meta">
          {plural(measures.length, ["measure", "measures"])} · {off} off target · {fl.length ? plural(fl.length, ["flag", "flags"]) + " for review" : "not flagged"}
        </span>
      </div>
      {fl.length > 0 && (
        <Note tone="accent" title={`Flagged for a manager to look at: ${fl.map((f) => lower(f.measure.label)).join(", ")}.`}>
          A flag is a prompt to look, never a decision about a person, and nothing here starts a disciplinary step. Record the cause of each miss below and the flag is worked out again at once.
        </Note>
      )}
      {!measures.length && <p className="a1-quiet">No closed jobs or attended visits in the last {PERIOD_DAYS} days.</p>}

      <SectionHead title="Measures" meta={`${TRADE_LABEL[person.skills[0]]} work, last ${PERIOD_DAYS} days to today`} />
      <div className="a1-stack">
        {measures.map((m, i) => (
          <MeasureCard key={m.key} s={s} m={m} dept={person.dept} staffId={person.id} i={i} open={metric === m.key} onToggle={() => onMetric(metric === m.key ? undefined : m.key)} onStaff={onStaff} />
        ))}
      </div>

      <SectionHead title="Follow-ups recorded" meta={notes.length ? plural(notes.length, ["follow-up", "follow-ups"]) : undefined} />
      <FollowUps s={s} notes={notes} empty={`Nothing assigned for ${person.name} yet. Open a measure to assign coaching or a process change.`} />
    </>
  );
}

/* ── one measure: the facts, the causes, the records, the follow-up ────── */

type Before = { label: string; cause: Cause; own: number; attributable: number; flags: number };

function MeasureCard({ s, m, dept, staffId, i, open, onToggle, onStaff }: {
  s: State; m: Measure; dept: Dept; staffId?: ID; i: number; open: boolean; onToggle: () => void; onStaff: (p: Staff, key?: MetricKey) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [formFor, setFormFor] = useState<string | null>(null);
  const [cause, setCause] = useState<Cause>("supplier");
  const [note, setNote] = useState("");
  const [before, setBefore] = useState<Before | null>(null);
  const [follow, setFollow] = useState(false);
  const [assigned, setAssigned] = useState<string | null>(null);

  useEffect(() => {
    if (open) box.current?.scrollIntoView({ block: "nearest" });
  }, [open]);

  const st = statusOf(m);
  const tr = trendOf(m);
  const who = staffId ? staffName(s, staffId) : "the team";
  const reviewable = REVIEWABLE.includes(m.key);
  const nowFlags = flagCount(s, dept, m.key, staffId);
  const leak = m.key === "margin" ? m.misses.reduce((t, x) => t + shortfall(s, m, x), 0) : 0;
  const peers = s.staff
    .filter((p) => p.kind === "engineer" && p.dept === dept && p.id !== staffId)
    .map((p) => ({ p, m: staffMeasures(s, p.id).find((x) => x.key === m.key) }))
    .filter((x): x is { p: Staff; m: Measure } => !!x.m);

  const record = (miss: Miss, label: string) => {
    setBefore({ label, cause, own: m.own, attributable: m.attributable, flags: nowFlags });
    annotate(m.key === "commitments" && miss.visitId ? { visitId: miss.visitId, metric: m.key, cause, note } : { jobId: miss.jobId, metric: m.key, cause, note });
    setFormFor(null);
    setNote("");
  };

  return (
    <Card className={"a1p-measure" + (open ? " is-open" : "")} style={{ "--i": i } as CSSProperties}>
      <div ref={box} className="a1p-m-top">
        <div className="a1p-m-title">
          <h3>{m.label}</h3>
          <p>{METRIC[m.key].what}</p>
        </div>
        <div className="a1p-m-fig">
          <b>{m.show}</b>
          <Chip tone={st.tone}>{st.word}</Chip>
        </div>
        <Btn size="sm" on={open} aria-expanded={open} onClick={onToggle}>
          {open ? "Close" : m.misses.length ? `Show ${plural(m.misses.length, ["record", "records"])}` : "Open"}
        </Btn>
      </div>

      <dl className="a1p-facts">
        <div><dt>Sample size</dt><dd>{plural(m.n, NOUN[m.key])}</dd></div>
        <div><dt>Period</dt><dd>{periodOf(m.key)}</dd></div>
        <div><dt>Comparable work type</dt><dd>{workType(s, dept, m.key, staffId)}</dd></div>
        <div><dt>Demo target</dt><dd>{METRIC[m.key].better === "high" ? "At least" : "At most"} {m.targetShow}</dd></div>
        <div><dt>Trend</dt><dd>{tr.word}<small>{tr.detail}</small></dd></div>
        <div><dt>Counted on</dt><dd>{m.basis}</dd></div>
      </dl>

      <div className="a1p-cause">
        <span className="a1p-cause-title">{hasCauses(m) ? `Cause of the ${plural(m.misses.length, ["miss", "misses"])}, each kept separate` : "Cause"}</span>
        {hasCauses(m) ? (
          <ul className="a1p-causes" aria-label="Misses by recorded cause">
            {CAUSE_ORDER.map((c) => (
              <li key={c} className={m.causes[c] ? (c === "unreviewed" ? "is-open" : "is-on") : ""}>
                <b>{m.causes[c] || 0}</b>
                <span>{CAUSE_LABEL[c]}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="a1-quiet">
            {!m.misses.length ? "No misses in the period, so there is no cause to record."
              : m.key === "auto_handled" ? "Routing a call to a person is the rule working, not a miss by anyone."
              : "These are not put down to a person, so no cause is recorded against anyone."}
          </p>
        )}
        {reviewable && m.misses.length > 0 && (dept === "dispatch" ? (
          <p className="a1p-own">
            All records: <b>{m.show}</b>. Put down to dispatch: <b>{m.attributable}</b> of {plural(m.misses.length, ["miss", "misses"])}. The rest belong to a supplier, access, the weather or a crew.
          </p>
        ) : (
          <p className="a1p-own">
            All records: <b>{m.show}</b>. With excused records left out, the figure {who} is judged on: <b>{showMetric(m.key, m.own)}</b>. Counted against {who}: <b>{m.attributable}</b> of {plural(m.misses.length, ["miss", "misses"])}.
          </p>
        ))}
      </div>

      {open && (
        <div className="a1p-m-open">
          {before && (
            <Note tone="ok" title={`Cause recorded on ${before.label}: ${CAUSE_LABEL[before.cause].toLowerCase()}.`}>
              {dept === "dispatch"
                ? `Misses put down to dispatch: ${before.attributable} before, ${m.attributable} now.`
                : `Figure ${who} is judged on: ${showMetric(m.key, before.own)} before, ${showMetric(m.key, m.own)} now. Misses counted against ${who}: ${before.attributable} before, ${m.attributable} now.`}{" "}
              Flags for review on this measure: {before.flags} before, {nowFlags} now{before.flags > 0 && nowFlags === 0 ? ". The flag has cleared." : "."}
            </Note>
          )}

          {peers.length > 0 && (
            <div className="a1p-block">
              <h4>{staffId ? "Peers on the same work type" : "By person"}</h4>
              <ul className="a1p-peers">
                {peers.map(({ p, m: pm }) => (
                  <li key={p.id}>
                    <button type="button" className="a1-link" onClick={() => onStaff(p, m.key)}>{p.name}</button>
                    <span>{pm.show} on {plural(pm.n, NOUN[pm.key])}{pm.n < MIN_SAMPLE ? `, fewer than ${MIN_SAMPLE} records so not compared` : ""}</span>
                    <span className="a1p-peer-state">{statusOf(pm).word}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {staffId && !peers.length && <p className="a1-quiet">Nobody else in {lower(DEPT_LABEL[dept])} is measured on this work type, so there is no peer figure.</p>}

          <div className="a1p-block">
            <h4>
              {MISS_TITLE[m.key]}
              <span>{plural(m.misses.length, ["record", "records"])}{leak > 0 ? `, ${euro(leak)} short of the ${m.targetShow} target in all` : ""}</span>
            </h4>
            {!m.misses.length && <p className="a1-quiet">Nothing missed in the period.</p>}
            <ul className="a1p-misses">
              {m.misses.map((miss, idx) => {
                const id = missId(miss, idx);
                const ref = missRef(miss);
                const label = miss.jobId || miss.quoteId || (miss.callId ? "the call" : "the record");
                const can = reviewable && !!(m.key === "commitments" ? miss.visitId : miss.jobId);
                const short = m.key === "margin" ? shortfall(s, m, miss) : 0;
                return (
                  <li key={id} className="a1p-miss">
                    <div className="a1p-miss-main">
                      <p>
                        {ref && <RefLink s={s} r={ref}>{miss.jobId || miss.quoteId}</RefLink>} {missText(miss)}
                      </p>
                      <small>
                        {dayLabel(s.baseDate, miss.day, today(s))}
                        {miss.staffId && !staffId ? ` · ${staffName(s, miss.staffId)}` : ""}
                        {short > 0 ? ` · ${euro(short)} short of the ${m.targetShow} target` : ""}
                      </small>
                      {hasCauses(m) && (
                        <span className="a1p-miss-cause">
                          <Chip tone={miss.cause ? "neutral" : "warn"}>{CAUSE_LABEL[miss.cause || "unreviewed"]}</Chip>
                          {miss.note && <span>{miss.note}</span>}
                        </span>
                      )}
                    </div>
                    {can && formFor !== id && (
                      <Btn size="sm" onClick={() => { setFormFor(id); setCause(miss.cause || "supplier"); setNote(""); }}>{miss.cause ? "Change cause" : "Record cause"}</Btn>
                    )}
                    {can && formFor === id && (
                      <form className="a1p-miss-form" onSubmit={(e) => { e.preventDefault(); record(miss, label); }}>
                        <label className="a1-label">
                          Cause
                          <select className="a1-select" value={cause} onChange={(e) => setCause(e.target.value as Cause)}>
                            {CAUSES.map((c) => <option key={c} value={c}>{CAUSE_LABEL[c]}</option>)}
                          </select>
                        </label>
                        <label className="a1-label a1p-grow">
                          Note
                          <input className="a1-input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="What the review found" />
                        </label>
                        <div className="a1-rowx">
                          <Btn type="submit" variant="primary" size="sm">Save cause</Btn>
                          <Btn size="sm" variant="ghost" onClick={() => setFormFor(null)}>Cancel</Btn>
                        </div>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="a1p-block">
            <h4>Manager follow-up<span>Coaching or a process change. There is no disciplinary option.</span></h4>
            {assigned && <Note tone="ok" title={assigned}>It is listed under follow-ups recorded, with the task that was made for it.</Note>}
            {follow ? (
              <FollowForm s={s} who={who} onCancel={() => setFollow(false)}
                onSave={(p) => {
                  assignFollow({ dept, staffId, metric: m.key, ...p });
                  setAssigned(`${p.follow === "coaching" ? "Coaching" : "Process change"} assigned to ${staffName(s, p.assigneeId)}.`);
                  setFollow(false);
                }} />
            ) : (
              <div><Btn size="sm" onClick={() => { setFollow(true); setAssigned(null); }}>Assign follow-up</Btn></div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}

function FollowForm({ s, who, onSave, onCancel }: { s: State; who: string; onSave: (p: { follow: "coaching" | "process"; assigneeId: ID; text: string }) => void; onCancel: () => void }) {
  const [follow, setFollowType] = useState<"coaching" | "process">("coaching");
  const [assigneeId, setAssignee] = useState<ID>(MANAGERS[0]);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  return (
    <form className="a1-form a1p-follow" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return setErr("Write what the follow-up is."); onSave({ follow, assigneeId, text }); }} noValidate>
      <Seg label="Type of follow-up" size="sm" value={follow} onPick={(id) => setFollowType(id === "process" ? "process" : "coaching")}
        items={[{ id: "coaching", label: "Coaching" }, { id: "process", label: "Process change" }]} />
      <label className="a1-label">
        Who will do it
        <select className="a1-select" value={assigneeId} onChange={(e) => setAssignee(e.target.value)}>
          {MANAGERS.map((id) => <option key={id} value={id}>{staffName(s, id)}, {lower(staffOf(s, id)?.role || "manager")}</option>)}
        </select>
      </label>
      <label className="a1-label">
        Note
        <textarea className="a1-area" value={text} onChange={(e) => { setText(e.target.value); setErr(""); }}
          placeholder={follow === "coaching" ? `What to go through with ${who}` : "What should change in how the work is set up"} />
      </label>
      {err && <p className="a1-err" role="alert">{err}</p>}
      <div className="a1-rowx">
        <Btn type="submit" variant="primary" size="sm">Assign follow-up</Btn>
        <Btn size="sm" variant="ghost" onClick={onCancel}>Cancel</Btn>
      </div>
    </form>
  );
}

/* ── notes and follow-ups already recorded ─────────────────────────────── */

function FollowUps({ s, notes, empty }: { s: State; notes: PerfNote[]; empty: string }) {
  if (!notes.length) return <p className="a1-quiet">{empty}</p>;
  return (
    <Card pad={false}>
      <ul className="a1p-notes">
        {notes.slice().sort((a, b) => b.at - a.at).map((n) => {
          const task = s.tasks.find((t) => t.id === n.taskId);
          return (
            <li key={n.id} className="a1p-note">
              <div className="a1p-note-main">
                <span className="a1-rowx">
                  <Chip tone="info">{n.follow === "process" ? "Process change" : "Coaching"}</Chip>
                  <Chip tone={task?.status === "done" ? "ok" : "neutral"} dot>{task ? (task.status === "done" ? "Task done" : "Task open") : "No task"}</Chip>
                </span>
                <p>{n.text}</p>
                <small>
                  About {n.staffId ? staffName(s, n.staffId) : "the team"}, {DEPT_LABEL[n.dept]} · {METRIC[n.metric].label} · recorded {when(s.baseDate, n.at, s.clock)} by {staffName(s, n.by)}
                </small>
              </div>
              {task && <Who s={s} id={task.assigneeId} sub={task.status === "done" ? "Done" : `Due ${when(s.baseDate, task.due, s.clock)}`} />}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
