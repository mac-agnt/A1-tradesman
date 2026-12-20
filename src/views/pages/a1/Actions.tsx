import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Btn, Card, Chip, Empty, Menu, PageHead, Seg, type MenuItem, type Tone } from "../../../components/ui";
import { useA1 } from "../../../a1/store";
import { useNav } from "../../../a1/nav";
import { approveAction, completeTask, delegateAction, dismissAction, reopenAction, snoozeAction } from "../../../a1/actions";
import { dayOf, when } from "../../../a1/format";
import { actionQueue, actionTasks, canApprove, DEPT_LABEL, isLive, LEVEL_LABEL, persona, staffName, today } from "../../../a1/selectors";
import type { Action, Dept, ID, State, Task } from "../../../a1/types";
import { KV, Note, Refs, Who } from "./shared";
import "../../../styles/a1-actions.css";

/* Actions: one ranked queue across departments. Approving changes the record the action is about,
   or makes the linked task; assigned work stays apart from resolved work. */

type TabId = "open" | "assigned" | "closed";
const TABS: TabId[] = ["open", "assigned", "closed"];
const tabOf = (a: Action): TabId => (a.status === "assigned" ? "assigned" : a.status === "resolved" || a.status === "dismissed" ? "closed" : "open");
const TAB_LABEL: Record<TabId, string> = { open: "To decide", assigned: "Assigned", closed: "History" };
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function statusOf(s: State, a: Action): { word: string; tone: Tone } {
  if (a.status === "assigned") return { word: `Assigned to ${staffName(s, a.assignedTo)}`, tone: "info" };
  if (a.status === "resolved") return { word: "Resolved", tone: "ok" };
  if (a.status === "dismissed") return { word: "Dismissed", tone: "neutral" };
  if (a.status === "snoozed" && !isLive(s, a)) return { word: `Snoozed until ${when(s.baseDate, a.snoozedUntil ?? s.clock, s.clock)}`, tone: "neutral" };
  return { word: "To decide", tone: "accent" };
}
const waiting = (a: Action) => a.status === "open" || a.status === "snoozed" || a.status === "assigned";
function dueOf(s: State, a: Action): { text: string; late: boolean } {
  const at = when(s.baseDate, a.due, s.clock);
  if (waiting(a) && a.due < s.clock) return { text: `Overdue, was due ${at}`, late: true };
  return { text: `Due ${at}`, late: false };
}
const approvalOf = (a: Action) => a.history.slice().reverse().find((h) => h.text.startsWith("Approved by"));
/** Tasks tied to the action, and any made at the moment it was approved for the same records. */
function linkedTasks(s: State, a: Action): Task[] {
  const direct = actionTasks(s, a);
  const ap = approvalOf(a);
  if (!ap) return direct;
  const extra = s.tasks.filter((t) => !direct.includes(t) && t.createdAt === ap.at && t.refs.some((r) => a.refs.some((x) => x.type === r.type && x.id === r.id)));
  return [...direct, ...extra];
}

