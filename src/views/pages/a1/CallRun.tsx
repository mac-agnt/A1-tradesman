import { useEffect, type CSSProperties } from "react";
import { Btn, Chip } from "../../../components/ui";
import { finishScenario, SCENARIOS, setRole, stepScenario } from "../../../a1/actions";
import { openA1 } from "../../../a1/nav";
import { callStats, currentVisit, first, jobOf, manualTouches, staffName, staffOf } from "../../../a1/selectors";
import type { Call, Event, State } from "../../../a1/types";
import { Note, RefLink, Sms, Trail } from "./shared";

/* The scripted call player. It keeps nothing of its own: every render reads the call from the
   store (how far the script has got, what has been said, what has been booked), so leaving the
   page or refreshing mid-call picks up exactly where the record is. */

/** Time between lines while a call plays. */
export const STEP_MS = 1600;

type Item = { label: string; state: "done" | "todo" | "skip" };

/** What the receptionist has done so far, read from the call record and its events, never from the timer. */
function checklist(s: State, call: Call, evs: Event[]): Item[] {
  const sim = call.sim;
  if (!sim) return [];
  const said = (re: RegExp) => evs.some((e) => re.test(e.text));
  const field = (k: string) => call.extracted.some((e) => e[0] === k);
  const it = (label: string, done: boolean, skip = false): Item => ({ label, state: done ? "done" : skip ? "skip" : "todo" });
  const dup = !!sim.ctx.dup;
  const made = s.jobs.filter((j) => j.callId === call.id).length;
  const answered = it("Answered the call", said(/^Call answered/));
  const asked = call.transcript.some((t) => t.who === "reception");
  switch (sim.id) {
    case "tap":
      return [
        it("Matched the customer", !!call.contactId && call.verified),
        it("Confirmed the address and access", field("Access")),
        it("Checked for duplicates", said(/^Duplicate check|No open request/)),
        it("Identified the trade", field("Trade"), dup),
        it("Offered a free window", said(/^Earliest eligible crew/), dup),
        it("Captured acceptance", evs.some((e) => e.actor === "customer"), dup),
        it("Booked", made > 0 && said(/created and booked/), dup),
      ];
    case "eta":
      return [
        answered,
        it("Asked for the address on the booking", asked),
        it("Verified the caller", call.verified),
        it(call.jobIds.length ? "Read the existing booking" : "Looked for an open booking", call.verified && (call.jobIds.length > 0 || said(/No open booking/))),
        it("Created nothing new", sim.done && made === 0 && !call.leadId),
      ];
    case "urgent":
      return [
        answered,
        it("Captured the caller's details", call.extracted.length > 0),
        it("Recognised a possible hazard", call.urgency === "urgent"),
        it("Passed to a named person", call.escalated && !!call.ownerId),
        it("Started the fallback timer", said(/fallback timer started/)),
      ];
    default:
      return [
        answered,
        it("Asked the caller to confirm who they are", asked),
        it("Could not confirm identity, shared nothing", call.escalated && !call.verified),
        it("Passed to the duty coordinator", call.escalated && !!call.ownerId),
      ];
  }
}

const SPEAKER = { caller: "Caller", reception: "Receptionist", duty: "Staff member" } as const;

/** The call as a conversation. Each turn's note is what the receptionist worked out at that point. */
export function Talk({ call }: { call: Call }) {
  if (!call.transcript.length) return <p className="a1-quiet">{call.answered ? "Nothing has been said yet." : "Nobody spoke: the call was not answered."}</p>;
  return (
    <ol className="a1c-talk" aria-live="polite">
      {call.transcript.map((t, i) => (
        <li key={i} className={"is-" + t.who}>
          <span className="a1c-talk-who">{SPEAKER[t.who]}</span>
          <p>{t.text}</p>
          {t.note && <small>{t.note}</small>}
        </li>
      ))}
    </ol>
  );
}

const Tick = ({ state }: { state: Item["state"] }) => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={state === "done" ? "m5 12.5 4.5 4.5L19 7.5" : state === "skip" ? "M6 12h12" : "M12 12h.01"} />
  </svg>
);

