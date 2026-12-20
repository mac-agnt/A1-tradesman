import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Seg } from "../components/ui";
import { useA1 } from "../a1/store";
import { persona, ROLE_LABEL } from "../a1/selectors";
import { initials } from "../a1/format";
import { usePersist } from "../components/usePersist";
import type { Ev } from "./pages/work/calendar/model";
import * as M from "./topbar/model";
import "../styles/me.css";

/* The signed-in card at the foot of the rail: who you are and how reachable you
   are. Available lets everything through; Focus holds anything that isn't urgent
   until the next meeting (or an hour); Away hands approvals to your delegate.
   The top-bar island and Team today read the same status. */

const MODES = [
  { id: "available", label: "Available" },
  { id: "focus", label: "Focus" },
  { id: "away", label: "Away" },
];

function useStatus() {
  const [status, setStatus] = usePersist<M.Status>("me:status", { mode: "available" });
  const [calEvents] = usePersist<Ev[]>("cal:events", []);
  const [filled] = usePersist<string[]>("cal:filled", []);
  const pick = (id: string) => {
    const now = Date.now();
    if (id === "focus") setStatus({ mode: "focus", until: M.focusUntil(M.myMeetings(M.eventsToday(calEvents, filled), now), now) });
    else setStatus({ mode: id as M.Mode });
  };
  return { status, pick };
}

const WORD: Record<M.Mode, string> = { available: "Available", focus: "Focus", away: "Away" };

/* "Change view": the avatar square with the availability dot is the switch. It lists the three
   views (managing director, duty coordinator, mobile engineer), ticks the one you are in and,
   once you have switched, offers the way back to where you were. Each view is a real route. */
export type ViewModel = {
  role: string;
  options: { role: string; name: string; label: string; route: string; current: boolean; go: () => void }[];
  back: { label: string; go: () => void } | null;
};
const Tick = ({ on }: { on: boolean }) => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ opacity: on ? 1 : 0 }}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
const Back = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 7 4 12l5 5 M4 12h11a5 5 0 0 1 5 5v1" />
  </svg>
);
function ViewSwitch({ view, mini, mode }: { view: ViewModel; mini?: boolean; mode: M.Mode }) {
  const me = persona(useA1());
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ left: number; bottom: number } | null>(null);
  const open = !!at;
  // The rail clips what overflows it, so the menu is drawn over the whole app, just above the avatar.
  const toggle = () => {
    if (at) return setAt(null);
    const r = btn.current!.getBoundingClientRect();
    setAt({ left: Math.round(r.left), bottom: Math.round(window.innerHeight - r.top + 10) });
  };
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menu.current?.contains(t) && !btn.current?.contains(t)) setAt(null);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAt(null);
        btn.current?.focus();
      }
    };
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", key);
    menu.current?.querySelector<HTMLElement>("[aria-checked='true']")?.focus();
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", key);
    };
  }, [open]);
  const pick = (go: () => void) => () => {
    setAt(null);
    go();
  };
  return (
    <>
      <button
        ref={btn}
        type="button"
        className={"me-avatar me-switch is-" + mode + (mini ? " is-mini" : "") + (open ? " is-open" : "")}
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={"Change view. Viewing as " + me.name + ", " + WORD[mode]}
        title="Change view"
      >
        {initials(me.name)}
      </button>
      {at &&
        createPortal(
          <div ref={menu} className="ui-menu me-views" role="menu" aria-label="Change view" style={{ left: at.left, bottom: at.bottom }}>
            <p className="me-views-head">Change view</p>
            {view.options.map((o) => (
              <a key={o.role} href={o.route} role="menuitemradio" aria-checked={o.current} className="ui-menu-item me-views-item" onClick={(e) => { e.preventDefault(); pick(o.go)(); }}>
                <span className="ui-menu-icon"><Tick on={o.current} /></span>
                <span className="me-views-who">
                  <b>{o.name}</b>
                  <small>{o.label}{o.current ? " · current view" : ""}</small>
                </span>
              </a>
            ))}
            {view.back && (
              <>
                <div className="ui-menu-rule" />
                <button type="button" role="menuitem" className="ui-menu-item" onClick={pick(view.back.go)}>
                  <span className="ui-menu-icon"><Back /></span>
                  <span className="ui-menu-label">{view.back.label}</span>
                </button>
              </>
            )}
          </div>,
          document.querySelector("[data-theme]") || document.body,
        )}
    </>
  );
}

/** Avatar, name and role. The dot on the avatar is your status; the avatar itself changes view. */
export function MeRow({ view }: { view: ViewModel }) {
  const { status } = useStatus();
  const s = useA1();
  const me = persona(s);
  return (
    <div className="me-row">
      <ViewSwitch view={view} mode={status.mode} />
      <div className="me-who">
        <div className="me-name">{me.name}</div>
        <div className="me-role">
          {ROLE_LABEL[s.role]}
        </div>
        <div className="me-viewing">Avatar: change view</div>
      </div>
    </div>
  );
}

/** Available, Focus or Away, and one line on what that does right now. */
export function MeStatus() {
  const { status, pick } = useStatus();
  const note =
    status.mode === "focus"
      ? "Holding updates until " + M.clock(status.until || Date.now()) + ". Urgent still gets through."
      : status.mode === "away"
        ? M.ME.delegate + " has your approvals. Urgent still gets through."
        : "Everything reaches you as it lands.";
  return (
    <div className="me-status">
      <Seg size="sm" label="Your status" value={status.mode} onPick={pick} items={MODES} />
      <p className="me-status-note" key={status.mode}>
        {note}
      </p>
    </div>
  );
}

/** The collapsed rail's avatar: the same status dot and the same change-view menu. */
export function MeMini({ view }: { view: ViewModel }) {
  const { status } = useStatus();
  return <ViewSwitch view={view} mode={status.mode} mini />;
}
