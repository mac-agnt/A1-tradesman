import type { CSSProperties } from "react";
import { Btn, Card, Chip, Drawer, Empty, PageHead, SearchField, Tabs } from "../../../components/ui";
import { euro, when } from "../../../a1/format";
import { useNav, type Params } from "../../../a1/nav";
import { CAUSE_LABEL } from "../../../a1/perf";
import { TRADE_LABEL } from "../../../a1/schedule";
import {
  closeBlockers, contactOf, currentVisit, isOpen, JOB_FILTER_LABEL, jobAssignee, jobCounts, jobOf, jobVisits, lateReason, matchJob, nextStep, siteOf, staffName,
  TRADES, visitWindow, type JobFilter,
} from "../../../a1/selectors";
import { useA1 } from "../../../a1/store";
import type { Job, State, Trade } from "../../../a1/types";
import { JobDetail, plural, visitTimes } from "./JobDetail";
import { ProjectView } from "./ProjectView";
import { CommercialChip, JobStatusChip, Who } from "./shared";
import "../../../styles/a1-jobs.css";

/* Jobs & Projects: the register of every job, the projects they belong to and the sign-offs still owed. */

const FILTERS: JobFilter[] = ["active", "late", "blocked", "signoffs", "billing", "today", "all"];
const STEP = 25;

type SetNav = (patch: Params) => void;

