import { useSyncExternalStore } from "react";
import { dublinBaseDate } from "./format";
import { seed, VERSION } from "./fixtures";
import type { State } from "./types";

/* The one local store. It lives in memory, is saved to this browser after every change and
   comes back after a refresh. "Reset demo" throws it away and seeds it again. Nothing in it
   leaves the browser. */

/** `?ns=name` gives a tab its own copy of the demo, so two tabs can be tested without sharing state. */
const ns = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("ns");
const KEY = "a1.demo.v1" + (ns ? "." + ns : "");

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      // A new build or a new day starts from a fresh seed, so the demo always reads as today.
      if (s && s.version === VERSION && s.baseDate === dublinBaseDate()) return s;
    }
  } catch {
    /* private mode or a damaged save: fall through to a fresh seed */
  }
  return seed();
}

let state: State = load();
const subs = new Set<() => void>();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: the demo still runs for the session */
  }
}

export const getState = () => state;
export const subscribe = (fn: () => void) => {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
};

/** Change the store. The function gets a private copy to edit; what it returns is passed back. */
export function update<T>(fn: (draft: State) => T): T {
  const draft = structuredClone(state);
  const out = fn(draft);
  state = draft;
  save();
  subs.forEach((f) => f());
  return out;
}

/** Back to the seed: 16:40 on the demo day, signed in as Eugene. */
export function resetDemo() {
  state = seed();
  save();
  subs.forEach((f) => f());
}

/** The whole store, re-rendering on every change. Derive what a page needs with the selectors. */
export const useA1 = (): State => useSyncExternalStore(subscribe, getState, getState);
