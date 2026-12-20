import { useState, type ReactNode } from "react";
import { Btn, Check, Chip, Menu } from "../../../components/ui";
import {
  DEMO_LABOUR_COST, DEMO_LABOUR_RATE, addEvidence, addPart, checkIn, leaveSite, reopenJob, repeatFault, setHours, signOff, toggleCheck,
} from "../../../a1/actions";
import { dateLabel, dayLabel, euro, hhmm, minOf, pct, when } from "../../../a1/format";
import { openA1, useNav } from "../../../a1/nav";
import { CAUSE_LABEL } from "../../../a1/perf";
import { TRADE_LABEL } from "../../../a1/schedule";
import {
  closeBlockers, commercial, contactOf, invoiceOf, jobNotes, jobOf, jobTimeline, jobVisits, projectOf, projectView, returnVisits, siteOf, today, visitWindow,
} from "../../../a1/selectors";
import { useA1 } from "../../../a1/store";
import type { ID, Job, State, Visit, VisitStatus } from "../../../a1/types";
import { CommercialChip, JobStatusChip, KV, Note, Photo, RefLink, Sms, Trail, Who } from "./shared";
import "../../../styles/a1-jobs.css";

/* The job record: one chronological sheet, used by the office (in a drawer) and by the crew
   (inside a visit card). Crew mode shows no money, no office actions and only the engineer's own visits. */

/** "Tomorrow (Tue, 22 Dec)" for days near today, otherwise just the date. */
export function dayWords(s: State, day: number): string {
  const rel = dayLabel(s.baseDate, day, today(s));
  const date = dateLabel(s.baseDate, day);
  return rel === date ? date : `${rel} (${date})`;
}
/** Check-in and check-out of a visit, in words. */
export function visitTimes(v?: Visit): string {
  if (!v || v.checkIn === undefined) return "Not started";
  return `In ${hhmm(minOf(v.checkIn))}` + (v.checkOut !== undefined ? `, out ${hhmm(minOf(v.checkOut))}` : ", still on site");
}
export const VISIT_WORD: Record<VisitStatus, string> = { planned: "Planned", on_site: "On site", done: "Visit done", missed: "Missed", cancelled: "Cancelled" };
export const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

function Sec({ title, meta, children }: { title: ReactNode; meta?: ReactNode; children: ReactNode }) {
  return (
    <section className="a1j-sec">
      <div className="a1j-sec-head">
        <h3>{title}</h3>
        {meta && <span>{meta}</span>}
      </div>
      {children}
    </section>
  );
}

/* ── parts and time ────────────────────────────────────────────────────── */

