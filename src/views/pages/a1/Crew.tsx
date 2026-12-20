import { Btn, Card, Chip, Empty, PageHead, type Tone } from "../../../components/ui";
import { checkIn } from "../../../a1/actions";
import { dateLong, hhmm, minOf } from "../../../a1/format";
import { useNav } from "../../../a1/nav";
import { live } from "../../../a1/schedule";
import { contactOf, jobOf, siteOf, staffOf, today, visitWindow } from "../../../a1/selectors";
import { useA1 } from "../../../a1/store";
import type { ID, Job, State, Visit } from "../../../a1/types";
import { dayWords, JobDetail, plural } from "./JobDetail";
import { Note } from "./shared";
import "../../../styles/a1-crew.css";

/* My day: the engineer's own visits and nothing else. Built for a phone held in one hand:
   one column, large buttons, and the next valid action always the obvious one. */

function stateOf(s: State, v: Visit, job: Job): { tone: Tone; label: string } {
  if (v.status === "on_site") return { tone: "info", label: `On site since ${hhmm(minOf(v.checkIn ?? s.clock))}` };
  if (v.status === "planned") return v.hold ? { tone: "warn", label: "On hold" } : { tone: "neutral", label: "Not started" };
  if (job.status === "signed_off") return { tone: "ok", label: "Signed off" };
  if (job.status === "left_site") return { tone: "warn", label: "Left site, not signed off" };
  return { tone: "warn", label: "Visit done, job still open" };
}

function VisitCard({ s, v, open, busy, onOpen }: { s: State; v: Visit; open: boolean; busy: boolean; onOpen: (id: ID | undefined) => void }) {
  const job = jobOf(s, v.jobId);
  if (!job) return null;
  const contact = contactOf(s, job.contactId);
  const site = siteOf(s, job.siteId);
  const st = stateOf(s, v, job);
  const isToday = v.day === today(s);
  const unsigned = v.status === "done" && (job.status === "left_site" || job.status === "in_progress" || job.status === "reopened");
  const working = v.status === "on_site" || (unsigned && open);

  return (
    <Card className={"a1w-card" + (working ? " is-working" : "")}>
      <div className="a1w-top">
        <b className="a1w-window">{visitWindow(s, v)}</b>
        <Chip tone={st.tone} dot>
          {st.label}
        </Chip>
      </div>
      <h3 className="a1w-title">{job.title}</h3>
      <dl className="a1w-facts">
        <div>
          <dt>Customer</dt>
          <dd>
            {contact?.name || "Not recorded"}
            {contact?.org ? `, ${contact.org}` : ""}
          </dd>
        </div>
        <div>
          <dt>Address</dt>
          <dd>{site?.address || "Not recorded"}</dd>
        </div>
        <div>
          <dt>Access</dt>
          <dd>{site?.access || "No access notes."}</dd>
        </div>
      </dl>

      {v.status === "planned" && v.hold && <Note tone="warn" title="On hold">{v.hold}. The office will confirm the time.</Note>}
      {v.status === "planned" && !v.hold && isToday && !busy && (
        <Btn variant="primary" className="a1w-big" onClick={() => checkIn(v.id)}>
          Check in
        </Btn>
      )}
      {v.status === "planned" && !v.hold && isToday && busy && <p className="a1w-hint">You are on site at another visit. Sign that off or leave site, then check in here.</p>}
      {v.status === "planned" && !v.hold && !isToday && <p className="a1w-hint">Check in opens on the day of the visit.</p>}

      {v.status === "done" && job.status === "signed_off" && job.signoff && (
        <Note tone="ok" title="Signed off">
          {job.signoff.by} signed at {hhmm(minOf(job.signoff.at))}. The office has been told.
        </Note>
      )}
      {unsigned && !open && (
        <>
          <Note tone="warn" title="Left site, not signed off">
            You left at {hhmm(minOf(v.checkOut ?? s.clock))}. This job stays open until the customer signs.
          </Note>
          <Btn variant="primary" className="a1w-big" onClick={() => onOpen(v.id)}>
            Finish sign-off
          </Btn>
        </>
      )}

      {working && (
        <div className="a1w-work">
          <JobDetail key={job.id} jobId={job.id} mode="crew" head="none" />
          {unsigned && (
            <Btn variant="ghost" className="a1w-big" onClick={() => onOpen(undefined)}>
              Close steps
            </Btn>
          )}
        </div>
      )}
    </Card>
  );
}

export function Crew() {
  const s = useA1();
  const [nav, setNav] = useNav("Crew");
  const me = staffOf(s, s.engineerId);
  const t = today(s);
  const mine = s.visits.filter((v) => v.staffId === s.engineerId && live(v) && v.day >= t).sort((a, b) => a.day - b.day || a.start - b.start);
  const busy = mine.some((v) => v.status === "on_site");
  const todays = mine.filter((v) => v.day === t);
  const openToday = todays.filter((v) => jobOf(s, v.jobId)?.status !== "signed_off").length;
  const later = [...new Set(mine.filter((v) => v.day > t).map((v) => v.day))];
  const next = mine.find((v) => v.day > t);

  return (
    <div className="ui-page a1w">
      <div className="a1w-wrap">
        <PageHead
          title="My day"
          sub={`${me?.name || "Engineer"}, ${dateLong(s.baseDate, t)}, ${hhmm(minOf(s.clock))}. ${todays.length ? `${plural(todays.length, "visit")} today, ${openToday} still open.` : "No visits today."}`}
        />

        <section className="a1w-day" aria-label="Today">
          <h2 className="a1w-dayhead">Today</h2>
          {todays.length ? (
            todays.map((v) => <VisitCard key={v.id} s={s} v={v} open={nav.open === v.id} busy={busy} onOpen={(id) => setNav({ open: id })} />)
          ) : (
            <Card>
              <Empty title="No visits today" sub={next ? `Nothing is booked for you today. Your next visit is ${visitWindow(s, next)}.` : "Nothing is booked for you today or in the days ahead."} />
            </Card>
          )}
        </section>

        {later.map((day) => (
          <section key={day} className="a1w-day" aria-label={dayWords(s, day)}>
            <h2 className="a1w-dayhead">{dayWords(s, day)}</h2>
            {mine.filter((v) => v.day === day).map((v) => (
              <VisitCard key={v.id} s={s} v={v} open={nav.open === v.id} busy={busy} onOpen={(id) => setNav({ open: id })} />
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
