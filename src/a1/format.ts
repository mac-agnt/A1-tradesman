import type { At } from "./types";

/* Formatting for the A1 pages: euro, 24-hour times and day names, all in Europe/Dublin. */

const pad = (n: number) => String(n).padStart(2, "0");

export const euro = (n: number, dp = 0) =>
  (n < 0 ? "−" : "") + "€" + Math.abs(n).toLocaleString("en-IE", { minimumFractionDigits: dp, maximumFractionDigits: dp });

export const pct = (n: number, dp = 0) => (Number.isFinite(n) ? (n * 100).toFixed(dp) + "%" : "n/a");
export const ratio = (n: number) => (Number.isFinite(n) ? n.toFixed(n >= 10 || Number.isInteger(n) ? 0 : 1).replace(/\.0$/, "") + "×" : "n/a");

export const hhmm = (min: number) => pad(Math.floor((((min % 1440) + 1440) % 1440) / 60)) + ":" + pad(((min % 60) + 60) % 60);
export const dayOf = (at: At) => Math.floor(at / 1440);
export const minOf = (at: At) => ((at % 1440) + 1440) % 1440;
export const T = (day: number, time: string): At => {
  const [h, m] = time.split(":").map(Number);
  return day * 1440 + h * 60 + m;
};

/** Today's date in Dublin as YYYY-MM-DD. A weekend becomes the Monday after, so the demo day is a working day. */
export function dublinBaseDate(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Dublin", year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || "";
  const d = new Date(Date.UTC(Number(get("year")), Number(get("month")) - 1, Number(get("day")), 12));
  const wd = get("weekday");
  if (wd === "Sat") d.setUTCDate(d.getUTCDate() + 2);
  if (wd === "Sun") d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function dateOf(base: string, day: number): Date {
  const [y, m, d] = base.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + day, 12));
}

const fmtDay = new Intl.DateTimeFormat("en-IE", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });
const fmtLong = new Intl.DateTimeFormat("en-IE", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
const fmtShort = new Intl.DateTimeFormat("en-IE", { timeZone: "UTC", day: "numeric", month: "short" });

/** "Today", "Tomorrow", "Yesterday", otherwise "Thu 24 Dec". */
export function dayLabel(base: string, day: number, today: number): string {
  const diff = day - today;
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return fmtDay.format(dateOf(base, day));
}
export const dateLabel = (base: string, day: number) => fmtDay.format(dateOf(base, day));
export const dateLong = (base: string, day: number) => fmtLong.format(dateOf(base, day));
export const dateShort = (base: string, day: number) => fmtShort.format(dateOf(base, day));

/** "Today 14:00" */
export const when = (base: string, at: At, clock: At) => dayLabel(base, dayOf(at), dayOf(clock)) + " " + hhmm(minOf(at));
/** "Tomorrow 14:00 to 16:00" */
export const windowLabel = (base: string, day: number, start: number, end: number, clock: At) =>
  dayLabel(base, day, dayOf(clock)) + " " + hhmm(start) + " to " + hhmm(end);

export function ago(at: At, clock: At): string {
  const d = clock - at;
  if (d < 0) return "in " + span(-d);
  if (d < 1) return "just now";
  return span(d) + " ago";
}
export function span(mins: number): string {
  const m = Math.round(mins);
  if (m < 60) return m + " min";
  if (m < 1440) {
    const h = Math.floor(m / 60);
    const r = m % 60;
    return h + " h" + (r ? " " + r + " min" : "");
  }
  const d = Math.round(m / 1440);
  return d + (d === 1 ? " day" : " days");
}
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