function PartsTime({ job, money, locked }: { job: Job; money: boolean; locked: boolean }) {
  const [name, setName] = useState("");
  const [qty, setQty] = useState("1");
  const [cost, setCost] = useState("");
  const [err, setErr] = useState("");
  const [hours, setHoursText] = useState(job.actualHours ? String(job.actualHours) : "");
  const [hoursErr, setHoursErr] = useState("");

  const add = () => {
    const n = Number(qty);
    const c = money ? Number(cost || 0) : 0;
    if (!name.trim()) return setErr("Give the part a name.");
    if (!(n > 0)) return setErr("Quantity must be more than zero.");
    if (!(c >= 0)) return setErr("Unit cost cannot be negative.");
    addPart(job.id, name, n, c);
    setName("");
    setQty("1");
    setCost("");
    setErr("");
  };
  const save = () => {
    const h = Number(hours);
    if (!(h > 0)) return setHoursErr("Enter the hours worked, for example 1.5.");
    setHours(job.id, h);
    setHoursErr("");
  };

  return (
    <Sec title="Parts and time" meta={`${plural(job.parts.length, "part")}, ${job.actualHours ? plural(job.actualHours, "hour") + " recorded" : "no time recorded"}`}>
      {job.parts.length ? (
        <ul className="a1j-parts">
          {job.parts.map((p, i) => (
            <li key={i}>
              <span>{p.name}</span>
              <span className="a1j-parts-q">
                {money ? `${p.qty} × ${p.cost ? euro(p.cost, p.cost % 1 ? 2 : 0) : "no cost yet"}` : `Quantity ${p.qty}`}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="a1-quiet">No parts recorded.</p>
      )}
      <p className="a1j-line">
        Time: {job.actualHours ? plural(job.actualHours, "hour") : "none recorded"} against {plural(job.estimateHours, "hour")} estimated.
      </p>
      {!locked && (
        <>
          <form
            className="a1j-form"
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <label className="a1-label a1j-f-name">
              Part
              <input className="a1-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="For example, tap cartridge" />
            </label>
            <label className="a1-label a1j-f-qty">
              Quantity
              <input className="a1-input" type="number" min="1" step="1" inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value)} />
            </label>
            {money && (
              <label className="a1-label a1j-f-cost">
                Unit cost, €
                <input className="a1-input" type="number" min="0" step="0.01" inputMode="decimal" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="0" />
              </label>
            )}
            <Btn type="submit">Add part</Btn>
          </form>
          {err && <p className="a1-err" role="alert">{err}</p>}
          <form
            className="a1j-form"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <label className="a1-label a1j-f-hours">
              Hours worked
              <input className="a1-input" type="number" min="0" step="0.5" inputMode="decimal" value={hours} onChange={(e) => setHoursText(e.target.value)} placeholder="1.5" />
            </label>
            <Btn type="submit">Save time</Btn>
          </form>
          {hoursErr && <p className="a1-err" role="alert">{hoursErr}</p>}
        </>
      )}
      {money && (
        <p className="a1-quiet">
          Rates are illustrative. On work made during the demo, labour is costed at {euro(DEMO_LABOUR_COST)} an hour and charged at {euro(DEMO_LABOUR_RATE)} an hour. A1's real rates are not in this demo.
        </p>
      )}
    </Sec>
  );
}

/* ── evidence ──────────────────────────────────────────────────────────── */

function EvidenceBlock({ s, job, kinds, locked }: { s: State; job: Job; kinds: ("before" | "after")[]; locked: boolean }) {
  const shots = job.evidence.filter((e) => kinds.includes(e.kind));
  const title = kinds.length === 2 ? "Evidence" : kinds[0] === "before" ? "Before photo" : "After photo";
  const missing = kinds.filter((k) => !job.evidence.some((e) => e.kind === k));
  return (
    <Sec title={title} meta="Sample images, the demo holds no real photographs">
      {shots.length ? (
        <div className="a1j-photos">
          {shots.map((e) => (
            <Photo key={e.id} e={e} s={s} />
          ))}
        </div>
      ) : (
        <p className="a1-quiet">{kinds.length === 2 ? "No photos yet." : `No ${kinds[0]} photo yet.`}</p>
      )}
      {shots.length > 0 && missing.length > 0 && <p className="a1-quiet">Still missing: {missing.map((k) => `${k} photo`).join(" and ")}.</p>}
      {!locked && (
        <div className="a1j-btnrow">
          {kinds.map((k) => (
            <Btn key={k} onClick={() => addEvidence(job.id, k)}>
              Add {k} photo
            </Btn>
          ))}
        </div>
      )}
    </Sec>
  );
}

/* ── the record ────────────────────────────────────────────────────────── */

export function JobDetail({ jobId, mode, head = "full" }: { jobId: ID; mode: "office" | "crew"; head?: "full" | "facts" | "none" }) {
  const s = useA1();
  const [jobsNav] = useNav("Jobs");
  const [tried, setTried] = useState(false);
  const [reopening, setReopening] = useState(false);
  const [reason, setReason] = useState("");
  const [refusal, setRefusal] = useState("");
  const [repeat, setRepeat] = useState<{ jobId: ID; again: boolean } | null>(null);

  const job = jobOf(s, jobId);
  if (!job) return <p className="a1-quiet">No such job.</p>;

  const office = mode === "office";
  const money = office && s.role === "eugene";
  const contact = contactOf(s, job.contactId);
  const site = siteOf(s, job.siteId);
  const allVisits = jobVisits(s, job.id);
  const visits = office ? allVisits : allVisits.filter((v) => v.staffId === s.engineerId);
  const blockers = closeBlockers(job);
  const signed = job.status === "signed_off";
  const canSign = job.status === "in_progress" || job.status === "left_site" || job.status === "reopened";
  const locked = signed || job.status === "cancelled";
  const invoice = invoiceOf(s, job.invoiceId);
  const bill = commercial(s, job);
  const project = projectOf(s, job.projectId);
  const returns = returnVisits(s, job.id);
  const notes = jobNotes(s, job.id);
  const done = job.checklist.filter((c) => c.done).length;
  const myLive = !office ? visits.find((v) => v.status === "on_site") : undefined;
  const openJob = (id: ID) => openA1("Jobs", { ...jobsNav, jobId: id });

  const doReopen = () => {
    const r = reopenJob(job.id, reason);
    if (!r.ok) return setRefusal(r.reason || "This job cannot be reopened.");
    setReopening(false);
    setReason("");
    setRefusal("");
    setTried(false);
  };
  const doRepeat = () => {
    const had = s.jobs.some((j) => j.returnOf === job.id && j.status !== "signed_off" && j.status !== "cancelled");
    const r = repeatFault(job.id);
    setRepeat({ jobId: r.jobId, again: had });
  };
  const doSign = () => {
    const r = signOff(job.id);
    setTried(!r.ok);
  };

  const facts: [ReactNode, ReactNode][] = [
    ["Customer", <>{contact?.name || "Not recorded"}{contact?.org ? `, ${contact.org}` : ""}{office && contact?.phone ? ` · ${contact.phone}` : ""}</>],
    ["Address", site?.address || "Not recorded"],
    ["Access", site?.access || "No access notes."],
    ["Trade", TRADE_LABEL[job.trade]],
  ];
  if (job.deadline !== undefined) facts.push(["Agreed date", when(s.baseDate, job.deadline, s.clock)]);
  if (money) facts.push(["Value", job.value ? `${euro(job.value)} ex VAT` : job.returnOf ? "No charge, return visit" : "Priced from time and parts at sign-off"]);
  if (office && project) facts.push(["Project", <RefLink s={s} r={{ type: "project", id: project.id }} />]);

  return (
    <div className={"a1j-detail is-" + mode}>
      {head !== "none" && (
        <header className="a1j-dhead">
          {head === "full" && (
            <h3 className="a1j-dtitle">
              <span>{job.id}</span> {job.title}
            </h3>
          )}
          <div className="a1j-dchips">
            <JobStatusChip status={job.status} />
            {office && <CommercialChip s={s} job={job} />}
            {job.blocker && <Chip tone="bad">Blocked</Chip>}
            {job.callback && <Chip tone="warn">Repeat fault reported</Chip>}
            <span className="ui-spacer" />
            {office && (signed || job.status === "left_site") && (
              <Menu
                label="More actions"
                align="end"
                trigger={(open, toggle) => (
                  <Btn size="sm" onClick={toggle} aria-expanded={open} aria-haspopup="menu">
                    More actions
                  </Btn>
                )}
                items={[
                  { label: "Reopen job", onSelect: () => { setReopening(true); setRefusal(""); } },
                  ...(signed ? [{ label: "Log repeat fault", onSelect: doRepeat }] : []),
                ]}
              />
            )}
          </div>
          <KV rows={facts} />
        </header>
      )}

      {office && reopening && (
        <form
          className="a1j-reopen"
          onSubmit={(e) => {
            e.preventDefault();
            doReopen();
          }}
        >
          <label className="a1-label">
            Reason for reopening (required)
            <textarea className="a1-area" value={reason} onChange={(e) => setReason(e.target.value)} autoFocus placeholder="What is not right with the work" />
          </label>
          {refusal && <p className="a1-err" role="alert">{refusal}</p>}
          <div className="a1j-btnrow">
            <Btn type="submit" variant="danger">Reopen job</Btn>
            <Btn variant="ghost" onClick={() => { setReopening(false); setRefusal(""); }}>Cancel</Btn>
          </div>
        </form>
      )}

      {job.status === "left_site" && (
        <Note tone="warn" title="Left site, not signed off">
          The crew has gone but the customer has not signed. This job is still open and is not counted as complete.
        </Note>
      )}
      {job.status === "reopened" && job.reopenedAt !== undefined && (
        <Note tone="warn" title={`Reopened ${when(s.baseDate, job.reopenedAt, s.clock)}`}>
          Progress rolled back: the earlier sign-off no longer stands and the last checklist item is open again.
          {office && invoice?.flag ? ` Billing is flagged on ${invoice.id}: ${invoice.flag}` : ""}
          {office && project ? ` ${project.id} now counts ${projectView(s, project).signed} of ${projectView(s, project).required} required jobs signed off.` : ""}
        </Note>
      )}
      {job.blocker && (
        <Note tone="bad" title="Blocked">
          {job.blocker.reason} Cause: {CAUSE_LABEL[job.blocker.cause].toLowerCase()}, since {when(s.baseDate, job.blocker.since, s.clock)}.
        </Note>
      )}
      {office && repeat && (
        <Note tone={repeat.again ? "neutral" : "ok"} title={repeat.again ? "Return visit already open" : "Repeat fault logged"}>
          {repeat.again
            ? `${repeat.jobId} is already open for this fault, so no second return visit was created.`
            : `Return visit ${repeat.jobId} opened and linked to this job. It is listed under scope below.`}
        </Note>
      )}

      <Sec title="Scope">
        <p className="a1j-text">{job.scope}</p>
        {job.notes && <p className="a1j-text is-note">{job.notes}</p>}
        <ul className="a1j-links">
          {job.callId && <li>Came from a phone call{office ? <>: <RefLink s={s} r={{ type: "call", id: job.callId }} /></> : "."}</li>}
          {job.quoteId && <li>Came from an accepted quote{office ? <>: <RefLink s={s} r={{ type: "quote", id: job.quoteId }} /></> : "."}</li>}
          {job.returnOf && (
            <li>
              Return visit for{" "}
              {office ? (
                <button type="button" className="a1-link" onClick={() => openJob(job.returnOf!)}>
                  {job.returnOf} {jobOf(s, job.returnOf)?.title}
                </button>
              ) : (
                `${job.returnOf}.`
              )}
            </li>
          )}
          {!job.callId && !job.quoteId && !job.returnOf && office && <li>Booked by the office.</li>}
          {office &&
            returns.map((r) => (
              <li key={r.id}>
                Return visit opened:{" "}
                <button type="button" className="a1-link" onClick={() => openJob(r.id)}>
                  {r.id} {r.title}
                </button>{" "}
                <JobStatusChip status={r.status} />
              </li>
            ))}
        </ul>
      </Sec>

      {(office || head !== "none") && (
      <Sec title={office ? "Visits" : "Your visit"} meta={office ? plural(visits.length, "visit") : undefined}>
        {visits.length ? (
          <ul className="a1j-visits">
            {visits.map((v) => (
              <li key={v.id}>
                <div className="a1j-visit-main">
                  {office ? <Who s={s} id={v.staffId} sub={VISIT_WORD[v.status]} /> : <span className="a1j-visit-state">{VISIT_WORD[v.status]}</span>}
                  <span className="a1j-visit-when">
                    <b>{visitWindow(s, v)}</b>
                    <small>{visitTimes(v)}</small>
                  </span>
                </div>
                {v.late && (
                  <p className="a1j-flag is-bad">
                    Late. {v.causeNote || (v.status === "planned" ? "Arrival window passed and nobody has checked in." : "Checked in after the arrival window.")}{" "}
                    {v.cause ? `Cause: ${CAUSE_LABEL[v.cause].toLowerCase()}.` : "The cause has not been reviewed yet."}
                  </p>
                )}
                {v.hold && <p className="a1j-flag is-warn">Provisional. {v.hold}.</p>}
                {office && (
                  <button type="button" className="a1-link a1j-small" onClick={() => openA1("Dispatch", { day: v.day, visitId: v.id })}>
                    Open in dispatch
                  </button>
                )}
                {!office && v.status === "planned" && !v.hold && v.day === today(s) && (
                  <Btn variant="primary" onClick={() => checkIn(v.id)}>
                    Check in
                  </Btn>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="a1-quiet">{office ? "No visit booked yet. This job needs a crew." : "You have no visit on this job."}</p>
        )}
      </Sec>
      )}

      <Sec title="Checklist" meta={`${done} of ${job.checklist.length} done`}>
        <ul className="a1j-checks">
          {job.checklist.map((c) =>
            locked ? (
              <li key={c.id} className="is-static">
                <span>{c.label}</span>
                <Chip tone={c.done ? "ok" : "neutral"}>{c.done ? "Done" : "Not done"}</Chip>
              </li>
            ) : (
              <li key={c.id} className={c.done ? "is-done" : ""} onClick={() => toggleCheck(job.id, c.id)}>
                <Check checked={c.done} onChange={() => toggleCheck(job.id, c.id)} label={c.label} />
                <span>{c.label}</span>
              </li>
            ),
          )}
        </ul>
      </Sec>

      {office ? (
        <>
          <PartsTime job={job} money={money} locked={locked} />
          <EvidenceBlock s={s} job={job} kinds={["before", "after"]} locked={locked} />
        </>
      ) : (
        <>
          <EvidenceBlock s={s} job={job} kinds={["before"]} locked={locked} />
          <PartsTime job={job} money={false} locked={locked} />
          <EvidenceBlock s={s} job={job} kinds={["after"]} locked={locked} />
        </>
      )}

      <Sec title="Sign-off">
        {signed && job.signoff ? (
          <Note tone="ok" title="Signed off">
            {job.signoff.by}, {when(s.baseDate, job.signoff.at, s.clock)}. {job.signoff.method}.{!office ? " The office has been told." : ""}
          </Note>
        ) : canSign ? (
          <>
            {!tried &&
              (blockers.length ? (
                <div className="a1j-need">
                  <b>Still needed before the customer can sign</b>
                  <ul className="a1j-fixes">
                    {blockers.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="a1j-text">Everything is recorded. Ready for the customer's signature.</p>
              ))}
            <Btn variant="primary" className="a1j-sign" onClick={doSign}>
              Get customer sign-off
            </Btn>
            {tried && blockers.length > 0 && (
              <div className="a1j-blocked">
                <Note tone="bad" title="Cannot close yet">
                  The job stays open. Fix {blockers.length === 1 ? "this" : "these"}, then ask the customer to sign.
                </Note>
                <ul className="a1j-fixes is-bad">
                  {blockers.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            )}
            {tried && blockers.length === 0 && <p className="a1j-text">Everything is recorded now. Press the button again for the customer's signature.</p>}
          </>
        ) : (
          <p className="a1-quiet">{job.status === "cancelled" ? "This job was cancelled." : "Sign-off opens once the crew has checked in on site."}</p>
        )}
      </Sec>

      {myLive && (
        <Sec title="Leaving before sign-off">
          <p className="a1j-text">Leaving ends your visit. The job stays open until the customer signs off, and the office will see it as left site, not signed off.</p>
          <Btn onClick={() => leaveSite(myLive.id)}>Leave site</Btn>
        </Sec>
      )}

      {money && (
        <Sec title="Costs">
          <KV
            rows={[
              ["Value", job.value ? `${euro(job.value)} ex VAT` : job.returnOf ? "No charge, return visit" : "Priced from time and parts at sign-off"],
              ["Direct cost", euro(job.directCost)],
              ["Margin", job.value ? `${euro(job.value - job.directCost)} (${pct((job.value - job.directCost) / job.value)})` : "n/a"],
              ["Hours", `${job.actualHours} worked against ${job.estimateHours} estimated`],
            ]}
          />
        </Sec>
      )}

      {office && (
        <Sec title="Invoice draft" meta={bill.label}>
          {invoice ? (
            <>
              <KV
                rows={[
                  ["Invoice", invoice.id],
                  ...(money ? ([["Amount", `${euro(invoice.amount)} ex VAT`]] as [ReactNode, ReactNode][]) : []),
                  ["Status", bill.label],
                  ["Drafted", when(s.baseDate, invoice.createdAt, s.clock)],
                  ...(invoice.issuedAt !== undefined ? ([["Issued", `${when(s.baseDate, invoice.issuedAt, s.clock)} (simulated)`]] as [ReactNode, ReactNode][]) : []),
                ]}
              />
              {invoice.hold && <p className="a1j-flag is-warn">On hold. {invoice.hold}</p>}
              {invoice.flag && <p className="a1j-flag is-bad">Flagged. {invoice.flag}</p>}
            </>
          ) : (
            <p className="a1-quiet">
              {job.returnOf ? "Return visit under workmanship cover: no invoice is raised." : "No invoice yet. A draft is released to billing when the customer signs off."}
            </p>
          )}
        </Sec>
      )}

      {office && (
        <Sec title="Customer messages" meta="Simulated, nothing is sent">
          {notes.length ? (
            <div className="a1-stack">
              {notes.map((n) => (
                <Sms key={n.id} note={n} s={s} />
              ))}
            </div>
          ) : (
            <p className="a1-quiet">No customer message on this job.</p>
          )}
        </Sec>
      )}

      {office && (
        <Sec title="Timeline">
          <Trail s={s} events={jobTimeline(s, job)} />
        </Sec>
      )}
    </div>
  );
}
