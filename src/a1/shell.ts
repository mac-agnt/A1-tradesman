import { advanceBy, advanceTo, approveAction, nextDemoVisit, setRole } from "./actions";
import { dateLabel, hhmm, minOf, dayOf, T } from "./format";
import { resetNav } from "./nav";
import { actionOf, actionQueue, callStats, first, jobCounts, persona, ROLE_LABEL, staffOf, today } from "./selectors";
import { getState, resetDemo } from "./store";
import type { Role, State } from "./types";

/* What the Pulse shell needs to know about the A1 demo: who may open which page, the
   address of each view, and the few lines of Home and the rail that come from the store.
   PulseLogic.js reads this; the A1 pages never do. */

/** Pulse's own page names, plus the A1 pages. "Approvals" is the rail slot Actions lives in. */
export type ShellPage =
  | "Home" | "Brief" | "Dashboard" | "Agents" | "Approvals" | "Records" | "Work" | "Activity" | "Settings"
  | "Calls" | "Dispatch" | "Jobs" | "Sales" | "Performance" | "Crew";

export const A1_PAGES: ShellPage[] = ["Calls", "Dispatch", "Jobs", "Sales", "Performance", "Crew"];

/* Permissions are simulated, and simulated honestly: a view only lists and opens what that
   person would be given. The duty coordinator runs the phones and the diary and sees no
   sales, performance, company dashboards or settings. A mobile engineer sees their own day and nothing else. */
const ALLOWED: Record<Role, ShellPage[]> = {
  eugene: ["Home", "Brief", "Dashboard", "Agents", "Approvals", "Records", "Work", "Activity", "Settings", "Calls", "Dispatch", "Jobs", "Sales", "Performance"],
  duty: ["Home", "Approvals", "Calls", "Dispatch", "Jobs"],
  engineer: ["Crew"],
};
export const allowed = (role: Role, page: string) => ALLOWED[role].includes(page as ShellPage);
export const homeOf = (role: Role): ShellPage => (role === "engineer" ? "Crew" : "Home");

/* ── routes: #/eugene/home, #/duty/calls, #/crew/my-day ─────────────────── */
const SLUG: Record<ShellPage, string> = {
  Home: "home", Brief: "briefing", Dashboard: "dashboards", Agents: "agents", Approvals: "actions", Records: "records", Work: "work",
  Activity: "activity", Settings: "settings", Calls: "calls", Dispatch: "dispatch", Jobs: "jobs", Sales: "sales", Performance: "performance", Crew: "my-day",
};
const VIEW: Record<Role, string> = { eugene: "eugene", duty: "duty", engineer: "crew" };
export const routeOf = (role: Role, page: string) => "#/" + VIEW[role] + "/" + (SLUG[page as ShellPage] || "home");
export function parseRoute(hash: string): { role: Role; page: ShellPage } | null {
  const m = /^#\/([a-z]+)\/([a-z-]+)/.exec(hash || "");
  if (!m) return null;
  const role = (Object.keys(VIEW) as Role[]).find((r) => VIEW[r] === m[1]);
  const page = (Object.keys(SLUG) as ShellPage[]).find((p) => SLUG[p] === m[2]);
  if (!role) return null;
  return { role, page: page && allowed(role, page) ? page : homeOf(role) };
}

/* ── change view ────────────────────────────────────────────────────────── */
let returnTo: { role: Role; page: ShellPage } | null = null;
export type ViewOption = { role: Role; name: string; label: string; route: string; current: boolean };
export function viewOptions(s: State): ViewOption[] {
  const who: Record<Role, string> = { eugene: "eugene", duty: "sinead", engineer: s.engineerId };
  return (["eugene", "duty", "engineer"] as Role[]).map((role) => ({
    role, name: staffOf(s, who[role])?.name || role, label: ROLE_LABEL[role], route: routeOf(role, homeOf(role)), current: s.role === role,
  }));
}
/** Switch view. Remembers where you were so the menu can offer the way back. */
export function changeView(role: Role, fromPage: string): ShellPage {
  const s = getState();
  if (s.role !== role) {
    returnTo = { role: s.role, page: fromPage as ShellPage };
    setRole(role);
  }
  return homeOf(role);
}
/** The way back to the view you came from, if there is one. */
export function returnPath(s: State): { role: Role; page: ShellPage; label: string } | null {
  if (!returnTo || returnTo.role === s.role) return null;
  const who = viewOptions(s).find((o) => o.role === returnTo!.role)!;
  return { ...returnTo, label: "Back to " + first(who.name) + "'s view" };
}
export function goBack(): ShellPage | null {
  if (!returnTo) return null;
  const r = returnTo;
  returnTo = null;
  setRole(r.role);
  return allowed(r.role, r.page) ? r.page : homeOf(r.role);
}

/* ── the demo clock ─────────────────────────────────────────────────────── */
export function demoClock(s: State) {
  const next = nextDemoVisit(s);
  const day = dayOf(s.clock);
  return {
    label: dateLabel(s.baseDate, day) + " " + hhmm(minOf(s.clock)),
    /** Story B: jump to the start of the next visit booked during the demo. */
    visit: next ? { label: "Advance to " + next.job.id + " visit", go: () => advanceTo(next.at) } : null,
    hour: () => advanceBy(60),
    morning: () => advanceTo(T(day + 1, "08:00")),
    atEnd: day >= 4 && minOf(s.clock) >= 17 * 60,
  };
}
/** "Reset demo": a fresh seed, Eugene's view, nothing left open. */
export function resetAll() {
  returnTo = null;
  resetDemo();
  resetNav();
}

/* ── what Home, the rail and the island read ────────────────────────────── */
/** The four decisions the island, the brief and Home's agents share with the Actions queue. */
export const SHELL_KEYS = ["delivery", "invoice", "collection", "evidence"];
/** A decision is off the shell's list once it is no longer waiting on a decision. */
export function resolvedKeys(s: State): Record<string, true> {
  const out: Record<string, true> = {};
  for (const key of SHELL_KEYS) {
    const a = actionOf(s, key);
    if (!a || a.status !== "open") out[key] = true;
  }
  return out;
}
/** Acting on a shell item does the real thing in the store. Returns false for keys the store does not own. */
export function decide(key: string): boolean {
  if (!actionOf(getState(), key)) return false;
  approveAction(key);
  return true;
}

export function homeModel(s: State) {
  const me = persona(s);
  const calls = callStats(s);
  const h = minOf(s.clock) / 60;
  const part = h < 12 ? "Good morning," : h < 17 ? "Good afternoon," : "Good evening,";
  const sub =
    calls.total === 0
      ? "No calls yet today. Yesterday's are on the Calls page."
      : s.role === "duty"
        ? calls.pending
          ? calls.pending + (calls.pending === 1 ? " call is" : " calls are") + " waiting on the duty team. Here's the rest of today."
          : "Nothing is waiting on the duty team. Here's how today's calls were handled."
        : calls.eugene
          ? calls.eugene + (calls.eugene === 1 ? " call" : " calls") + " reached you today. Here's how the team handled the rest."
          : "Here's how the team handled today's calls.";
  return { prefix: part, name: first(me.name), sub, pill: calls.line, pending: calls.pending };
}
export function railCounts(s: State) {
  const jobs = jobCounts(s);
  return { actions: actionQueue(s, true).open.length, calls: callStats(s).pending, dispatch: jobs.unassigned, signoffs: jobs.signoffs };
}
export const isToday = (s: State, day: number) => day === today(s);