function Register({ s, nav, setNav }: { s: State; nav: Params; setNav: SetNav }) {
  const filter: JobFilter = FILTERS.includes(nav.filter as JobFilter) ? (nav.filter as JobFilter) : "active";
  const q = typeof nav.q === "string" ? nav.q : "";
  const trade = TRADES.includes(nav.trade as Trade) ? (nav.trade as Trade) : "all";
  const limit = typeof nav.limit === "number" ? nav.limit : STEP;
  const money = s.role === "eugene";
  const needle = q.trim().toLowerCase();

  const build = (f: JobFilter) => s.jobs
    .filter((job) => matchJob(s, job, f) && (trade === "all" || job.trade === trade))
    .map((job) => {
      const visit = currentVisit(s, job);
      const contact = contactOf(s, job.contactId);
      const site = siteOf(s, job.siteId);
      const assignee = jobAssignee(s, job);
      const late = lateReason(s, job);
      return { job, visit, contact, site, assignee, late, time: visit ? visit.day * 1440 + visit.start : job.deadline ?? job.createdAt };
    })
    .filter((r) => !needle || [r.job.id, r.job.title, r.contact?.name, r.contact?.org, r.site?.address, r.site?.area, r.assignee?.name].some((x) => x && x.toLowerCase().includes(needle)))
    .sort((a, b) => {
      const urgent = (r: typeof a) => (r.late || r.job.blocker ? 0 : 1);
      const closed = (r: typeof a) => (isOpen(r.job) ? 0 : 1);
      return urgent(a) - urgent(b) || closed(a) - closed(b) || (closed(a) ? b.time - a.time : a.time - b.time);
    });
  // A search that finds nothing under the chosen filter looks through every job, so a job number always lands.
  const under = build(filter);
  const widened = !!needle && !under.length && filter !== "all";
  const rows = widened ? build("all") : under;
  const shown = rows.slice(0, limit);
  const narrowed = !!needle || trade !== "all";

  return (
    <Card pad={false} className="a1j-reg">
      <div className="a1j-tools">
        <SearchField value={q} onChange={(v) => setNav({ q: v, limit: undefined })} placeholder="Search id, job, customer, address or crew" />
        <label className="a1j-trade">
          Trade
          <select className="a1-select" value={trade} onChange={(e) => setNav({ trade: e.target.value === "all" ? undefined : e.target.value, limit: undefined })}>
            <option value="all">All trades</option>
            {TRADES.map((t) => (
              <option key={t} value={t}>
                {TRADE_LABEL[t]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="a1j-filters" role="group" aria-label="Filter jobs">
        {FILTERS.map((f) => (
          <Btn key={f} size="sm" on={filter === f} aria-pressed={filter === f} onClick={() => setNav({ filter: f, limit: undefined })}>
            {JOB_FILTER_LABEL[f]}
            <span className="a1j-count">{s.jobs.filter((j) => matchJob(s, j, f)).length}</span>
          </Btn>
        ))}
      </div>
      <p className="a1j-summary" aria-live="polite">
        {widened ? `Nothing under "${JOB_FILTER_LABEL[filter]}". ` : ""}Showing {shown.length} of {plural(rows.length, "job")}: {JOB_FILTER_LABEL[widened ? "all" : filter].toLowerCase()}
        {trade !== "all" ? `, ${TRADE_LABEL[trade].toLowerCase()}` : ""}
        {needle ? `, matching "${q.trim()}"` : ""}.{rows.length > 1 ? " Late and blocked jobs come first." : ""}
      </p>

      {rows.length ? (
        <div className="ui-table a1j-table">
          <div className="ui-tr is-head">
            <div className="ui-td a1j-c-job">Job</div>
            <div className="ui-td a1j-c-site">Site</div>
            <div className="ui-td a1j-c-crew">Crew and trade</div>
            <div className="ui-td a1j-c-when">Scheduled and actual</div>
            <div className="ui-td a1j-c-next">Next step</div>
            <div className="ui-td a1j-c-due">Deadline</div>
            <div className="ui-td a1j-c-bill">Billing</div>
            <div className="ui-td a1j-c-status">Status</div>
          </div>
          {shown.map(({ job, visit, contact, site, assignee, late }, i) => (
            <div key={job.id} className={"ui-tr is-click a1j-row" + (nav.jobId === job.id ? " is-selected" : "")} style={{ "--i": Math.min(i % STEP, 12) } as CSSProperties}>
              <div className="ui-td a1j-c-job">
                <button type="button" className="a1j-open" title={job.title} onClick={() => setNav({ jobId: job.id })}>
                  {job.title}
                </button>
                <small>
                  {job.id}
                  <span className="a1j-fold-site">
                    , {contact?.name}, {site?.area}
                  </span>
                </small>
              </div>
              <div className="ui-td a1j-c-site" data-l="Site">
                <span>{contact?.name || "Not recorded"}</span>
                <small>{site?.area}</small>
              </div>
              <div className="ui-td a1j-c-crew" data-l="Crew">
                {assignee ? (
                  <Who s={s} id={assignee.id} sub={TRADE_LABEL[job.trade]} />
                ) : (
                  <span className="a1j-two">
                    <span className="a1-none">Unassigned</span>
                    <small>{TRADE_LABEL[job.trade]}</small>
                  </span>
                )}
              </div>
              <div className="ui-td a1j-c-when" data-l="Scheduled">
                <span className="a1j-clamp">{visitWindow(s, visit)}</span>
                <small>{visitTimes(visit)}</small>
              </div>
              <div className="ui-td a1j-c-next" data-l="Next step">
                <span className="a1j-clamp">{nextStep(s, job)}</span>
                {job.blocker && (
                  <small className="a1j-bad">
                    Cause: {CAUSE_LABEL[job.blocker.cause].toLowerCase()}, since {when(s.baseDate, job.blocker.since, s.clock)}
                  </small>
                )}
              </div>
              <div className="ui-td a1j-c-due" data-l="Deadline">
                <span>{job.deadline !== undefined ? when(s.baseDate, job.deadline, s.clock) : "No date set"}</span>
                {late && (
                  <small className="a1j-bad" title={late}>
                    Late: {late}
                  </small>
                )}
              </div>
              <div className="ui-td a1j-c-bill" data-l="Billing">
                <CommercialChip s={s} job={job} />
                {money && job.value > 0 && <small>{euro(job.value)}</small>}
              </div>
              <div className="ui-td a1j-c-status" data-l="Status">
                <JobStatusChip status={job.status} />
                <span className="a1j-fold-bill">
                  <CommercialChip s={s} job={job} />
                </span>
                {late && <small className="a1j-bad a1j-fold-late">Late: {late}</small>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty
          title="No jobs match"
          sub={narrowed ? "Nothing fits this search and trade under the chosen filter." : `There are no jobs under "${JOB_FILTER_LABEL[filter]}" right now.`}
          action={<Btn onClick={() => setNav({ q: undefined, trade: undefined, filter: "all", limit: undefined })}>Show all jobs</Btn>}
        />
      )}
      {rows.length > shown.length && (
        <div className="a1j-more">
          <Btn onClick={() => setNav({ limit: limit + STEP })}>Show {Math.min(STEP, rows.length - shown.length)} more</Btn>
          <span>{rows.length - shown.length} not shown</span>
        </div>
      )}
    </Card>
  );
}

function SignOffs({ s, setNav }: { s: State; setNav: SetNav }) {
  const jobs = s.jobs.filter((j) => matchJob(s, j, "signoffs"));
  if (!jobs.length) return <Card><Empty title="No outstanding sign-offs" sub="Every job the crew has left has been signed by the customer." /></Card>;
  return (
    <div className="a1j-so">
      {jobs.map((job: Job, i) => {
        const last = jobVisits(s, job.id).filter((v) => v.status === "done").pop();
        const needs = closeBlockers(job);
        const contact = contactOf(s, job.contactId);
        const site = siteOf(s, job.siteId);
        return (
          <Card key={job.id} className="a1j-so-card" style={{ "--i": i } as CSSProperties}>
            <div className="a1j-so-top">
              <div>
                <h3>{job.title}</h3>
                <p>
                  {job.id}, {contact?.name}, {site?.area}
                </p>
              </div>
              <JobStatusChip status={job.status} />
            </div>
            <p className="a1j-text">
              {last
                ? `${staffName(s, last.staffId)} left site ${last.checkOut !== undefined ? when(s.baseDate, last.checkOut, s.clock) : "after the visit"}. The customer has not signed, so the job is still open.`
                : "The visit is finished and the customer has not signed, so the job is still open."}
            </p>
            {needs.length ? (
              <div className="a1j-need">
                <b>Still needed</b>
                <ul className="a1j-fixes">
                  {needs.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="a1j-text">Everything is recorded. Only the customer's signature is missing.</p>
            )}
            <div className="a1j-btnrow">
              <Btn variant="primary" onClick={() => setNav({ jobId: job.id })}>
                Open record
              </Btn>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export function Jobs() {
  const s = useA1();
  const [nav, setNav] = useNav("Jobs");
  const tab = nav.tab === "projects" || nav.tab === "signoffs" ? nav.tab : "all";
  const c = jobCounts(s);
  const open = jobOf(s, typeof nav.jobId === "string" ? nav.jobId : undefined);
  const openContact = open && contactOf(s, open.contactId);
  const openSite = open && siteOf(s, open.siteId);
  const toFilter = (filter: JobFilter) => setNav({ tab: "all", filter, limit: undefined });

  const meta: [number, string, () => void][] = [
    [c.active, "active", () => toFilter("active")],
    [c.late, "late", () => toFilter("late")],
    [c.blocked, "blocked", () => toFilter("blocked")],
    [c.signoffs, "awaiting sign-off", () => setNav({ tab: "signoffs" })],
    [c.billing, "awaiting billing", () => toFilter("billing")],
  ];

  return (
    <div className="ui-page is-wide a1j">
      <PageHead
        title="Jobs & Projects"
        sub={
          <span className="a1j-metaline">
            {meta.map(([n, label, on], i) => (
              <span key={label}>
                <button type="button" className="a1j-meta" onClick={on}>
                  <b>{n}</b> {label}
                </button>
                {i < meta.length - 1 ? "," : "."}
              </span>
            ))}
          </span>
        }
      >
        <Tabs
          label="Jobs and projects"
          value={tab}
          onPick={(id) => setNav({ tab: id })}
          items={[
            { id: "all", label: "All jobs", count: s.jobs.length },
            { id: "projects", label: "Projects", count: s.projects.length },
            { id: "signoffs", label: "Outstanding sign-offs", count: c.signoffs },
          ]}
        />
      </PageHead>

      {tab === "all" && <Register s={s} nav={nav} setNav={setNav} />}
      {tab === "projects" && <ProjectView />}
      {tab === "signoffs" && <SignOffs s={s} setNav={setNav} />}

      <Drawer
        open={!!open}
        onClose={() => setNav({ jobId: undefined })}
        title={open ? open.title : ""}
        sub={open ? `${open.id}, ${openContact?.name || "customer not recorded"}, ${openSite?.area || ""}` : undefined}
        width={720}
      >
        {open && <JobDetail key={open.id} jobId={open.id} mode="office" head="facts" />}
      </Drawer>
    </div>
  );
}