/** The outcome of a scripted call once the script has run out. */
function Result({ s, call, evs }: { s: State; call: Call; evs: Event[] }) {
  const sim = call.sim!;
  if (sim.waiting) {
    if (call.status !== "pending") return null;
    return (
      <Note tone="warn" title="The receptionist stopped here and handed it to a person">
        {staffName(s, call.ownerId)} owns this call now. Nothing was booked and no advice was given. Take it over or resolve it from the top of this call.
      </Note>
    );
  }
  if (call.status !== "resolved") return null;
  const stats = callStats(s);
  const touches = manualTouches(s, "call", call.id);
  const made = s.jobs.filter((j) => j.callId === call.id).length;
  const job = jobOf(s, call.jobIds[0]);
  const visit = job && currentVisit(s, job);
  const engineer = staffOf(s, visit?.staffId);
  const dupId = typeof sim.ctx.dup === "string" ? sim.ctx.dup : undefined;
  const booked = sim.id === "tap" && !dupId && !!job;

  return (
    <section className="a1c-result" aria-live="polite">
      <p className="a1c-result-k">Today's calls, with this one counted</p>
      <p className="a1c-line">{stats.line}</p>

      {dupId && (
        <Note tone="accent" title="Already booked, so nothing new was created">
          {first(call.callerName)} already had a booking for this: <RefLink s={s} r={{ type: "job", id: dupId }} />. The receptionist confirmed it and made no second job, lead or visit. New jobs from this call: {made}.
        </Note>
      )}
      {sim.id === "eta" && (
        <Note tone="accent" title={job ? "Read from the existing booking" : "No open booking found"}>
          {job ? (
            <>
              The arrival time was read from <RefLink s={s} r={{ type: "job", id: job.id }} />. No enquiry and no visit were created. Jobs linked to this call: {call.jobIds.length}. New jobs from this call: {made}.
            </>
          ) : (
            <>There is no open booking for the address, so nothing was read out and nothing was created. New jobs from this call: {made}.</>
          )}
        </Note>
      )}
      {booked && job && (
        <p className="a1c-result-sum">
          <RefLink s={s} r={{ type: "job", id: job.id }} /> is booked{engineer ? ` with ${engineer.name}` : ""}. Nobody in the office touched it.
        </p>
      )}

      <div className="a1c-result-proof">
        <Chip tone={touches === 0 ? "ok" : "warn"}>{touches} manual {touches === 1 ? "touch" : "touches"}</Chip>
        <span className="a1-quiet">{touches === 0 ? "Every step below was automatic." : "Steps done by hand are marked below."}</span>
      </div>
      <Trail s={s} events={evs} />

      {call.notificationId && (
        <div className="a1c-result-sms">
          <h4>Confirmation text</h4>
          <Sms s={s} note={s.notifications.find((n) => n.id === call.notificationId)} />
        </div>
      )}

      {booked && job && (
        <div className="a1-rowx">
          <Btn variant="primary" onClick={() => openA1("Jobs", { tab: "all", jobId: job.id })}>Open job</Btn>
          {engineer && (
            <Btn
              onClick={() => {
                setRole("engineer", engineer.id);
                openA1("Crew");
              }}
            >
              View as {first(engineer.name)}
            </Btn>
          )}
        </div>
      )}
    </section>
  );
}

export function CallRun({ s, call, evs, playing, onPlay }: { s: State; call: Call; evs: Event[]; playing: boolean; onPlay: () => void }) {
  const sim = call.sim;
  const step = sim?.step;
  const done = sim?.done;

  // One timer per line: each new step re-arms it, and it stops the moment the script is done.
  useEffect(() => {
    if (!playing || step === undefined || done) return;
    const t = window.setTimeout(() => stepScenario(call.id), STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, call.id, step, done]);

  if (!sim) return null;
  const items = checklist(s, call, evs);
  const label = sim.id === "tap" ? "Incoming call" : SCENARIOS.find((x) => x.id === sim.id)?.label || "Scripted call";
  const word = (i: Item) => (i.state === "done" ? "Done" : i.state === "skip" ? "Not needed" : sim.done ? "Not done" : "Waiting");

  return (
    <section className="a1c-run" aria-label="Scripted call">
      {!sim.done && (
        <div className="a1c-player">
          <div className="a1c-player-text">
            <Chip tone={playing ? "info" : "warn"} dot>{playing ? "Call in progress" : "Call paused"}</Chip>
            <span>
              {label}, simulated. {call.transcript.length} {call.transcript.length === 1 ? "line" : "lines"} so far.
              {!playing && " It was left part way through and has not been restarted."}
            </span>
          </div>
          <div className="a1-rowx">
            {!playing && <Btn variant="primary" size="sm" onClick={onPlay}>Continue</Btn>}
            <Btn size="sm" onClick={() => finishScenario(call.id)}>Skip to the end</Btn>
          </div>
        </div>
      )}

      <div className={sim.done ? "a1c-live is-done" : "a1c-live"}>
        {!sim.done && (
          <div className="a1c-live-talk">
            <h4>Transcript, as it happens</h4>
            <Talk call={call} />
          </div>
        )}
        <div className="a1c-checks">
          <h4>{sim.done ? "What the receptionist did" : "What the receptionist is doing"}</h4>
          <ol style={{ "--rows": Math.ceil(items.length / 2) } as CSSProperties}>
            {items.map((i) => (
              <li key={i.label} className={"is-" + i.state}>
                <span className="a1c-check-box"><Tick state={i.state} /></span>
                <span className="a1c-check-label">{i.label}</span>
                <span className="a1c-check-word">{word(i)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {sim.done && <Result s={s} call={call} evs={evs} />}
    </section>
  );
}
