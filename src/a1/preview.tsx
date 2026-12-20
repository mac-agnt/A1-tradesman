/* Development harness: one A1 page on its own, outside the shell.
   /preview.html?page=Calls&theme=light&role=duty&ns=calls
   theme: harbour (dark, default) or light. role: eugene, duty, engineer. ns: a private copy of the demo. */
import "../runtime/uiScale";
import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "../styles/workspace.css";
import "../styles/base.css";
import "../styles/pulse.css";
import "../styles/interactions.css";
import { bindShell } from "./nav";
import { getState, resetDemo } from "./store";
import { setRole } from "./actions";
import type { Role } from "./types";

const q = new URLSearchParams(location.search);
const page = q.get("page") || "Calls";
const role = q.get("role") as Role | null;
if (q.get("reset")) resetDemo();
if (role && getState().role !== role) setRole(role);
bindShell((p) => {
  if (p === page) return;
  q.set("page", p);
  q.delete("reset");
  location.search = q.toString();
});
const pages: Record<string, () => Promise<unknown>> = (import.meta as any).glob("../views/pages/a1/*.tsx");
const load = pages[`../views/pages/a1/${page}.tsx`];
const Page = load ? lazy(() => load().then((m: any) => ({ default: m[page] || m.default }))) : () => <p style={{ padding: 32 }}>No page file for {page} yet.</p>;

createRoot(document.getElementById("root")!).render(
  <div data-theme={q.get("theme") || "harbour"} style={{ fontFamily: "var(--ui)", minHeight: "calc(100 * var(--avh))", background: "var(--panel, var(--bg))", color: "var(--ink)" }}>
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  </div>,
);
