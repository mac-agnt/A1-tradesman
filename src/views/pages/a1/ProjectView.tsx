import { useState, type CSSProperties } from "react";
import { Btn, Card, Chip, Empty, SectionHead } from "../../../components/ui";
import { approveAction } from "../../../a1/actions";
import { dateOf, euro, minOf, when } from "../../../a1/format";
import { openA1, useNav } from "../../../a1/nav";
import { CAUSE_LABEL } from "../../../a1/perf";
import { canApprove, contactOf, isLive, jobNotes, jobOf, jobVisits, projectView, siteOf, staffName, today, visitWindow, type ProjectJob } from "../../../a1/selectors";
import { live } from "../../../a1/schedule";
import { useA1 } from "../../../a1/store";
import type { Delivery, ID, Project, State } from "../../../a1/types";
import { dayWords, plural } from "./JobDetail";
import { JobStatusChip, KV, Note, Sms } from "./shared";
import "../../../styles/a1-jobs.css";

/* Projects: progress is counted from signed-off required jobs only, never from visits or time. */

const DELIVERY_WORD: Record<Delivery["status"], string> = {
  on_time: "On time", delayed: "Delayed", alternative_approved: "Alternative supplier approved", delivered: "Delivered",
};
const slipWords = (n: number) => (n ? `${plural(n, "day")} behind the agreed date` : "On the agreed date");
const pctOf = (n: number, of: number) => (n / of) * 100 + "%";

