import type { ReactNode } from "react";
import { Avatar, Chip, type Tone } from "../../../components/ui";
import { hhmm, minOf, when } from "../../../a1/format";
import { openA1 } from "../../../a1/nav";
import { commercial, JOB_STATUS_LABEL, refLabel, staffName, staffOf, URGENCY_LABEL, type CommercialKey } from "../../../a1/selectors";
import type { Event, Evidence, ID, Job, JobStatus, Notification, Ref, State, Urgency } from "../../../a1/types";
import "../../../styles/a1.css";

/* Small pieces every A1 page shares, so a job, a call or a person looks the same everywhere. */

export const JOB_TONE: Record<JobStatus, Tone> = { unscheduled: "warn", scheduled: "neutral", in_progress: "info", left_site: "warn", signed_off: "ok", reopened: "bad", cancelled: "neutral" };
export const COMMERCIAL_TONE: Record<CommercialKey, Tone> = { none: "neutral", not_ready: "neutral", draft: "info", held: "warn", review: "warn", invoiced: "ok", paid: "ok" };
export const URGENCY_TONE: Record<Urgency, Tone> = { routine: "neutral", soon: "warn", urgent: "bad" };

export const JobStatusChip = ({ status }: { status: JobStatus }) => <Chip tone={JOB_TONE[status]} dot>{JOB_STATUS_LABEL[status]}</Chip>;
export const CommercialChip = ({ s, job }: { s: State; job: Job }) => {
  const c = commercial(s, job);
  return <Chip tone={COMMERCIAL_TONE[c.key]}>{c.label}</Chip>;
};
export const UrgencyChip = ({ urgency }: { urgency: Urgency }) => <Chip tone={URGENCY_TONE[urgency]}>{URGENCY_LABEL[urgency]}</Chip>;

/** A person: avatar, name and (optionally) what they do. Unassigned work says so. */
export function Who({ s, id, sub, size = 26 }: { s: State; id?: ID | null; sub?: ReactNode; size?: number }) {
  const p = staffOf(s, id);
  if (!p) return <span className="a1-none">Unassigned</span>;
  return (
    <span className="ui-who">
      <Avatar name={p.name} size={size} />
      <span>
        <b>{p.name}</b>
        {sub !== undefined ? <small>{sub}</small> : <small>{p.role}</small>}
      </span>
    </span>
  );
}

/** Open the record a reference points at, on the page that owns it. */
export function openRef(s: State, r: Ref) {
  switch (r.type) {
    case "job": return openA1("Jobs", { tab: "all", jobId: r.id });
    case "visit": { const v = s.visits.find((x) => x.id === r.id); return openA1("Jobs", { tab: "all", jobId: v?.jobId }); }
    case "invoice": { const i = s.invoices.find((x) => x.id === r.id); return openA1("Jobs", { tab: "all", jobId: i?.jobId }); }
    case "project": return openA1("Jobs", { tab: "projects", projectId: r.id });
    case "call": return openA1("Calls", { callId: r.id });
    case "quote": return openA1("Sales", { quoteId: r.id });
    case "lead": return openA1("Sales", { leadId: r.id });
    case "campaign": return openA1("Sales", { campaignId: r.id });
    case "action": return openA1("Actions", { id: r.id });
    case "task": return openA1("Actions", { tab: "assigned" });
    case "staff": return s.role === "eugene" ? openA1("Performance", { staffId: r.id }) : undefined;
  }
}
/** A record as a link. Staff are plain text outside the director's view. */
export function RefLink({ s, r, children }: { s: State; r: Ref; children?: ReactNode }) {
  const label = children ?? refLabel(s, r);
  if (r.type === "staff" && s.role !== "eugene") return <span>{label}</span>;
  return <button type="button" className="a1-link" onClick={() => openRef(s, r)}>{label}</button>;
}
export const Refs = ({ s, refs }: { s: State; refs: Ref[] }) => (
  <span className="a1-refs">{refs.map((r, i) => <RefLink key={r.type + r.id + i} s={s} r={r} />)}</span>
);

/** A number that opens the records behind it. */
export function Num({ value, label, note, tone, onOpen }: { value: ReactNode; label: ReactNode; note?: ReactNode; tone?: Tone; onOpen?: () => void }) {
  const body = (
    <>
      <span className="a1-num-v">{value}</span>
      <span className="a1-num-l">{label}</span>
      {note && <span className="a1-num-n">{note}</span>}
    </>
  );
  return onOpen ? <button type="button" className={"a1-num" + (tone ? " is-" + tone : "")} onClick={onOpen}>{body}</button> : <span className={"a1-num is-static" + (tone ? " is-" + tone : "")}>{body}</span>;
}

/** Label and value pairs. */
export const KV = ({ rows }: { rows: [ReactNode, ReactNode][] }) => (
  <dl className="a1-kv">{rows.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
);

/** The event trail: what happened, when, and whether a person had to do it by hand. */
export function Trail({ s, events, empty = "Nothing recorded yet." }: { s: State; events: Event[]; empty?: string }) {
  if (!events.length) return <p className="a1-quiet">{empty}</p>;
  return (
    <ol className="a1-trail">
      {events.map((e) => (
        <li key={e.id} className={e.manual ? "is-manual" : ""}>
          <time>{when(s.baseDate, e.at, s.clock)}</time>
          <span className="a1-trail-who">{e.manual ? "By hand" : staffOf(s, e.actor)?.kind === "engineer" ? "On site" : "Automatic"} · {staffName(s, e.actor)}</span>
          <p>{e.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** A customer message as the customer would see it. Every message in the demo is simulated. */
export function Sms({ note, s }: { note?: Notification; s: State }) {
  if (!note) return <p className="a1-quiet">No message on this record.</p>;
  return (
    <figure className="a1-sms">
      <figcaption>{note.channel} to {note.to} · {hhmm(minOf(note.at))}{note.revises ? " · replaces the earlier message" : ""} · simulated, not sent</figcaption>
      <blockquote>{note.body}</blockquote>
      {note.jobId && <RefLink s={s} r={{ type: "job", id: note.jobId }}>{note.jobId}</RefLink>}
    </figure>
  );
}

/** A sample evidence tile. The demo holds no real photographs. */
export function Photo({ e, s }: { e: Evidence; s: State }) {
  return (
    <figure className={"a1-photo is-" + e.kind}>
      <div aria-hidden="true"><span>{e.kind === "before" ? "Before" : "After"}</span></div>
      <figcaption>{e.label}<small>Sample image · {staffName(s, e.by)} · {when(s.baseDate, e.at, s.clock)}</small></figcaption>
    </figure>
  );
}

/** An inline note in a tone: a warning, a block, a result. */
export const Note = ({ tone = "neutral", title, children, action }: { tone?: Tone; title?: ReactNode; children?: ReactNode; action?: ReactNode }) => (
  <div className={"a1-note is-" + tone} role={tone === "bad" || tone === "warn" ? "alert" : "status"}>
    <div>{title && <b>{title}</b>}{children && <p>{children}</p>}</div>
    {action}
  </div>
);
