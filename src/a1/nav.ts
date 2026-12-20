import { useSyncExternalStore } from "react";

/* Where the A1 pages keep what they are showing: the filter, the open record, the tab.
   It is kept per page for the session, so coming back to a page finds it as it was left,
   and a number on Home can open another page already filtered to the records behind it. */

export type A1Page = "Home" | "Calls" | "Dispatch" | "Jobs" | "Sales" | "Performance" | "Actions" | "Crew";
export type Params = Record<string, string | number | boolean | undefined>;

let all: Partial<Record<A1Page, Params>> = {};
let shell: (page: A1Page) => void = () => {};
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const subscribe = (fn: () => void) => {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
};
const EMPTY: Params = {};

/** The shell registers how to change page. */
export const bindShell = (go: (page: A1Page) => void) => {
  shell = go;
};
/** Go to a page. Passing params replaces what that page was showing; passing none keeps it. */
export function openA1(page: A1Page, params?: Params) {
  if (params) {
    all = { ...all, [page]: { ...params } };
    emit();
  }
  shell(page);
}
/** A page's own params and a setter that merges a patch into them. */
export function useNav(page: A1Page): [Params, (patch: Params) => void] {
  const p = useSyncExternalStore(subscribe, () => all[page] || EMPTY, () => all[page] || EMPTY);
  return [p, (patch) => {
    all = { ...all, [page]: { ...(all[page] || {}), ...patch } };
    emit();
  }];
}
export const resetNav = () => {
  all = {};
  emit();
};