function Timeline({ s, p, rows, forecastFinish, openJob }: { s: State; p: Project; rows: ProjectJob[]; forecastFinish: number; openJob: (id: ID) => void }) {
  const t = today(s);
  const firstDay = (r: ProjectJob) => {
    const vs = jobVisits(s, r.job.id).filter(live);
    return Math.min(r.forecast, r.baseline, ...(vs.length ? [vs[0].day] : []));
  };
  const from = Math.min(t, ...rows.map(firstDay));
  const to = Math.max(t, forecastFinish, p.baselineFinish);
  const n = to - from + 1;
  const days = Array.from({ length: n }, (_, i) => from + i);
  const left = (day: number) => pctOf(day - from, n);
  const groups = [...p.phases, ...rows.map((r) => r.job.phase || "Other work").filter((ph) => !p.phases.includes(ph))]
    .filter((ph, i, a) => a.indexOf(ph) === i)
    .map((phase) => ({ phase, rows: rows.filter((r) => (r.job.phase || "Other work") === phase) }))
    .filter((g) => g.rows.length);

  return (
    <div className="a1j-pt" style={{ "--n": n } as CSSProperties}>
      <div className="a1j-pt-axis" aria-hidden="true">
        <span />
        <div className="a1j-pt-days">
          {days.map((d) => {
            const date = dateOf(s.baseDate, d);
            return (
              <span key={d} className={d === t ? "is-today" : d === p.baselineFinish ? "is-agreed" : ""}>
                {date.getUTCDate()}
              </span>
            );
          })}
        </div>
      </div>
      {groups.map((g) => (
        <div key={g.phase} className="a1j-pt-group">
          <div className="a1j-pt-phase">
            <b>{g.phase}</b>
            <span>
              {g.rows.filter((r) => r.signed).length} of {g.rows.length} signed off
            </span>
          </div>
          {g.rows.map((r) => {
            const deps = (r.job.dependsOn || []).map((id) => jobOf(s, id)).filter(Boolean);
            const start = firstDay(r);
            const upcoming = r.visit && (r.visit.status === "planned" || r.visit.status === "on_site") ? r.visit : undefined;
            return (
              <div key={r.job.id} className={"a1j-pt-row" + (r.job.blocker ? " is-blocked" : "")}>
                <div className="a1j-pt-info">
                  <button type="button" className="a1-link a1j-pt-title" onClick={() => openJob(r.job.id)}>
                    {r.job.title}
                  </button>
                  <span className="a1j-pt-meta">
                    {r.job.id}, {r.assignee ? r.assignee.name : "unassigned"}
                  </span>
                  <JobStatusChip status={r.job.status} />
                </div>
                <div className="a1j-pt-body">
                  <div className="a1j-pt-track" aria-hidden="true">
                    <i className="a1j-pt-now" style={{ left: pctOf(t - from + minOf(s.clock) / 1440, n) }} />
                    <i className="a1j-pt-agreed" style={{ left: left(p.baselineFinish + 1) }} />
                    {r.signed ? (
                      <i className="a1j-pt-bar is-done" style={{ left: left(start), width: pctOf(r.forecast - start + 1, n) }} />
                    ) : (
                      <>
                        {r.slip > 0 && <i className="a1j-pt-bar is-slip" style={{ left: left(r.baseline), width: pctOf(r.forecast - r.baseline + 1, n) }} />}
                        <i className="a1j-pt-bar is-base" style={{ left: left(r.baseline), width: pctOf(1, n) }} />
                        <i className={"a1j-pt-bar is-forecast" + (r.slip ? " is-late" : "")} style={{ left: left(r.forecast), width: pctOf(1, n) }} />
                      </>
                    )}
                  </div>
                  <ul className="a1j-pt-words">
                    <li>
                      {r.signed
                        ? `Signed off ${dayWords(s, r.forecast)}.`
                        : `Agreed ${dayWords(s, r.baseline)}. Forecast ${dayWords(s, r.forecast)}, ${r.slip ? `${plural(r.slip, "day")} late` : "on the agreed day"}.`}
                    </li>
                    {r.waitsOn ? (
                      <li>Waits on {r.waitsOn.title.toLowerCase()} ({r.waitsOn.id}).</li>
                    ) : (
                      deps.length > 0 && <li className="is-quiet">Follows {deps.map((d) => d!.title.toLowerCase()).join(" and ")}.</li>
                    )}
                    {r.job.blocker && (
                      <li className="is-bad">
                        Blocked: {r.job.blocker.reason} Cause: {CAUSE_LABEL[r.job.blocker.cause].toLowerCase()}.
                      </li>
                    )}
                    {!r.signed && upcoming && (
                      <li>
                        Visit {visitWindow(s, upcoming)}
                        {upcoming.hold ? `. Provisional: ${upcoming.hold.toLowerCase()}.` : "."}
                      </li>
                    )}
                    {!r.signed && !upcoming && <li className="is-bad">{r.job.status === "reopened" ? "Reopened. No return visit booked yet." : "No visit booked."}</li>}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      ))}
      <ul className="a1j-pt-legend">
        <li><i className="a1j-pt-bar is-done" />Signed off</li>
        <li><i className="a1j-pt-bar is-base" />Agreed day</li>
        <li><i className="a1j-pt-bar is-forecast" />Forecast day</li>
        <li><i className="a1j-pt-bar is-forecast is-late" />Forecast, late</li>
        <li><i className="a1j-pt-key is-now" />{dayWords(s, t)}</li>
        <li><i className="a1j-pt-key is-agreed" />Agreed finish, end of {dayWords(s, p.baselineFinish)}</li>
      </ul>
    </div>
  );
}

function OpenProject({ s, p, openJob }: { s: State; p: Project; openJob: (id: ID) => void }) {
  const [err, setErr] = useState("");
  const view = projectView(s, p);
  const contact = contactOf(s, p.contactId);
  const site = siteOf(s, p.siteId);
  const money = s.role === "eugene";
  const action = s.actions.find((a) => a.kind === "delivery" && a.refs.some((r) => r.type === "project" && r.id === p.id));
  const actionJobs = action ? action.refs.filter((r) => r.type === "job").map((r) => jobOf(s, r.id)).filter(Boolean) : [];
  const can: { ok: boolean; reason?: string } = action ? canApprove(s, action) : { ok: false };
  const required = view.rows.filter((r) => r.job.required);
  const deliveries = p.deliveries.filter((d) => d.status !== "on_time");

  const approve = () => {
    if (!action) return;
    const r = approveAction(action.id);
    setErr(r.ok ? "" : r.reason || "This could not be approved.");
  };

  return (
    <>
      <Card className="a1j-pv-head">
        <div className="a1j-pv-top">
          <div>
            <h3 className="a1j-pv-name">{p.name}</h3>
            <p className="a1j-pv-sub">
              {p.id}, {contact?.name}
              {contact?.org ? `, ${contact.org}` : ""}, {site?.address}
            </p>
          </div>
          <Chip tone={view.slip ? "warn" : "ok"}>{slipWords(view.slip)}</Chip>
        </div>
        <p className="a1j-pv-progress">
          <b>
            {view.signed} of {view.required}
          </b>{" "}
          required jobs signed off
        </p>
        <div className="a1j-pv-segs" role="img" aria-label={`${view.signed} of ${view.required} required jobs signed off`}>
          {required.map((r) => (
            <i key={r.job.id} className={r.signed ? "is-on" : r.job.blocker ? "is-blocked" : ""} />
          ))}
        </div>
        <p className="a1-quiet">Progress counts signed-off jobs only. A visit that has happened, or a crew that has left site, does not move it.</p>
        <KV
          rows={[
            ["Agreed finish", dayWords(s, p.baselineFinish)],
            ["Forecast finish", dayWords(s, view.forecastFinish)],
            ["Slip", slipWords(view.slip)],
            ["Project manager", staffName(s, p.managerId)],
            ...(money ? ([["Contract value", `${euro(p.value)} ex VAT`]] as [string, string][]) : []),
          ]}
        />
      </Card>

      {(deliveries.length > 0 || action) && (
        <Card title={view.delivery ? "What is holding it up" : "Delivery"} meta={view.delivery ? `Root cause: late delivery from ${view.delivery.supplier}.` : undefined} className="a1j-pv-delay" style={{ "--i": 1 } as CSSProperties}>
          {deliveries.map((d) => {
            const blocks = jobOf(s, d.blocksJobId);
            return (
              <KV
                key={d.id}
                rows={[
                  ["Item", d.item],
                  ["Supplier", d.firstSupplier ? `${d.supplier}, in place of ${d.firstSupplier}, whose late delivery caused the slip` : d.supplier],
                  ["Status", DELIVERY_WORD[d.status]],
                  ["Originally due", dayWords(s, d.dueDay)],
                  [d.status === "delayed" ? "New time" : "Arriving", when(s.baseDate, d.etaDay * 1440 + d.etaMin, s.clock)],
                  ...(d.status === "delayed" && d.alternative
                    ? ([["Alternative on offer", `${d.alternative.supplier}, ${when(s.baseDate, d.alternative.day * 1440 + d.alternative.min, s.clock)}${money ? `, ${euro(d.alternative.extraCost)} more` : ""}`]] as [string, string][])
                    : []),
                  ...(blocks ? ([["Needed for", `${blocks.id} ${blocks.title}`]] as [string, string][]) : []),
                ]}
              />
            );
          })}

          {view.blocked.length > 0 && (
            <div className="a1j-pv-block">
              <b>Affected visits</b>
              <ul className="a1j-pv-visits">
                {view.blocked.map((r) => (
                  <li key={r.job.id}>
                    <button type="button" className="a1-link" onClick={() => openJob(r.job.id)}>
                      {r.job.title}
                    </button>
                    <span>
                      {r.visit ? `${visitWindow(s, r.visit)} with ${staffName(s, r.visit.staffId)}` : "No visit booked"}
                      {r.visit?.hold ? `. Provisional: ${r.visit.hold.toLowerCase()}` : ""}
                      {r.slip ? `. Slips ${plural(r.slip, "day")}.` : "."}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {action && isLive(s, action) && (
            <div className="a1j-pv-decide">
              <Note tone="accent" title={action.title}>
                {money ? `${action.proposed} ${action.impact}` : `Switch the order to the alternative supplier, then move the affected visits in sequence and tell the customer. ${action.impact}`}
              </Note>
              <div className="a1j-btnrow">
                {can.ok ? (
                  <Btn variant="primary" onClick={approve}>
                    Approve alternative delivery
                  </Btn>
                ) : (
                  <p className="a1j-flag is-warn">{can.reason} It is waiting in the actions queue.</p>
                )}
                <button type="button" className="a1-link a1j-small" onClick={() => openA1("Actions", { id: action.id })}>
                  Open in Actions
                </button>
              </div>
              {err && <p className="a1-err" role="alert">{err}</p>}
            </div>
          )}

          {action && action.status === "resolved" && (
            <div className="a1j-pv-decide">
              <Note tone="ok" title="Alternative delivery approved">
                {action.history.length ? action.history[action.history.length - 1].text : "Delivery switched."}
              </Note>
              <p className="a1j-text">
                Progress stays at {view.signed} of {view.required} until the remaining jobs are signed off. The forecast is now {slipWords(view.slip).toLowerCase()}.
              </p>
              <div className="a1j-pv-block">
                <b>Moved visits</b>
                <ul className="a1j-pv-visits">
                  {actionJobs.map((j) => {
                    const row = view.rows.find((r) => r.job.id === j!.id);
                    return (
                      <li key={j!.id}>
                        <button type="button" className="a1-link" onClick={() => openJob(j!.id)}>
                          {j!.title}
                        </button>
                        <span>{row?.visit ? `${visitWindow(s, row.visit)} with ${staffName(s, row.visit.staffId)}.` : "No visit booked."}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="a1j-pv-block">
                <b>Customer updates</b>
                <div className="a1-stack">
                  {actionJobs.map((j) => {
                    const notes = jobNotes(s, j!.id);
                    return <Sms key={j!.id} s={s} note={notes[notes.length - 1]} />;
                  })}
                </div>
              </div>
              <button type="button" className="a1-link a1j-small" onClick={() => openA1("Actions", { id: action.id })}>
                Open in Actions
              </button>
            </div>
          )}

          {action && !isLive(s, action) && action.status !== "resolved" && (
            <div className="a1j-pv-decide">
              <p className="a1j-text">
                The delivery decision is {action.status === "assigned" ? `with ${staffName(s, action.assignedTo)}` : action.status === "snoozed" ? "snoozed" : "dismissed"}.
              </p>
              <button type="button" className="a1-link a1j-small" onClick={() => openA1("Actions", { id: action.id })}>
                Open in Actions
              </button>
            </div>
          )}
        </Card>
      )}

      <SectionHead title="Dependency timeline" meta={`${plural(view.rows.length, "job")} in ${plural(new Set(view.rows.map((r) => r.job.phase || "Other work")).size, "phase")}, in build order`} />
      <Card pad={false} className="a1j-pv-time" style={{ "--i": 2 } as CSSProperties}>
        <Timeline s={s} p={p} rows={view.rows} forecastFinish={view.forecastFinish} openJob={openJob} />
      </Card>

    </>
  );
}

export function ProjectView() {
  const s = useA1();
  const [nav, setNav] = useNav("Jobs");
  const openJob = (id: ID) => setNav({ jobId: id });
  if (!s.projects.length) return <Empty title="No projects yet" sub="Jobs grouped into a project show here with their dependencies and forecast." />;
  const open = s.projects.find((p) => p.id === nav.projectId) || s.projects[0];
  return (
    <div className="a1j-pv">
      <div className="a1j-pv-list" role="group" aria-label="Projects">
        {s.projects.map((p) => {
          const v = projectView(s, p);
          return (
            <button key={p.id} type="button" className="a1j-pv-pick" aria-pressed={p.id === open.id} onClick={() => setNav({ projectId: p.id })}>
              <b>{p.name}</b>
              <span>
                {p.id}, {v.signed} of {v.required} signed off, {slipWords(v.slip).toLowerCase()}
              </span>
            </button>
          );
        })}
      </div>
      <OpenProject key={open.id} s={s} p={open} openJob={openJob} />
    </div>
  );
}
