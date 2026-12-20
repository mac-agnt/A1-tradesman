import { hhmm } from "./format";
import type { ID, Staff, State, Trade, Visit } from "./types";

/* Scheduling rules shared by the receptionist, the dispatch board and the seed.
   One set of rules, so a slot the receptionist offers is a slot the board accepts. */

/** Customer arrival windows, in minutes of the day. */
export const WINDOWS: [number, number][] = [
  [480, 600],
  [600, 720],
  [720, 840],
  [840, 960],
  [960, 1080],
];
/** Minutes kept clear either side of a visit for travel. */
export const TRAVEL = 30;
/** How far ahead a slot is looked for before a person is asked. */
export const HORIZON = 4;

export const TRADE_LABEL: Record<Trade, string> = {
  plumbing: "Plumbing",
  boiler: "Boiler servicing",
  construction: "Construction",
  roofing: "Roofing",
  painting: "Painting",
  hire: "Skip and portaloo hire",
};

export const engineers = (s: State) => s.staff.filter((p) => p.kind === "engineer");
export const eligible = (p: Staff, trade: Trade) => p.kind === "engineer" && p.skills.includes(trade);
export const live = (v: Visit) => v.status !== "cancelled" && v.status !== "missed";
export const dayVisits = (s: State, staffId: ID, day: number, ignore?: ID) =>
  s.visits.filter((v) => v.staffId === staffId && v.day === day && live(v) && v.id !== ignore).sort((a, b) => a.start - b.start);

export type Fit = { ok: true } | { ok: false; reason: string; clash?: Visit };

/** Can this person take this slot? The reason is written for the scheduler to read. */
export function fits(s: State, staffId: ID, trade: Trade, day: number, start: number, end: number, ignore?: ID): Fit {
  const p = s.staff.find((x) => x.id === staffId);
  if (!p) return { ok: false, reason: "No such crew member." };
  const first = p.name.split(" ")[0];
  if (!eligible(p, trade)) return { ok: false, reason: `${first} does not hold the ${TRADE_LABEL[trade].toLowerCase()} skill.` };
  if (p.off[day]) return { ok: false, reason: `${first} is off that day (${p.off[day].toLowerCase()}).` };
  if (start < p.shift[0] || end > p.shift[1]) return { ok: false, reason: `Outside ${first}'s shift, ${hhmm(p.shift[0])} to ${hhmm(p.shift[1])}.` };
  for (const v of dayVisits(s, staffId, day, ignore)) {
    if (start < v.end + TRAVEL && end > v.start - TRAVEL) {
      const tight = start >= v.end || end <= v.start;
      return {
        ok: false,
        clash: v,
        reason: tight
          ? `Leaves under ${TRAVEL} minutes to travel from the ${hhmm(v.start)} to ${hhmm(v.end)} visit.`
          : `${first} is already booked ${hhmm(v.start)} to ${hhmm(v.end)}.`,
      };
    }
  }
  return { ok: true };
}

export type Slot = { staffId: ID; day: number; start: number; end: number; why: string[] };

/** The earliest eligible crew for a piece of work, with the reasons.
    Starts are tried on the half hour; `windowsOnly` keeps to the customer arrival windows. */
export function suggest(
  s: State,
  trade: Trade,
  minutes: number,
  from: { day: number; min: number },
  opts: { prefer?: ID; windowsOnly?: boolean; ignore?: ID; horizon?: number; exclude?: { staffId: ID; day: number; start: number } } = {},
): Slot | null {
  const horizon = opts.horizon ?? HORIZON;
  const crew = engineers(s).filter((p) => eligible(p, trade));
  for (let day = from.day; day <= from.day + horizon; day++) {
    const starts = opts.windowsOnly ? WINDOWS.map((w) => w[0]) : Array.from({ length: 19 }, (_, i) => 480 + i * 30);
    for (const start of starts) {
      if (day === from.day && start < from.min) continue;
      const end = start + minutes;
      const free = crew.filter((p) => {
        if (opts.exclude && opts.exclude.staffId === p.id && opts.exclude.day === day && opts.exclude.start === start) return false;
        return fits(s, p.id, trade, day, start, end, opts.ignore).ok;
      });
      if (!free.length) continue;
      // The preferred person first, then whoever has the lighter day.
      const load = (p: Staff) => dayVisits(s, p.id, day, opts.ignore).reduce((t, v) => t + (v.end - v.start), 0);
      free.sort((a, b) => Number(b.id === opts.prefer) - Number(a.id === opts.prefer) || load(a) - load(b) || a.name.localeCompare(b.name));
      const p = free[0];
      const first = p.name.split(" ")[0];
      const before = dayVisits(s, p.id, day, opts.ignore).filter((v) => v.end <= start).pop();
      const why = [
        `${first} holds the ${TRADE_LABEL[trade].toLowerCase()} skill and is on shift ${hhmm(p.shift[0])} to ${hhmm(p.shift[1])}.`,
        before ? `Previous visit ends ${hhmm(before.end)}, which leaves ${start - before.end} minutes to travel.` : `Nothing booked before ${hhmm(start)} that day.`,
        free.length > 1 ? `${free.length} crews could take it; ${first} has the lighter day.` : `No other ${TRADE_LABEL[trade].toLowerCase()} crew is free in this window.`,
      ];
      if (opts.prefer === p.id) why.push(`${first} already knows this job.`);
      return { staffId: p.id, day, start, end, why };
    }
  }
  return null;
}

/** Share of the next three days' hours already booked for a trade, travel included. */
export function capacity(s: State, trade: Trade, fromDay: number, days = 3) {
  const crew = engineers(s).filter((p) => eligible(p, trade));
  let available = 0;
  let booked = 0;
  for (let day = fromDay; day < fromDay + days; day++) {
    for (const p of crew) {
      if (p.off[day]) continue;
      available += p.shift[1] - p.shift[0];
      booked += dayVisits(s, p.id, day).reduce((t, v) => t + (v.end - v.start) + TRAVEL, 0);
    }
  }
  const used = available ? Math.min(1, booked / available) : 1;
  const next = suggest(s, trade, 120, { day: fromDay, min: 480 }, { windowsOnly: true, horizon: 6 });
  return { trade, crews: crew.length, available, booked, used, full: used >= 0.8, next };
}
