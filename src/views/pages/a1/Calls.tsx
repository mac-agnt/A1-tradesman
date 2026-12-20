import { useEffect, useRef, useState } from "react";
import { Btn, Card, Chip, Empty, Menu, PageHead, SearchField } from "../../../components/ui";
import {
  FALLBACK_SECONDS, fallbackCall, resolveCall, SCENARIOS, startScenario, stepScenario, takeOver, type ResolveEffect, type ScenarioId,
} from "../../../a1/actions";
import { hhmm, minOf, when } from "../../../a1/format";
import { useNav } from "../../../a1/nav";
import {
  BUCKET_LABEL, bucketOf, callOf, callStats, callsToday, contactJobs, contactOf, first, INTENT_LABEL, isOpen, jobOf, manualTouches, persona, refEvents, siteOf,
  staffName, URGENCY_LABEL, type CallBucket,
} from "../../../a1/selectors";
import { getState, useA1 } from "../../../a1/store";
import type { Call, CallIntent, ID, State, Urgency } from "../../../a1/types";
import { CallRun, Talk } from "./CallRun";
import { JobStatusChip, KV, Note, RefLink, Sms, Trail, UrgencyChip, Who } from "./shared";
import "../../../styles/a1-calls.css";

/* Calls: who had to pick up the phone today, and why. The queue on the left, one call on the
   right. Every count is worked out from the store on render and filters the queue. */

const BUCKETS: CallBucket[] = ["auto", "duty", "eugene", "live", "missed"];
type Cut = "answered" | "resolved" | "pending" | "escalated";
const CUTS: Cut[] = ["answered", "resolved", "pending", "escalated"];
const CUT_LABEL: Record<Cut, string> = { answered: "answered", resolved: "resolved", pending: "pending", escalated: "escalated to a person" };
const inCut = (c: Call, cut: Cut) =>
  cut === "answered" ? c.answered : cut === "resolved" ? c.answered && c.status === "resolved" : cut === "pending" ? c.answered && c.status === "pending" : c.escalated;

const str = (v: unknown) => (typeof v === "string" ? v : "");
const pick = <T extends string>(v: unknown, list: readonly T[]): T | "" => (list.includes(v as T) ? (v as T) : "");
const duration = (sec: number) => (sec < 60 ? `${sec} s` : `${Math.floor(sec / 60)} min ${sec % 60} s`);

/* ── the handoff countdown: the one live timer on the page ─────────────── */

/** When each waiting handoff runs out, in real milliseconds. Kept outside React so it survives re-renders and leaving the page. */
const deadlines = new Map<ID, number>();
function deadlineFor(id: ID): number {
  let d = deadlines.get(id);
  if (d === undefined) {
    d = Date.now() + FALLBACK_SECONDS * 1000;
    deadlines.set(id, d);
  }
  return d;
}
/** Watches every waiting handoff, whichever call is open. Reads the store fresh on each tick, so a call
    someone took over or resolved is dropped and nothing fires twice. */
function useFallbackWatch(active: boolean) {
  useEffect(() => {
    if (!active) {
      deadlines.clear();
      return;
    }
    const tick = () => {
      const waiting = getState().calls.filter((c) => c.status === "pending" && c.fallbackAt !== undefined);
      const ids = new Set(waiting.map((c) => c.id));
      [...deadlines.keys()].forEach((id) => {
        if (!ids.has(id)) deadlines.delete(id);
      });
      for (const c of waiting) {
        if (Date.now() >= deadlineFor(c.id)) {
          deadlines.delete(c.id);
          fallbackCall(c.id);
        }
      }
    };
    tick();
    const t = window.setInterval(tick, 250);
    return () => window.clearInterval(t);
  }, [active]);
}

