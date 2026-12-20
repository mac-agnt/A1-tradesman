import { useState } from "react";
import { Btn, Card, Chip } from "../../../components/ui";
import { dateShort, euro, when } from "../../../a1/format";
import { openA1 } from "../../../a1/nav";
import { useA1 } from "../../../a1/store";
import { callStats, cohort, COHORT, homeDecisions, INTERVENTION_LABEL, interventionStats, jobCounts, LEVEL_LABEL, staffName } from "../../../a1/selectors";
import type { InterventionKind } from "../../../a1/types";
import { Num, Refs } from "./shared";
import "../../../styles/a1-home.css";

/* Home's own widgets for A1, in the widget rail (the centre column stays clean: CLAUDE.md).
   Every figure is counted from the store on render and opens the records behind it. */

const Phone = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 4.5h3.6l1.7 4.2-2.2 1.4a10.8 10.8 0 0 0 5.8 5.8l1.4-2.2 4.2 1.7V19a1.5 1.5 0 0 1-1.6 1.5C10.5 20 4 13.5 3.5 6.1A1.5 1.5 0 0 1 5 4.5Z" />
  </svg>
);

/** Who had to pick up the phone. */
function CallsWidget() {
  const s = useA1();
  const c = callStats(s);
  const iv = interventionStats(s);
  const [kind, setKind] = useState<InterventionKind | null>(null);
  const calls = (bucket?: string) => () => openA1("Calls", bucket ? { bucket } : {});
  const open = c.live + c.missed;
  return (
    <Card className="a1h" title="Today's calls" meta={`${c.total} calls = ${c.auto} automatic + ${c.duty} duty team + ${c.eugene} Eugene${open ? " + " + open + " open" : ""}`}
      actions={<Btn size="sm" variant="primary" icon={<Phone />} onClick={() => openA1("Calls", { run: "tap" })}>Run incoming call</Btn>}>
      <div className="a1h-row is-3">
        <Num value={c.auto} label="Handled automatically" tone="ok" onOpen={calls("auto")} />
        <Num value={c.duty} label="Duty team" onOpen={calls("duty")} />
        <Num value={c.eugene} label="Reached Eugene" tone={c.eugene ? "warn" : undefined} onOpen={calls("eugene")} />
      </div>
      <p className="a1h-line">
        <button type="button" className="a1-link" onClick={calls()}>{c.answered} answered</button>
        <span>{c.resolved} resolved</span>
        <button type="button" className="a1-link" onClick={calls("live")}>{c.pending} pending</button>
        <span>{c.escalated} escalated to a person</span>
        {c.missed > 0 && <button type="button" className="a1-link" onClick={calls("missed")}>{c.missed} not answered, not counted as handled</button>}
      </p>
      <div className="a1h-sub">
        <span>Office interventions today, counted separately: {iv.total}</span>
        <div className="a1h-kinds">
          {(Object.keys(INTERVENTION_LABEL) as InterventionKind[]).map((k) => (
            <button key={k} type="button" className={kind === k ? "a1h-kind is-on" : "a1h-kind"} aria-pressed={kind === k} onClick={() => setKind(kind === k ? null : k)}>
              <b>{iv.byKind[k].length}</b> {INTERVENTION_LABEL[k]}
            </button>
          ))}
        </div>
        {kind && (
          <ul className="a1h-list">
            {iv.byKind[kind].length === 0 && <li className="a1-quiet">None today.</li>}
            {iv.byKind[kind].map((i) => (
              <li key={i.id}>
                <b>{when(s.baseDate, i.at, s.clock)} · {staffName(s, i.staffId)}</b>
                <span>{i.text}</span>
                <small>Why: {i.reason}</small>
                <Refs s={s} refs={i.refs} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}

/** Where the marketing money went: one dated cohort, spend through to gross profit. */
function SalesWidget() {
  const s = useA1();
  const c = cohort(s);
  const go = (stage?: string) => () => openA1("Sales", stage ? { stage } : {});
  return (
    <Card className="a1h" title="Sales and marketing" meta={`Enquiries from ${dateShort(s.baseDate, COHORT.from)} to ${dateShort(s.baseDate, COHORT.to)}, all sources`}>
      <div className="a1h-row is-4">
        <Num value={c.show.spend} label="Spend" onOpen={go()} />
        <Num value={c.leads.length} label="Leads" onOpen={go("leads")} />
        <Num value={c.qualified.length} label="Qualified" onOpen={go("qualified")} />
        <Num value={c.quotes.length} label="Quotes" onOpen={go("quotes")} />
        <Num value={c.wins.length} label="Wins" onOpen={go("wins")} />
        <Num value={c.show.booked} label="Booked" onOpen={go("wins")} />
        <Num value={c.show.invoiced} label="Invoiced" onOpen={go("invoiced")} />
        <Num value={c.show.grossProfit} label="Gross profit" note="on invoiced work" onOpen={go("invoiced")} />
      </div>
      <div className="a1h-row is-4 is-ratios">
        <Num value={c.show.costPerLead} label="Cost per lead" onOpen={go("leads")} />
        <Num value={c.show.acquisitionCost} label="Per customer" onOpen={go("wins")} />
        <Num value={c.show.winRate} label="Quote win rate" onOpen={go("quotes")} />
        <Num value={c.show.roas} label="Booked ÷ spend" onOpen={go("wins")} />
      </div>
    </Card>
  );
}

/** The work itself: what is live, late, stuck, and finished but not yet billed. */
function JobsWidget() {
  const s = useA1();
  const j = jobCounts(s);
  const money = s.role === "eugene";
  const jobs = (filter: string) => () => openA1("Jobs", { tab: "all", filter });
  return (
    <Card className="a1h" title="Jobs" meta={`${j.today} on today's board, ${j.unassigned} waiting for a crew`}>
      <div className="a1h-row is-4">
        <Num value={j.active} label="Active jobs" onOpen={jobs("active")} />
        <Num value={j.late} label="Late" tone={j.late ? "warn" : undefined} onOpen={jobs("late")} />
        <Num value={j.blockedProjects} label="Blocked projects" tone={j.blockedProjects ? "bad" : undefined} onOpen={() => openA1("Jobs", { tab: "projects" })} />
        <Num value={j.billing} label="Awaiting billing" note={money ? euro(j.billingValue) + " completed" : undefined} onOpen={jobs("billing")} />
      </div>
    </Card>
  );
}

/** The three most urgent decisions. Assigned and resolved ones leave this list. */
function DecisionsWidget() {
  const s = useA1();
  const list = homeDecisions(s);
  return (
    <Card className="a1h" title="Decisions" meta={list.length ? "Most urgent first" : "Nothing is waiting on a decision"}
      actions={<Btn size="sm" variant="ghost" onClick={() => openA1("Actions", { tab: "open" })}>All actions</Btn>}>
      <ul className="a1h-decisions">
        {list.map((a) => (
          <li key={a.id}>
            <button type="button" onClick={() => openA1("Actions", { tab: "open", id: a.id })}>
              <b>{a.title}</b>
              <small>
                {staffName(s, a.ownerId)} · due {when(s.baseDate, a.due, s.clock).replace(/^[TY]/, (c) => c.toLowerCase())}
                {a.due < s.clock ? " · overdue" : ""}
              </small>
            </button>
            <Chip tone={a.level === "director" ? "accent" : "neutral"}>{LEVEL_LABEL[a.level]}</Chip>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function HomeWidgets() {
  const s = useA1();
  return (
    <>
      <CallsWidget />
      {s.role === "eugene" && <SalesWidget />}
      <JobsWidget />
      <DecisionsWidget />
    </>
  );
}