export function Actions() {
  const s = useA1();
  const [nav, setNav] = useNav("Actions");

  if (s.role === "engineer") {
    return (
      <div className="ui-page">
        <PageHead title="Actions" sub="Decisions waiting on the office and management." />
        <Card>
          <Empty title="Actions are for the office and management" sub="The crew view has no decisions to approve. Your own jobs and visits are on the crew page." />
        </Card>
      </div>
    );
  }

  const q = actionQueue(s, true);
  const all = [...q.open, ...q.snoozed, ...q.assigned, ...q.closed];
  const picked = all.find((a) => a.id === nav.id || a.key === nav.id);
  const tab: TabId = TABS.find((t) => t === nav.tab) || (picked ? tabOf(picked) : "open");
  const depts = (Object.keys(DEPT_LABEL) as Dept[]).filter((d) => all.some((a) => a.dept === d));
  const dept = depts.find((d) => d === nav.dept);
  const inDept = (list: Action[]) => (dept ? list.filter((a) => a.dept === dept) : list);
  const groups: { title?: string; list: Action[] }[] =
    tab === "open" ? [{ list: inDept(q.open) }, { title: "Snoozed", list: inDept(q.snoozed) }] : tab === "assigned" ? [{ list: inDept(q.assigned) }] : [{ list: inDept(q.closed) }];
  const visible = groups.flatMap((g) => g.list);
  const selected = picked || visible[0];
  const resolvedToday = q.closed.filter((a) => a.status === "resolved" && dayOf(a.history[a.history.length - 1]?.at ?? -1) === today(s)).length;

  const deptItems: MenuItem[] = [
    { label: "All departments", onSelect: () => setNav({ dept: undefined }) },
    "divider",
    ...depts.map((d): MenuItem => ({ label: DEPT_LABEL[d], onSelect: () => setNav({ dept: d }) })),
  ];

  return (
    <div className="ui-page">
      <PageHead
        title="Actions"
        sub={
          `${q.open.length} waiting for a decision · ${q.assigned.length} assigned · ${resolvedToday} resolved today` +
          (q.snoozed.length ? ` · ${q.snoozed.length} snoozed` : "") +
          (s.role === "duty" ? " · duty-level items only" : "")
        }
      >
        <div className="a1a-controls">
        <Seg label="Which actions" value={tab} onPick={(id) => setNav({ tab: id, id: undefined })}
          items={[
            { id: "open", label: TAB_LABEL.open, count: inDept(q.open).length },
            { id: "assigned", label: TAB_LABEL.assigned, count: inDept(q.assigned).length },
            { id: "closed", label: TAB_LABEL.closed, count: inDept(q.closed).length },
          ]} />
        <Menu label="Filter by department" items={deptItems}
          trigger={(open, toggle) => <Btn on={!!dept} aria-haspopup="menu" aria-expanded={open} onClick={toggle}>Department: {dept ? DEPT_LABEL[dept] : "All"}</Btn>} />
        </div>
      </PageHead>

      <div className={"a1a-split" + (picked ? " has-open" : "")}>
        <div className="a1a-list">
          {!visible.length && (
            <Card>
              <Empty
                title={tab === "open" ? "Nothing waiting for a decision" : tab === "assigned" ? "Nothing is assigned" : "Nothing resolved or dismissed yet"}
                sub={dept ? `No items for ${DEPT_LABEL[dept]} here. Clear the department filter to see the rest.` : tab === "open" ? "Every item has been decided, assigned or snoozed." : tab === "assigned" ? "Approved or delegated work that is still open shows here." : "Resolved and dismissed items are kept here with their history."}
                action={dept ? <Btn size="sm" onClick={() => setNav({ dept: undefined })}>Clear the filter</Btn> : undefined}
              />
            </Card>
          )}
          {groups.filter((g) => g.list.length).map((g) => (
            <Card key={g.title || "main"} pad={false} title={g.title} meta={g.title ? "Out of the queue until the time shown." : undefined}>
              <ol className="a1a-rows">
                {g.list.map((a, i) => {
                  const st = statusOf(s, a);
                  const due = dueOf(s, a);
                  return (
                    <li key={a.id} style={{ "--i": i } as CSSProperties}>
                      <button type="button" className={"a1a-row" + (selected?.id === a.id ? " is-on" : "")} aria-pressed={selected?.id === a.id} onClick={() => setNav({ id: a.id, tab })}>
                        <span className="a1a-rank" aria-label={`Rank ${i + 1}`}>{i + 1}</span>
                        <span className="a1a-row-main">
                          <b>{a.title}</b>
                          <small>{DEPT_LABEL[a.dept]} · {LEVEL_LABEL[a.level]} approval</small>
                          <span className="a1a-row-foot">
                            <Who s={s} id={a.ownerId} size={22} sub="Responsible" />
                            <span className={"a1a-due" + (due.late ? " is-late" : "")}>{due.text}</span>
                          </span>
                          <Chip tone={st.tone}>{st.word}</Chip>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </Card>
          ))}
        </div>

        <div className="a1a-detail">
          {selected ? (
            <Detail key={selected.id} s={s} a={selected} tab={tab} onBack={() => setNav({ id: undefined })} onTab={(t) => setNav({ tab: t, id: selected.id })} />
          ) : (
            <Card><Empty title="No action selected" sub="Pick an item from the list to see its evidence and decide it." /></Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Detail({ s, a, tab, onBack, onTab }: { s: State; a: Action; tab: TabId; onBack: () => void; onTab: (t: TabId) => void }) {
  const [refused, setRefused] = useState("");
  const [dismissing, setDismissing] = useState(false);
  const [reason, setReason] = useState("");
  const [dismissErr, setDismissErr] = useState("");
  const [said, setSaid] = useState("");
  const back = useRef<HTMLButtonElement>(null);

  // In the one-column layout the list is replaced by this card, so start at its top.
  useEffect(() => {
    const b = back.current;
    if (b && getComputedStyle(b).display !== "none") b.scrollIntoView({ block: "center" });
  }, []);

  const st = statusOf(s, a);
  const due = dueOf(s, a);
  const can = canApprove(s, a);
  const live = isLive(s, a);
  const snoozed = a.status === "snoozed" && !live;
  const approval = approvalOf(a);
  const tasks = linkedTasks(s, a);
  const openTasks = tasks.filter((t) => t.status === "open");
  const last = a.history[a.history.length - 1];
  const me = persona(s).id;
  const office = s.staff.filter((p) => p.kind === "office" && p.id !== me);
  const toTomorrow = (dayOf(s.clock) + 1) * 1440 + 480 - s.clock;
  const result = approval ? approval.text.replace(/^Approved by [^.]*\.\s*/, "") : "";

  const approve = () => {
    const r = approveAction(a.id);
    setRefused(r.ok ? "" : r.reason || "This could not be approved.");
    setSaid("");
  };
  const menu: MenuItem[] = [
    ...office.map((p): MenuItem => ({ label: `Delegate to ${p.name}`, onSelect: () => { delegateAction(a.id, p.id); setSaid(""); } })),
    "divider",
    { label: "Snooze for 1 hour", onSelect: () => { snoozeAction(a.id, 60); setSaid(""); } },
    { label: "Snooze until tomorrow 08:00", onSelect: () => { snoozeAction(a.id, toTomorrow); setSaid(""); } },
    "divider",
    { label: "Dismiss", danger: true, onSelect: () => { setDismissing(true); setDismissErr(""); } },
  ];
  const dismiss = () => {
    const r = dismissAction(a.id, reason);
    if (!r.ok) return setDismissErr(r.reason || "Give a reason for dismissing it.");
    setDismissing(false);
    setReason("");
    setDismissErr("");
  };

  return (
    <Card className="a1a-card">
      <button ref={back} type="button" className="a1a-back" onClick={onBack}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
        Back to the list
      </button>

      <header className="a1a-head">
        <h2>{a.title}</h2>
        <div className="a1-rowx">
          <Chip tone={st.tone} dot>{st.word}</Chip>
          <Chip>{DEPT_LABEL[a.dept]}</Chip>
        </div>
      </header>

      <section className="a1a-sec">
        <h3>Evidence</h3>
        <ul className="a1a-evidence">{a.evidence.map((e, i) => <li key={i}>{e}</li>)}</ul>
      </section>
      <section className="a1a-sec">
        <h3>Affected records</h3>
        <Refs s={s} refs={a.refs} />
      </section>
      <section className="a1a-sec">
        <h3>Likely impact</h3>
        <p>{a.impact}</p>
        <p className="a1a-assumes"><b>Assumes</b> {a.assumptions}</p>
      </section>
      <section className="a1a-sec">
        <h3>Proposed action</h3>
        <p>{a.proposed}</p>
      </section>
      <KV rows={[
        ["Responsible", <Who key="w" s={s} id={a.ownerId} size={24} />],
        ["Due", <span key="d" className={"a1a-due" + (due.late ? " is-late" : "")}>{due.late ? due.text : when(s.baseDate, a.due, s.clock)}</span>],
        ["Approval level", LEVEL_LABEL[a.level]],
      ]} />

      <section className="a1a-decide" aria-label="Decision">
        {approval && (
          <Note tone="ok" title={a.status === "assigned" ? "Approved and assigned" : "Approved"}>{result || approval.text}</Note>
        )}
        {a.status === "resolved" && last?.text.startsWith("Resolved") && (
          <Note tone="ok" title="Resolved by itself">Every linked task is done, so this closed without anyone marking it. {when(s.baseDate, last.at, s.clock)}.</Note>
        )}
        {a.status === "resolved" && !approval && !last?.text.startsWith("Resolved") && <Note tone="ok" title="Resolved">{last?.text}</Note>}
        {tab !== tabOf(a) && (
          <Note title={`This item is now under ${TAB_LABEL[tabOf(a)]}.`} action={<Btn size="sm" onClick={() => onTab(tabOf(a))}>Show it there</Btn>} />
        )}

        {live && (
          <>
            {can.ok ? (
              <div className="a1-rowx">
                <Btn variant="primary" onClick={approve}>{a.doLabel}</Btn>
                <Menu label="Other options" items={menu} trigger={(open, toggle) => <Btn aria-haspopup="menu" aria-expanded={open} onClick={toggle}>Delegate, snooze or dismiss</Btn>} />
              </div>
            ) : (
              <>
                <Note tone="warn" title={can.reason}>You can still delegate, snooze or dismiss it.</Note>
                <div><Menu label="Other options" items={menu} trigger={(open, toggle) => <Btn aria-haspopup="menu" aria-expanded={open} onClick={toggle}>Delegate, snooze or dismiss</Btn>} /></div>
              </>
            )}
            {refused && <p className="a1-err" role="alert">{refused}</p>}
            {dismissing && (
              <form className="a1-form a1a-dismiss" onSubmit={(e) => { e.preventDefault(); dismiss(); }} noValidate>
                <label className="a1-label">
                  Reason for dismissing
                  <textarea className="a1-area" value={reason} onChange={(e) => { setReason(e.target.value); setDismissErr(""); }} aria-invalid={!!dismissErr} placeholder="Why this does not need a decision" />
                </label>
                {dismissErr && <p className="a1-err" role="alert">{dismissErr}</p>}
                <div className="a1-rowx">
                  <Btn type="submit" variant="danger" size="sm">Dismiss this action</Btn>
                  <Btn size="sm" variant="ghost" onClick={() => { setDismissing(false); setDismissErr(""); }}>Cancel</Btn>
                </div>
              </form>
            )}
          </>
        )}

        {snoozed && (
          <Note title={st.word} action={<Btn size="sm" onClick={() => reopenAction(a.id)}>Put back in the queue</Btn>}>It comes back to the queue by itself at that time.</Note>
        )}
        {a.status === "dismissed" && (
          <Note title="Dismissed" action={<Btn size="sm" onClick={() => reopenAction(a.id)}>Put back in the queue</Btn>}>{last?.text.replace(/^Dismissed by [^:]*:\s*/, "Reason: ")}</Note>
        )}

        {a.status === "assigned" && (
          <div className="a1a-with">
            <span>With</span>
            <Who s={s} id={a.assignedTo} size={26} />
            <span className="a1a-with-note">{openTasks.length ? `${plural(openTasks.length, "task", "tasks")} still open. It resolves by itself when the last one is done.` : "No open task is linked."}</span>
          </div>
        )}

        {(approval || a.status === "assigned" || tasks.length > 0) && (
          <div className="a1a-changed">
            <h3>{approval ? "Records this changed" : "Linked records"}</h3>
            <Refs s={s} refs={a.refs} />
            {tasks.length > 0 && (
              <ul className="a1a-tasks">
                {tasks.map((t) => (
                  <li key={t.id}>
                    <div className="a1a-task-main">
                      <b>{t.title}</b>
                      <small>{staffName(s, t.assigneeId)} · {t.status === "done" ? "Done" : `Open, due ${when(s.baseDate, t.due, s.clock)}`}{t.note ? ` · ${t.note}` : ""}</small>
                    </div>
                    {t.status === "open" ? (
                      <Btn size="sm" variant={a.status === "assigned" ? "primary" : "secondary"} onClick={() => { completeTask(t.id); setSaid(`Marked done: ${t.title}`); }}>Mark done</Btn>
                    ) : (
                      <Chip tone="ok" dot>Done</Chip>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {said && <p className="a1-quiet" role="status">{said}</p>}
          </div>
        )}
      </section>

      <section className="a1a-sec">
        <h3>History</h3>
        <ol className="a1a-history">
          {a.history.map((h, i) => (
            <li key={i}>
              <time>{when(s.baseDate, h.at, s.clock)}</time>
              <span>{staffName(s, h.by)}</span>
              <p>{h.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </Card>
  );
}