function Countdown({ s, call }: { s: State; call: Call }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(t);
  }, []);
  const left = Math.max(0, deadlineFor(call.id) - now);
  const secs = Math.ceil(left / 1000);
  return (
    <div className="a1c-count" role="timer" aria-label={`${secs} seconds left to pick up`}>
      <div className="a1c-count-n">
        <b>{secs}</b>
        <span>{secs === 1 ? "second" : "seconds"}</span>
      </div>
      <div className="a1c-count-text">
        <b>{staffName(s, call.ownerId)} has 60 seconds to pick up. Shortened to {FALLBACK_SECONDS} seconds for the demo.</b>
        <p>If nobody picks up in time, the call passes to the next person on the duty team with the same summary.</p>
        <i className="a1c-count-bar" aria-hidden="true">
          <b style={{ transform: `scaleX(${left / (FALLBACK_SECONDS * 1000)})` }} />
        </i>
      </div>
    </div>
  );
}

/* ── words for how a call was handled ──────────────────────────────────── */

function handledWords(s: State, c: Call): string {
  const b = bucketOf(c);
  if (b === "missed") return "Not answered, not counted as handled";
  if (b === "live") return "In progress with the receptionist";
  if (b === "auto") return "Handled automatically";
  const owner = staffName(s, c.resolvedBy || c.ownerId);
  if (c.status === "pending") return c.fallbackAt !== undefined ? `Ringing ${owner}` : `With ${owner}, not resolved yet`;
  return b === "eugene" ? "Reached Eugene" : `Duty team: ${owner}`;
}
function statusWords(s: State, c: Call): string {
  if (!c.answered) return "Not answered";
  if (c.status === "resolved") return c.resolvedBy ? `Answered and resolved by ${staffName(s, c.resolvedBy)}` : "Answered and resolved automatically";
  if (!c.ownerId) return "Answered, in progress with the receptionist";
  return c.fallbackAt !== undefined ? `Answered, pending: ringing ${staffName(s, c.ownerId)}` : `Answered, pending with ${staffName(s, c.ownerId)}`;
}

/* ── resolving a call a person owns ────────────────────────────────────── */

type Outcome = { label: string; effect: ResolveEffect };
function outcomesFor(c: Call): Outcome[] {
  if (c.intent === "new_work") {
    const list: Outcome[] = [
      { label: "Routine visit booked", effect: "routine_visit" },
      { label: "Referred elsewhere", effect: "none" },
      { label: "No visit needed", effect: "none" },
    ];
    return c.urgency === "urgent" ? [{ label: "Urgent visit sent", effect: "urgent_visit" }, ...list] : list;
  }
  if (!c.verified) return [{ label: "Customer confirmed, details shared", effect: "none" }, { label: "Customer did not confirm, nothing shared", effect: "none" }];
  return [{ label: "Answered on the call", effect: "none" }, { label: "Call back arranged", effect: "none" }];
}
const EFFECT_HELP: Record<ResolveEffect, string> = {
  urgent_visit: "Creates a job and gives it to the first plumbing crew free today. If no crew is free, a timed duty task is raised instead.",
  routine_visit: "Creates a job and books the earliest routine window from tomorrow. If no crew is free, a timed duty task is raised instead.",
  none: "Closes the call. No job or visit is created.",
};
export type Resolved = { jobId?: ID; taskId?: ID };

function ResolveForm({ call, onDone, onCancel }: { call: Call; onDone: (r: Resolved) => void; onCancel: () => void }) {
  const options = outcomesFor(call);
  const [outcome, setOutcome] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const chosen = options.find((o) => o.label === outcome);
  return (
    <form
      className="a1-form a1c-resolve"
      onSubmit={(e) => {
        e.preventDefault();
        const r = resolveCall(call.id, outcome, note, chosen?.effect ?? "none");
        if (!r.ok) return setErr(r.reason || "The call could not be resolved.");
        onDone({ jobId: r.jobId, taskId: r.taskId });
      }}
    >
      <label className="a1-label">
        Outcome (required)
        <select
          className="a1-select"
          value={outcome}
          aria-invalid={!!err}
          onChange={(e) => {
            setOutcome(e.target.value);
            setErr("");
          }}
        >
          <option value="">Choose an outcome</option>
          {options.map((o) => <option key={o.label} value={o.label}>{o.label}</option>)}
        </select>
      </label>
      {chosen && <p className="a1-quiet">{EFFECT_HELP[chosen.effect]}</p>}
      <label className="a1-label">
        Note (optional)
        <textarea className="a1-area" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything the next person should know" />
      </label>
      {err && <p className="a1-err" role="alert">{err}</p>}
      <div className="a1-rowx">
        <Btn type="submit" variant="primary" size="sm">Resolve call</Btn>
        <Btn size="sm" variant="ghost" onClick={onCancel}>Cancel</Btn>
      </div>
    </form>
  );
}

/* ── one call ──────────────────────────────────────────────────────────── */

function CallDetail({ s, call, playing, onPlay, result, onResult, onBack }: {
  s: State;
  call: Call;
  playing: boolean;
  onPlay: () => void;
  result?: Resolved;
  onResult: (r: Resolved) => void;
  onBack: () => void;
}) {
  const [resolving, setResolving] = useState(false);
  const me = persona(s);
  const evs = refEvents(s, "call", call.id);
  const touches = manualTouches(s, "call", call.id);
  const bucket = bucketOf(call);
  const owned = call.status === "pending" && !!call.ownerId;
  const canAct = owned && s.role !== "engineer";
  const canTake = canAct && (call.fallbackAt !== undefined || call.ownerId !== me.id);
  const simResult = !!call.sim?.done && !call.sim.waiting && call.status === "resolved";
  const contact = call.verified ? contactOf(s, call.contactId) : undefined;
  const site = call.verified ? siteOf(s, call.siteId) : undefined;
  const theirJobs = call.verified ? contactJobs(s, call.contactId) : [];
  // An unverified caller's call shows only work made from this call by the person who resolved it.
  const linked = call.jobIds.map((id) => jobOf(s, id)).filter((j): j is NonNullable<typeof j> => !!j && (call.verified || j.callId === call.id));
  // The message this call sent, or failing that the latest one on work created from this call.
  const made = s.jobs.filter((j) => j.callId === call.id).map((j) => j.id);
  const note = s.notifications.find((n) => n.id === call.notificationId) || s.notifications.filter((n) => n.jobId && made.includes(n.jobId)).sort((a, b) => b.at - a.at)[0];

  return (
    <div className="a1c-pane">
      <Btn
        className="a1c-back"
        onClick={onBack}
        icon={
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 6-6 6 6 6" />
          </svg>
        }
      >
        Back to calls
      </Btn>

      {/* 1. header */}
      <Card className="a1c-head">
        <div className="a1c-head-top">
          <div className="a1c-head-name">
            <h2>{call.callerName}</h2>
            <div className="a1-rowx">
              <Chip>{INTENT_LABEL[call.intent]}</Chip>
              {call.urgency !== "routine" && <UrgencyChip urgency={call.urgency} />}
              <Chip tone={bucket === "auto" ? "ok" : bucket === "missed" ? "bad" : bucket === "live" ? "info" : "warn"}>{BUCKET_LABEL[bucket]}</Chip>
              {call.simulated && <Chip>Simulated call</Chip>}
            </div>
          </div>
          {canAct && !resolving && (
            <div className="a1c-head-actions">
              {canTake && <Btn variant="primary" size="sm" onClick={() => takeOver(call.id)}>Take over</Btn>}
              <Btn variant={canTake ? "secondary" : "primary"} size="sm" onClick={() => setResolving(true)}>Resolve</Btn>
            </div>
          )}
        </div>
        <p className="a1c-summary">{call.summary}</p>
        {canAct && canTake && s.role === "eugene" && !resolving && (
          <p className="a1-quiet">Taking it yourself counts this call as reaching Eugene. Leave it with the duty team and it stays in their count.</p>
        )}
        <KV
          rows={[
            ["Time", when(s.baseDate, call.at, s.clock)],
            ["Duration", call.durationSec ? duration(call.durationSec) : call.status === "pending" ? "Still open" : "Not recorded"],
            ["Handled by", call.ownerId ? <Who s={s} id={call.ownerId} size={22} /> : call.answered ? "Receptionist, automatic" : "Nobody"],
            ["Status", statusWords(s, call)],
            ["Escalated", call.escalated ? "Yes, passed to a person" : "No, no person was needed"],
            ["Identity", call.verified ? "Verified against the customer record" : "Not verified"],
            ["Outcome", call.outcome],
          ]}
        />
        {call.resolution && <Note tone="ok" title="How it was resolved">{call.resolution}</Note>}
        {result && (result.jobId || result.taskId) && (
          <Note tone="accent" title="What resolving it did">
            {result.jobId && <>Job created: <RefLink s={s} r={{ type: "job", id: result.jobId }} />. </>}
            {result.taskId && <>No crew is free, so a timed duty task was raised: <RefLink s={s} r={{ type: "task", id: result.taskId }} /></>}
          </Note>
        )}
        {canAct && resolving && (
          <>
            {s.role === "eugene" && call.fallbackAt !== undefined && <p className="a1-quiet">Resolving it yourself before anyone picks up counts this call as reaching Eugene.</p>}
            <ResolveForm
              call={call}
              onCancel={() => setResolving(false)}
              onDone={(r) => {
                setResolving(false);
                onResult(r);
              }}
            />
          </>
        )}
        {owned && s.role === "engineer" && <p className="a1-quiet">This call is with the duty team. Engineers cannot take over or resolve calls.</p>}
      </Card>

      {/* 2. fallback countdown */}
      {call.fallbackAt !== undefined && call.status === "pending" && <Countdown s={s} call={call} />}

      {/* the scripted call player */}
      {call.sim && (
        <Card title="Scripted call" meta="A simulated call, played from the script. Nothing is dialled and nothing is sent.">
          <CallRun s={s} call={call} evs={evs} playing={playing} onPlay={onPlay} />
        </Card>
      )}

      {/* 3. routing reason */}
      <Card title={!call.routingReason ? "How it is being routed" : call.escalated ? "Why it needed a person" : "Why it did not need a person"}>
        <p className="a1c-reason">{call.routingReason || "Not decided yet: the call is still in progress."}</p>
      </Card>

      {/* 4. transcript: while a scripted call is still playing it builds inside the player above */}
      {!(call.sim && !call.sim.done) && (
        <Card title="Transcript" meta={`${call.transcript.length} ${call.transcript.length === 1 ? "turn" : "turns"}`}>
          <Talk call={call} />
        </Card>
      )}

      <div className="a1c-pair">
        {/* 5. extracted fields */}
        <Card title="Details taken on the call">
          {call.extracted.length ? <KV rows={call.extracted} /> : <p className="a1-quiet">Nothing captured yet.</p>}
        </Card>

        {/* 6. linked customer */}
        <Card title="Customer">
          {!call.verified ? (
            <Note tone="warn" title="Identity was not confirmed">No customer, site or job details are shown for this call.</Note>
          ) : contact ? (
            <div className="a1-stack">
              <KV
                rows={[
                  ["Contact", contact.org ? `${contact.name}, ${contact.org}` : contact.name],
                  ["Type", contact.kind === "commercial" ? "Commercial" : "Residential"],
                  ["Phone", contact.phone],
                  ...(site ? ([["Site", site.address], ["Access", site.access]] as [string, string][]) : []),
                ]}
              />
              <div>
                <h4 className="a1c-sub">Their jobs ({theirJobs.length})</h4>
                {theirJobs.length ? (
                  <ul className="a1c-jobs">
                    {theirJobs.map((j) => (
                      <li key={j.id}>
                        <RefLink s={s} r={{ type: "job", id: j.id }} />
                        <JobStatusChip status={j.status} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="a1-quiet">No jobs on file for this customer.</p>
                )}
              </div>
            </div>
          ) : (
            <p className="a1-quiet">No customer record is linked to this call.</p>
          )}
        </Card>
      </div>

      {!simResult && (
        <>
          {/* 7. downstream events */}
          <Card
            title="What happened because of this call"
            meta={touches > 0 ? "Steps a person did by hand are marked." : call.status === "pending" ? "Nothing done by hand yet. A person still owes the caller an answer." : "Nothing on this call was done by hand."}
            actions={<Chip tone={touches === 0 ? "ok" : "warn"}>{touches} manual {touches === 1 ? "touch" : "touches"}</Chip>}
          >
            <Trail s={s} events={evs} />
          </Card>
        </>
      )}

      <div className="a1c-pair">
        {/* 8. customer message */}
        {!simResult && (
          <Card title="Customer message">
            {note ? <Sms s={s} note={note} /> : <p className="a1-quiet">No customer message is linked to this call.</p>}
          </Card>
        )}

        {/* 9. linked jobs */}
        <Card title="Linked jobs" meta={call.verified ? undefined : "Only work created from this call is listed."}>
          {linked.length ? (
            <ul className="a1c-jobs">
              {linked.map((j) => (
                <li key={j.id}>
                  <RefLink s={s} r={{ type: "job", id: j.id }} />
                  <JobStatusChip status={j.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="a1-quiet">No jobs are linked to this call.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ── the page ──────────────────────────────────────────────────────────── */

export function Calls() {
  const s = useA1();
  const [nav, setNav] = useNav("Calls");
  const [playing, setPlaying] = useState<ID | null>(null);
  const [results, setResults] = useState<Record<ID, Resolved>>({});
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  // Newest first. Calls logged in the same minute keep the later one on top.
  const order = new Map(s.calls.map((c, i) => [c.id, i]));
  const calls = callsToday(s).sort((a, b) => b.at - a.at || (order.get(b.id) ?? 0) - (order.get(a.id) ?? 0));
  const stats = callStats(s);
  const bucket = pick(nav.bucket, BUCKETS);
  const cut = pick(nav.status, CUTS);
  const intent = pick(nav.intent, Object.keys(INTENT_LABEL) as CallIntent[]);
  const urgency = pick(nav.urgency, Object.keys(URGENCY_LABEL) as Urgency[]);
  const q = str(nav.q);
  const needle = q.trim().toLowerCase();
  const shown = calls.filter(
    (c) =>
      (!bucket || bucketOf(c) === bucket) &&
      (!cut || inCut(c, cut)) &&
      (!intent || c.intent === intent) &&
      (!urgency || c.urgency === urgency) &&
      // An unverified caller's call is not findable by the job it asked about.
      (!needle || [c.callerName, c.summary, ...c.jobIds.filter((id) => c.verified || jobOf(s, id)?.callId === c.id)].some((t) => t.toLowerCase().includes(needle))),
  );
  const filtered = !!(bucket || cut || intent || urgency || needle);
  const clear = () => setNav({ bucket: undefined, status: undefined, intent: undefined, urgency: undefined, q: undefined });

  const explicit = callOf(s, str(nav.callId));
  const selected = explicit || shown[0];
  const waitingOnPerson = calls.filter((c) => c.answered && c.status === "pending" && bucketOf(c) !== "live").length;

  useFallbackWatch(s.calls.some((c) => c.status === "pending" && c.fallbackAt !== undefined));

  const run = (id: ScenarioId) => {
    const callId = startScenario(id);
    deadlines.delete(callId);
    stepScenario(callId); // the first line is said at once
    setPlaying(callId);
    setNav({ callId, run: undefined, bucket: undefined, status: undefined, intent: undefined, urgency: undefined, q: undefined });
  };

  // Another page can open this one with a scripted call to start: do it once, then drop the request.
  const asked = pick(nav.run, SCENARIOS.map((x) => x.id));
  const started = useRef(false);
  useEffect(() => {
    if (!asked) {
      started.current = false;
      return;
    }
    if (started.current) return;
    started.current = true;
    run(asked);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asked]);

  // Keep the open call in view: inside the queue on a wide layout, at the top of the page on a narrow one.
  const selId = selected?.id;
  const openId = explicit?.id;
  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (box && row && box.scrollHeight > box.clientHeight) {
      const b = box.getBoundingClientRect();
      const r = row.getBoundingClientRect();
      if (r.top < b.top) box.scrollTop += r.top - b.top;
      else if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom;
    }
  }, [selId, shown.length]);
  useEffect(() => {
    const queue = root.current?.querySelector<HTMLElement>(".a1c-queue");
    if (openId && queue && getComputedStyle(queue).display === "none") root.current?.scrollIntoView({ block: "start" });
  }, [openId]);

  const tapCall = callOf(s, s.ran.tap);
  const openBooking = !!tapCall?.jobIds.some((id) => {
    const j = jobOf(s, id);
    return !!j && isOpen(j);
  });
  const others = SCENARIOS.filter((x) => x.id !== "tap").map((x) => ({
    label: `${x.label}\n${x.blurb}${x.id === "eta" && !openBooking ? " There is no booking from an incoming call yet, so the receptionist will say none was found." : ""}`,
    onSelect: () => run(x.id),
  }));

  const meta = [stats.line, waitingOnPerson > 0 && `${waitingOnPerson} waiting on a person`, stats.live > 0 && `${stats.live} in progress`, stats.missed > 0 && `${stats.missed} not answered`]
    .filter(Boolean)
    .join(" · ");

  return (
    <div ref={root} className={"ui-page a1c" + (explicit ? " has-sel" : "")}>
      <PageHead
        title="Calls"
        sub={meta}
        actions={
          <>
            <div className="a1c-scn">
              <Menu
                label="Other scripted calls"
                align="end"
                items={others}
                trigger={(open, toggle) => (
                  <Btn onClick={toggle} aria-haspopup="menu" aria-expanded={open}>
                    Other calls
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </Btn>
                )}
              />
            </div>
            <Btn variant="primary" onClick={() => run("tap")}>Run incoming call</Btn>
          </>
        }
      >
        <SearchField value={q} onChange={(v) => setNav({ q: v || undefined })} placeholder="Search caller, summary or job number" />
        <label className="a1c-filter">
          <span>Intent</span>
          <select className="a1-select" value={intent} onChange={(e) => setNav({ intent: e.target.value || undefined })}>
            <option value="">All intents</option>
            {(Object.keys(INTENT_LABEL) as CallIntent[]).map((k) => <option key={k} value={k}>{INTENT_LABEL[k]}</option>)}
          </select>
        </label>
        <label className="a1c-filter">
          <span>Urgency</span>
          <select className="a1-select" value={urgency} onChange={(e) => setNav({ urgency: e.target.value || undefined })}>
            <option value="">Any urgency</option>
            {(Object.keys(URGENCY_LABEL) as Urgency[]).map((k) => <option key={k} value={k}>{URGENCY_LABEL[k]}</option>)}
          </select>
        </label>
        {(bucket || cut) && <Chip tone="accent">{bucket ? BUCKET_LABEL[bucket] : `Calls ${CUT_LABEL[cut as Cut]}`}</Chip>}
        {filtered && <Btn variant="ghost" size="sm" onClick={clear}>Clear filters</Btn>}
      </PageHead>

      {/* reconciliation: five buckets, each call in exactly one, adding up to the total */}
      <section className="a1c-strip" aria-label="How today's calls were handled">
        <div className="a1c-sum">
          <button type="button" className="a1c-b is-total" aria-pressed={!bucket && !cut} onClick={() => setNav({ bucket: undefined, status: undefined })}>
            <b>{stats.total}</b>
            <span>All calls today</span>
          </button>
          {BUCKETS.map((b, i) => (
            <span key={b} className="a1c-sum-part">
              <i aria-hidden="true">{i === 0 ? "=" : "+"}</i>
              <button type="button" className={"a1c-b is-" + b} aria-pressed={bucket === b} onClick={() => setNav({ bucket: bucket === b ? undefined : b, status: undefined })}>
                <b>{stats[b]}</b>
                <span>{BUCKET_LABEL[b]}</span>
              </button>
            </span>
          ))}
        </div>
        <p className="a1c-eq">
          {stats.total} calls = {BUCKETS.map((b) => `${stats[b]} ${BUCKET_LABEL[b].toLowerCase().replace("eugene", "Eugene")}`).join(" + ")}. A call nobody answered is never counted as handled.
        </p>
        <p className="a1c-cuts">
          <span>The same calls counted another way:</span>
          {CUTS.map((k) => (
            <button key={k} type="button" className="a1c-cut" aria-pressed={cut === k} onClick={() => setNav({ status: cut === k ? undefined : k, bucket: undefined })}>
              <b>{stats[k]}</b> {CUT_LABEL[k]}
            </button>
          ))}
        </p>
      </section>

      <div className="a1c-split">
        <Card
          pad={false}
          className="a1c-queue"
          title="Today's calls"
          meta={filtered ? `${shown.length} of ${calls.length} match the filters, newest first` : `${calls.length} calls, newest first. Automatic ones are listed too.`}
        >
          {shown.length ? (
            <ul ref={list} className="a1c-list">
              {shown.map((c) => {
                const b = bucketOf(c);
                return (
                  <li key={c.id}>
                    <button type="button" className="a1c-row" aria-pressed={c.id === selected?.id} onClick={() => setNav({ callId: c.id })}>
                      <span className="a1c-row-top">
                        <time>{hhmm(minOf(c.at))}</time>
                        <b>{c.callerName}</b>
                        {c.answered && c.status === "pending" && <Chip tone={b === "live" ? "info" : "warn"}>{b === "live" ? "In progress" : "Pending"}</Chip>}
                        {!c.answered && <Chip tone="bad">Not answered</Chip>}
                      </span>
                      <span className="a1c-row-sum">{c.summary}</span>
                      <span className="a1c-row-meta">
                        <Chip>{INTENT_LABEL[c.intent]}</Chip>
                        {c.urgency !== "routine" && <UrgencyChip urgency={c.urgency} />}
                        <span className={"a1c-how is-" + b}>{handledWords(s, c)}</span>
                        <span className={c.verified ? "a1c-ver" : "a1c-ver is-not"}>{c.verified ? "Verified" : "Not verified"}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty title="No calls match these filters" sub={`All ${calls.length} of today's calls are still on record.`} action={<Btn size="sm" onClick={clear}>Clear filters</Btn>} />
          )}
        </Card>

        <div className="a1c-detail">
          {selected ? (
            <CallDetail
              key={selected.id}
              s={s}
              call={selected}
              playing={playing === selected.id}
              onPlay={() => {
                setPlaying(selected.id);
                stepScenario(selected.id);
              }}
              result={results[selected.id]}
              onResult={(r) => setResults((all) => ({ ...all, [selected.id]: r }))}
              onBack={() => setNav({ callId: undefined })}
            />
          ) : (
            <Card>
              <Empty title="No call to show" sub="Clear the filters to see today's calls." action={<Btn size="sm" onClick={clear}>Clear filters</Btn>} />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
