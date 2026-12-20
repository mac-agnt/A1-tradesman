import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Btn, Card, Chip, Empty, IconBtn, Menu, PageHead, SectionHead } from "../../../components/ui";
import { acceptQuote, approveAction, followUpQuote, loseQuote } from "../../../a1/actions";
import { dateShort, euro, pct, span, when, windowLabel } from "../../../a1/format";
import { openA1, useNav, type Params } from "../../../a1/nav";
import { TRADE_LABEL } from "../../../a1/schedule";
import {
  actionOf, canApprove, capacities, CHANNEL_LABEL, cohort, COHORT, isLive, jobOf, leadOf, lostReasons, METHOD_LABEL, quoteOf, quoteQueue,
  responseTimes, spendAdvice, STAGE_LABEL, staffName, type Cohort, type CohortFilter, type Stage,
} from "../../../a1/selectors";
import { useA1 } from "../../../a1/store";
import type { Campaign, Channel, ID, Invoice, Job, Lead, Method, Quote, State } from "../../../a1/types";
import { JobStatusChip, Note, RefLink } from "./shared";
import "../../../styles/a1-sales.css";

/* Sales & Marketing: where the marketing money went, traced from spend to campaign to unique
   lead to quote to accepted work to invoice to direct costs, and whether the crews could take
   more. Every figure is worked out from the store on render through cohort() and its siblings. */

const CHANNELS: Channel[] = ["google", "meta", "organic", "referral", "unknown"];
const STAGES: Stage[] = ["leads", "qualified", "quotes", "wins", "invoiced"];
const METHODS = Object.keys(METHOD_LABEL) as Method[];
const LOST_REASONS = ["Price", "Timing", "Went elsewhere", "No response", "Out of scope"];
const PER = 10;

type SetNav = (patch: Params) => void;
type View = { s: State; sel: Cohort; label: string; nav: Params; setNav: SetNav };

const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
/** "Tomorrow 12:00" inside a sentence: only the relative day words lose their capital. */
const soft = (t: string) => (/^(Today|Tomorrow|Yesterday)/.test(t) ? lower(t) : t);
/** A source name inside a sentence: names keep their capitals. */
const inText = (label: string) => (label === "All sources" ? "all sources" : label);
const days = (n: number) => (n === 1 ? "1 day" : n + " days");
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
const answered = (mins: number) => (mins === 0 ? "At once" : span(mins));
const campaignOf = (s: State, id: ID) => s.campaigns.find((c) => c.id === id);
/** "Google Ads: plumbing" under the Google Ads row reads "Plumbing". */
const shortName = (c: Campaign) => {
  const tail = c.name.includes(": ") ? c.name.split(": ")[1] : c.name;
  return tail.charAt(0).toUpperCase() + tail.slice(1);
};
const jump = (id: string, block: ScrollLogicalPosition = "start") => document.getElementById(id)?.scrollIntoView({ block });

export function Sales() {
  const s = useA1();
  const [nav, setNav] = useNav("Sales");

  const campaign = s.campaigns.find((c) => c.id === nav.campaignId);
  const channel = !campaign && CHANNELS.includes(nav.channel as Channel) ? (nav.channel as Channel) : undefined;
  const filter: CohortFilter = campaign ? { campaignId: campaign.id } : channel ? { channel } : {};
  const label = campaign ? campaign.name : channel ? CHANNEL_LABEL[channel] : "All sources";

  // A deep link lands on the record it names.
  useEffect(() => {
    if (nav.quoteId) jump("a1s-q-" + nav.quoteId, "center");
    else if (nav.leadId) jump("a1s-l-" + nav.leadId, "center");
    else if (nav.stage) jump("a1s-funnel");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nav.quoteId, nav.leadId]);

  if (s.role !== "eugene") {
    return (
      <div className="ui-page a1s">
        <PageHead title="Sales & Marketing" sub="Not part of this view." />
        <Card>
          <Empty
            title="Sales figures are for the commercial lead and managing director"
            sub={s.role === "duty" ? "The duty view covers calls, dispatch and jobs. Spend, quotes and margins are kept to the commercial review." : "The crew view shows your own work only."}
          />
        </Card>
      </div>
    );
  }

  const all = cohort(s);
  const sel = cohort(s, filter);
  const from = dateShort(s.baseDate, COHORT.from);
  const to = dateShort(s.baseDate, COHORT.to);
  const period = `Enquiries that arrived from ${from} to ${to}`;
  const view: View = { s, sel, label, nav, setNav };

  return (
    <div className="ui-page a1s">
      <PageHead
        title="Sales & Marketing"
        sub={`${period}. All sources: ${all.show.spend} spend, ${all.leads.length} unique leads, ${all.wins.length} won, ${all.show.booked} booked.`}
      />

      <Sources s={s} all={all} campaign={campaign} channel={channel} period={period} setNav={setNav} />
      <Arrivals {...view} campaign={campaign} channel={channel} />

      <div id="a1s-funnel" className="a1s-anchor" />
      <SectionHead title="From spend to invoice" meta={`${label}, ${from} to ${to}. Pick a stage to see the records behind it.`} />
      <Funnel {...view} />
      <Records {...view} />

      <Queue {...view} />

      <SectionHead title="Lost quotes and speed of answer" meta={label} />
      <div className="ui-grid is-2">
        <Lost {...view} />
        <Response {...view} />
      </div>

      <Capacity {...view} campaign={campaign} />
    </div>
  );
}

/* ── 1. channel comparison ─────────────────────────────────────────────── */

type CellKey = "spend" | "leads" | "qual" | "quotes" | "won" | "booked" | "cpl" | "cac" | "wr" | "roas" | "inv" | "iret" | "gp";
const HEAD: Record<CellKey, string> = {
  spend: "Spend", leads: "Unique leads", qual: "Qualified", quotes: "Quotes", won: "Won", booked: "Booked value", cpl: "Cost per lead",
  cac: "Cost per customer", wr: "Quote win rate", roas: "Booked against spend", inv: "Invoiced", iret: "Invoiced against spend", gp: "Gross profit",
};
/** On a mid-width page these sit as a second line under the figure they explain. */
const UNIT: Partial<Record<CellKey, string>> = { cpl: "per lead", cac: "per customer", wr: "of quotes", roas: "spend", iret: "spend", gp: "gross profit" };
const ORDER: CellKey[] = ["spend", "leads", "qual", "quotes", "won", "booked", "cpl", "cac", "wr", "roas", "inv", "iret", "gp"];

function cellsOf(c: Cohort): Record<CellKey, { v: ReactNode; text?: boolean; na?: boolean }> {
  const na = !c.spend;
  return {
    spend: { v: na ? "No spend" : c.show.spend, text: na },
    leads: { v: c.leads.length },
    qual: { v: c.qualified.length },
    quotes: { v: c.quotes.length },
    won: { v: c.wins.length },
    booked: { v: c.show.booked },
    cpl: { v: c.show.costPerLead, text: na, na },
    cac: { v: c.show.acquisitionCost, text: na || !c.wins.length, na },
    wr: { v: c.quotes.length ? c.show.winRate : "No quotes", text: !c.quotes.length },
    roas: { v: c.show.roas, text: na, na },
    inv: { v: c.show.invoiced },
    iret: { v: c.show.invoicedReturn, text: na, na },
    gp: { v: c.show.grossProfit },
  };
}

type SourceRow = { key: string; kind: "all" | "channel" | "campaign"; name: string; sub?: string; c: Cohort; on: boolean; pick: () => void };

function Sources({ s, all, campaign, channel, period, setNav }: { s: State; all: Cohort; campaign?: Campaign; channel?: Channel; period: string; setNav: SetNav }) {
  const pick = (p: { channel?: Channel; campaignId?: ID }) => setNav({ channel: p.channel, campaignId: p.campaignId, pg: 0, reason: undefined, slow: undefined });
  const rows: SourceRow[] = [{ key: "all", kind: "all", name: "All sources", sub: `${s.campaigns.length} sources together`, c: all, on: !campaign && !channel, pick: () => pick({}) }];
  for (const ch of CHANNELS) {
    const camps = s.campaigns.filter((c) => c.channel === ch);
    if (!camps.length) continue;
    const single = camps.length === 1;
    rows.push({
      key: ch, kind: "channel", name: CHANNEL_LABEL[ch], sub: single ? camps[0].name : `${camps.length} campaigns`, c: cohort(s, { channel: ch }),
      on: channel === ch || (single && campaign?.id === camps[0].id), pick: () => pick({ channel: ch }),
    });
    if (!single) camps.forEach((c) => rows.push({ key: c.id, kind: "campaign", name: shortName(c), c: cohort(s, { campaignId: c.id }), on: campaign?.id === c.id, pick: () => pick({ campaignId: c.id }) }));
  }
  return (
    <Card pad={false} title="Where the marketing money went" meta={`${period}. Select a row to trace it below.`}>
      <div className="a1s-src" role="table" aria-label="Sources compared">
        <div className="a1s-row is-head" role="row">
          <div className="a1s-name" role="columnheader">Source</div>
          {ORDER.map((k) => (
            <div key={k} role="columnheader" className={"a1s-c is-" + k + (UNIT[k] ? " is-sub" : "")}>{HEAD[k]}</div>
          ))}
        </div>
        {rows.map((r) => {
          const cells = cellsOf(r.c);
          return (
            <div key={r.key} role="row" className={"a1s-row is-" + r.kind + (r.on ? " is-on" : "")} onClick={r.pick}>
              <div className="a1s-name" role="cell">
                <button type="button" aria-pressed={r.on} onClick={(e) => { e.stopPropagation(); r.pick(); }}>{r.name}</button>
                {r.on ? <Chip tone="accent">Selected</Chip> : r.sub && <small>{r.sub}</small>}
                {!r.on && <i className="a1s-hint">Select for all {ORDER.length} figures</i>}
              </div>
              {ORDER.map((k) => (
                <div key={k} role="cell" className={"a1s-c is-" + k + (UNIT[k] ? " is-sub" : "") + (cells[k].text ? " is-text" : "") + (cells[k].na ? " is-na" : "")}>
                  <b>{cells[k].v}</b>
                  {UNIT[k] && <i className="a1s-u">{UNIT[k]}</i>}
                  <i className="a1s-l">{HEAD[k]}</i>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <p className="a1s-foot">
        Two different returns are shown. <b>Booked against spend</b> is the value of accepted quotes divided by ad spend. <b>Invoiced against spend</b> counts only work
        already invoiced, so it trails booked value. Gross profit is invoiced revenue less the direct cost of labour and parts on those jobs.
      </p>
    </Card>
  );
}

/* ── 2. how enquiries arrived is not where they came from ──────────────── */

function Bar({ value, max, tone }: { value: number; max: number; tone?: "warn" }) {
  return <span className="a1s-bar-box" aria-hidden="true"><span className={"a1s-bar" + (tone ? " is-" + tone : "")} style={{ width: (max ? (value / max) * 100 : 0) + "%" }} /></span>;
}

function Arrivals({ s, sel, label, setNav, campaign, channel }: View & { campaign?: Campaign; channel?: Channel }) {
  // Sources inside the selection: channels for everything, campaigns inside a channel.
  const sources = campaign || channel
    ? sel.campaigns.map((c) => ({ key: c.id, name: c.name, leads: sel.leads.filter((l) => l.campaignId === c.id), pick: () => setNav({ campaignId: c.id, channel: undefined, pg: 0 }) }))
    : CHANNELS.map((ch) => ({ key: ch, name: CHANNEL_LABEL[ch], leads: sel.leads.filter((l) => l.channel === ch), pick: () => setNav({ channel: ch, campaignId: undefined, pg: 0 }) }));
  const methods = METHODS.map((m) => ({ method: m, leads: sel.leads.filter((l) => l.method === m) }));
  const maxS = Math.max(0, ...sources.map((x) => x.leads.length));
  const maxM = Math.max(0, ...methods.map((x) => x.leads.length));
  const split = (leads: Lead[]) => sources.map((src) => ({ name: src.name, n: leads.filter((l) => src.leads.includes(l)).length })).filter((x) => x.n).map((x) => `${x.name} ${x.n}`).join(", ");
  const paidPhone = sel.leads.filter((l) => l.method === "phone" && (campaignOf(s, l.campaignId)?.spend ?? 0) > 0).length;
  return (
    <Card className="a1s-gap" title="How they got in touch is not where they came from" meta={label}>
      <p className="a1s-count">
        <b>{sel.rows.length}</b> {plural(sel.rows.length, "enquiry", "enquiries")}, <b>{sel.duplicates.length}</b> {plural(sel.duplicates.length, "repeat", "repeats")},{" "}
        <b>{sel.leads.length}</b> unique. A repeat is a second enquiry from someone already counted, so it is left out of unique leads.
      </p>
      <div className="a1s-two">
        <div>
          <h4>Acquisition source: what brought them</h4>
          <ul className="a1s-bars">
            {sources.map((x) => (
              <li key={x.key}>
                <button type="button" className="a1s-br" onClick={x.pick} disabled={sources.length === 1} aria-label={`${x.name}: ${x.leads.length} unique leads. Select this source.`}>
                  <span className="a1s-br-l">{x.name}</span>
                  <Bar value={x.leads.length} max={maxS} />
                  <span className="a1s-n">{x.leads.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Enquiry method: how they reached us</h4>
          <ul className="a1s-bars">
            {methods.map((x) => (
              <li key={x.method}>
                <button type="button" className="a1s-br" disabled={!x.leads.length} aria-label={`${METHOD_LABEL[x.method]}: ${x.leads.length} unique leads. List them.`}
                  onClick={() => { setNav({ stage: "leads", method: x.method, pg: 0, leadId: undefined }); jump("a1s-funnel"); }}>
                  <span className="a1s-br-l">{METHOD_LABEL[x.method]}</span>
                  <Bar value={x.leads.length} max={maxM} />
                  <span className="a1s-n">{x.leads.length}</span>
                </button>
                {sources.length > 1 && x.leads.length > 0 && <small>{split(x.leads)}</small>}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="a1s-foot is-in">
        {paidPhone
          ? `${paidPhone} of these unique leads rang after clicking a paid ad. They count under the ad that brought them, with phone recorded only as the way they got in touch.`
          : "Phone, web form, email and WhatsApp are ways of getting in touch. The source is whatever brought the customer to us in the first place."}
      </p>
    </Card>
  );
}

/* ── 3. the funnel and the records behind each stage ───────────────────── */

function Funnel({ sel, label, nav, setNav }: View) {
  const n: Record<Stage, number> = { leads: sel.leads.length, qualified: sel.qualified.length, quotes: sel.quotes.length, wins: sel.wins.length, invoiced: sel.invoices.length };
  const prev: Record<Stage, [number, string] | null> = { leads: null, qualified: [n.leads, "of leads"], quotes: [n.qualified, "of qualified"], wins: [n.quotes, "of quotes"], invoiced: [n.wins, "of won"] };
  const money: Partial<Record<Stage, string>> = {
    leads: sel.spend ? `${sel.show.costPerLead} per lead` : `${sel.duplicates.length} ${plural(sel.duplicates.length, "repeat", "repeats")} left out`,
    wins: `${sel.show.booked} booked`,
    invoiced: `${sel.show.invoiced} invoiced`,
  };
  return (
    <Card pad={false}>
      <div className="a1s-fun" role="group" aria-label={`Funnel for ${label}`}>
        <div className="a1s-end">
          <span className="a1s-step-l">Ad spend</span>
          <b className={"a1s-step-n" + (sel.spend ? "" : " is-text")}>{sel.spend ? sel.show.spend : "No spend"}</b>
          <span className="a1s-step-s">{label}</span>
        </div>
        {STAGES.map((st) => {
          const p = prev[st];
          const on = nav.stage === st;
          return (
            <button key={st} type="button" className={"a1s-step" + (on ? " is-on" : "")} aria-pressed={on}
              onClick={() => setNav({ stage: on ? undefined : st, pg: 0, method: undefined, leadId: undefined })}>
              <span className="a1s-step-l">{STAGE_LABEL[st]}</span>
              <b className="a1s-step-n">{n[st]}</b>
              <span className="a1s-step-s">{p && p[0] ? `${pct(n[st] / p[0])} ${p[1]}` : p ? "None yet" : "Repeats removed"}</span>
              {money[st] && <span className="a1s-step-s">{money[st]}</span>}
              <span className="a1s-step-bar" aria-hidden="true"><span style={{ width: (n.leads ? (n[st] / n.leads) * 100 : 0) + "%" }} /></span>
            </button>
          );
        })}
        <div className="a1s-end">
          <span className="a1s-step-l">Gross profit on invoiced work</span>
          <b className="a1s-step-n">{sel.show.grossProfit}</b>
          <span className="a1s-step-s">{sel.invoices.length ? `after ${euro(sel.costs)} direct costs` : "Nothing invoiced yet"}</span>
          {sel.spend > 0 && <span className="a1s-step-s">Invoiced {sel.show.invoicedReturn} spend, booked {sel.show.roas}</span>}
        </div>
      </div>
    </Card>
  );
}

type Col<T> = { label: string; cls?: string; render: (row: T) => ReactNode };
function Table<T>({ cols, rows, keyOf, widths, label, rowId, selected }: {
  cols: Col<T>[]; rows: T[]; keyOf: (r: T) => string; widths: string; label: string; rowId?: (r: T) => string; selected?: (r: T) => boolean;
}) {
  return (
    <div className="ui-table a1s-t" role="table" aria-label={label} style={{ "--cols": widths } as CSSProperties}>
      <div className="ui-tr is-head" role="row">
        {cols.map((c) => <div key={c.label} role="columnheader" className={"ui-td " + (c.cls || "")}>{c.label}</div>)}
      </div>
      {rows.map((r, i) => (
        <div key={keyOf(r)} id={rowId?.(r)} role="row" className={"ui-tr" + (selected?.(r) ? " is-selected" : "")} style={{ "--i": i } as CSSProperties}>
          {cols.map((c) => (
            <div key={c.label} role="cell" className={"ui-td " + (c.cls || "")}>
              <i className="a1s-l">{c.label}</i>
              {c.render(r)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
const Two = ({ a, b }: { a: ReactNode; b: ReactNode }) => <span className="a1s-who"><b>{a}</b><small>{b}</small></span>;

function Records({ s, sel, label, nav, setNav }: View) {
  const stage = STAGES.includes(nav.stage as Stage) ? (nav.stage as Stage) : nav.leadId ? "leads" : undefined;
  if (!stage) return null;
  const focus = stage === "leads" ? leadOf(s, nav.leadId as ID | undefined) : undefined;
  const method = METHODS.includes(nav.method as Method) && (stage === "leads" || stage === "qualified") ? (nav.method as Method) : undefined;
  const repeats = stage === "leads" && (nav.repeats === undefined ? !!focus?.duplicateOf : !!nav.repeats);

  let total = 0;
  let shown = -1;
  let noun: [string, string] = ["record", "records"];
  let body: (from: number) => ReactNode = () => null;
  let extra: ReactNode = null;
  let focusAt = -1;
  let tail = "";
  let of = "";

  if (stage === "leads" || stage === "qualified") {
    const base = stage === "leads" ? sel.leads : sel.qualified;
    const rows = base.map((lead) => ({ lead, repeat: false }))
      .concat(repeats ? sel.duplicates.map((lead) => ({ lead, repeat: true })) : [])
      .filter((r) => !method || r.lead.method === method)
      .sort((a, b) => b.lead.day - a.lead.day || a.lead.id.localeCompare(b.lead.id));
    total = rows.length;
    noun = stage === "leads" ? ["lead", "leads"] : ["qualified lead", "qualified leads"];
    const extraRows = rows.filter((r) => r.repeat).length;
    shown = total - extraRows;
    of = method ? `${shown} of ` : "";
    if (method) shown = base.length;
    tail = (method ? `, by ${lower(METHOD_LABEL[method])}` : "") + (extraRows ? `, plus ${extraRows} ${plural(extraRows, "repeat", "repeats")} not counted` : "");
    focusAt = focus ? rows.findIndex((r) => r.lead.id === focus.id) : -1;
    const times = (id: ID) => sel.duplicates.filter((d) => d.duplicateOf === id).length;
    const cols: Col<(typeof rows)[number]>[] = [
      { label: "Lead", render: (r) => <Two a={r.lead.name} b={`${r.lead.id}, ${r.lead.area}`} /> },
      { label: "Trade", render: (r) => TRADE_LABEL[r.lead.trade] },
      { label: "Arrived", cls: "a1s-mono", render: (r) => dateShort(s.baseDate, r.lead.day) },
      { label: "Method", render: (r) => METHOD_LABEL[r.lead.method] },
      { label: "Campaign", render: (r) => campaignOf(s, r.lead.campaignId)?.name || r.lead.campaignId },
      { label: "First response", render: (r) => <span className="a1s-inline"><span className="a1s-mono">{answered(r.lead.responseMins)}</span>{r.lead.responseMins > 60 && <Chip tone="warn">Slow</Chip>}</span> },
      {
        label: "Status", cls: "is-wide", render: (r) => (
          <span className="a1s-inline">
            {r.repeat ? <Chip tone="neutral">Repeat, not counted</Chip> : <Chip tone={r.lead.qualified ? "ok" : "neutral"}>{r.lead.qualified ? "Qualified" : "Not qualified"}</Chip>}
            {!r.repeat && times(r.lead.id) > 0 && <Chip tone="info">Enquired {times(r.lead.id) + 1} times</Chip>}
          </span>
        ),
      },
    ];
    body = (from) => <Table cols={cols} rows={rows.slice(from, from + PER)} keyOf={(r) => r.lead.id} label={STAGE_LABEL[stage]} rowId={(r) => "a1s-l-" + r.lead.id}
      selected={(r) => r.lead.id === nav.leadId} widths="minmax(0,1.5fr) minmax(0,1fr) 72px 84px minmax(0,1.4fr) 128px minmax(0,1.5fr)" />;
    extra = (
      <>
        {method && <Btn size="sm" variant="secondary" onClick={() => setNav({ method: undefined, pg: 0 })}>{METHOD_LABEL[method]} only: show all methods</Btn>}
        {stage === "leads" && sel.duplicates.length > 0 && (
          <Btn size="sm" on={repeats} aria-pressed={repeats} onClick={() => setNav({ repeats: !repeats, pg: 0 })}>
            {repeats ? "Hide" : "Show"} {sel.duplicates.length} {plural(sel.duplicates.length, "repeat", "repeats")}
          </Btn>
        )}
      </>
    );
  } else if (stage === "quotes") {
    const rows = sel.quotes.slice().sort((a, b) => b.sentDay - a.sentDay || a.id.localeCompare(b.id));
    total = rows.length;
    noun = ["quote", "quotes"];
    const cols: Col<Quote>[] = [
      {
        label: "Quote", cls: "a1s-mono", render: (q) => q.status === "sent"
          ? <button type="button" className="a1-link" onClick={() => { setNav({ quoteId: q.id }); jump("a1s-q-" + q.id, "center"); }}>{q.id}</button>
          : q.id,
      },
      { label: "Customer", render: (q) => <Two a={q.name} b={q.area} /> },
      { label: "For", cls: "is-wide", render: (q) => q.title },
      { label: "Value", cls: "is-num", render: (q) => euro(q.value) },
      { label: "Sent", cls: "a1s-mono", render: (q) => dateShort(s.baseDate, q.sentDay) },
      { label: "Status", cls: "is-wide", render: (q) => q.status === "accepted" ? <Chip tone="ok">Won</Chip> : q.status === "lost" ? <Chip tone="bad">Lost: {lower(q.lostReason || "Not recorded")}</Chip> : <Chip tone="neutral">Open</Chip> },
    ];
    body = (from) => <Table cols={cols} rows={rows.slice(from, from + PER)} keyOf={(q) => q.id} label="Quotes sent" widths="76px minmax(0,1.2fr) minmax(0,2fr) 84px 72px minmax(0,1.3fr)" />;
  } else if (stage === "wins") {
    const rows = sel.wins.slice().sort((a, b) => b.sentDay - a.sentDay || a.id.localeCompare(b.id)).map((quote) => ({ quote, job: jobOf(s, quote.jobId) }));
    total = rows.length;
    noun = ["won quote", "won quotes"];
    const cols: Col<(typeof rows)[number]>[] = [
      { label: "Quote", cls: "a1s-mono", render: (r) => r.quote.id },
      { label: "Customer", render: (r) => <Two a={r.quote.name} b={r.quote.area} /> },
      { label: "Became job", cls: "is-wide", render: (r) => r.job ? <RefLink s={s} r={{ type: "job", id: r.job.id }} /> : "No job on record" },
      { label: "Job status", render: (r) => r.job ? <JobStatusChip status={r.job.status} /> : null },
      { label: "Booked value", cls: "is-num", render: (r) => euro(r.quote.value) },
    ];
    body = (from) => <Table cols={cols} rows={rows.slice(from, from + PER)} keyOf={(r) => r.quote.id} label="Won work" widths="76px minmax(0,1.2fr) minmax(0,2.4fr) minmax(0,1.3fr) 104px" />;
  } else {
    const rows = sel.invoices.slice().sort((a, b) => b.amount - a.amount || a.id.localeCompare(b.id)).map((invoice) => ({ invoice, job: jobOf(s, invoice.jobId) }));
    total = rows.length;
    noun = ["invoice", "invoices"];
    const cols: Col<{ invoice: Invoice; job?: Job }>[] = [
      { label: "Job", cls: "is-wide", render: (r) => <RefLink s={s} r={{ type: "job", id: r.invoice.jobId }} /> },
      { label: "Invoice", render: (r) => <span className="a1s-inline"><span className="a1s-mono">{r.invoice.id}</span><Chip tone="ok">{r.invoice.status === "paid" ? "Paid" : "Issued"}</Chip></span> },
      { label: "Invoiced", cls: "is-num", render: (r) => euro(r.invoice.amount) },
      { label: "Direct cost", cls: "is-num", render: (r) => euro(r.invoice.directCost) },
      { label: "Gross profit", cls: "is-num", render: (r) => euro(r.invoice.amount - r.invoice.directCost) },
    ];
    body = (from) => <Table cols={cols} rows={rows.slice(from, from + PER)} keyOf={(r) => r.invoice.id} label="Invoiced work" widths="minmax(0,2.6fr) minmax(0,1.3fr) 96px 96px 104px" />;
  }

  const pages = Math.max(1, Math.ceil(total / PER));
  // With no page chosen, open on the page holding the lead that was asked for.
  const pg = Math.min(pages - 1, Math.max(0, typeof nav.pg === "number" ? nav.pg : focusAt >= 0 ? Math.floor(focusAt / PER) : 0));
  const start = pg * PER;
  const turn = (to: number) => setNav({ pg: to });
  const outside = nav.leadId && stage === "leads" && focusAt < 0 ? leadOf(s, nav.leadId as ID) : undefined;

  return (
    <Card pad={false} className="a1s-gap"
      title={`${STAGE_LABEL[stage]}: ${of}${shown < 0 ? total : shown} ${plural(shown < 0 ? total : shown, noun[0], noun[1])}${tail}`}
      meta={stage === "invoiced" ? `${label}. Open a job to see its invoice, labour and parts.` : stage === "wins" ? `${label}. Each won quote links to the job it became.` : label}
      actions={extra}>
      {outside && (
        <div className="a1s-pad">
          <Note title={`${outside.id} ${outside.name} is not in this list`}>
            {outside.day > COHORT.to
              ? `Arrived on ${dateShort(s.baseDate, outside.day)} by ${lower(METHOD_LABEL[outside.method])} from ${campaignOf(s, outside.campaignId)?.name || "an unknown source"}. That is after this period ends, so it is not in the figures yet.`
              : `It came from ${campaignOf(s, outside.campaignId)?.name || "another source"}, ${outside.duplicateOf ? "as a repeat enquiry. Show repeats to see it." : "which is outside the current selection."}`}
          </Note>
        </div>
      )}
      {total ? body(start) : <Empty title={`No ${noun[1]} for ${label}`} sub="Nothing reached this stage in the period." />}
      {total > PER && (
        <div className="a1s-pager">
          <span className="a1s-mono">{start + 1} to {Math.min(total, start + PER)} of {total}</span>
          <Btn size="sm" disabled={pg === 0} onClick={() => turn(pg - 1)}>Previous</Btn>
          <Btn size="sm" disabled={pg >= pages - 1} onClick={() => turn(pg + 1)}>Next</Btn>
        </div>
      )}
    </Card>
  );
}

/* ── 4. quote follow-up queue ──────────────────────────────────────────── */

const Dots = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
);

function Queue({ s, sel, label, nav, setNav }: View) {
  const [losing, setLosing] = useState<{ id: ID; reason: string } | null>(null);
  const inSel = new Set(sel.campaigns.map((c) => c.id));
  const queue = quoteQueue(s);
  const rows = queue.filter((x) => inSel.has(x.quote.campaignId) || x.quote.id === nav.quoteId);
  // Quotes closed from this page in this visit stay on show with what happened to them.
  const recentIds = typeof nav.recent === "string" ? nav.recent.split(",").filter(Boolean) : [];
  const recent = recentIds.map((id) => quoteOf(s, id)).filter((q): q is Quote => !!q && q.status !== "sent");
  const closed = nav.quoteId && !recentIds.includes(String(nav.quoteId)) ? quoteOf(s, nav.quoteId as ID) : undefined;
  const remember = (id: ID) => setNav({ recent: [...recentIds.filter((x) => x !== id), id].join(","), quoteId: undefined });
  const value = rows.reduce((t, x) => t + x.quote.value, 0);
  const stale = rows.filter((x) => x.stale).length;

  return (
    <>
      <SectionHead title="Quotes to follow up"
        meta={rows.length ? `${rows.length} open for ${inText(label)}, worth ${euro(value)}. ${stale ? `${stale} stale: no contact in a week or more.` : "None stale."} Quietest first.` : label} />
      <Card pad={false}>
        {closed && closed.status !== "sent" && (
          <div className="a1s-pad">
            <Note title={`${closed.id} ${closed.name} is no longer open`}>
              {closed.status === "accepted" ? "It was accepted" : `It was marked lost: ${lower(closed.lostReason || "no reason recorded")}`}.{" "}
              {closed.jobId && <RefLink s={s} r={{ type: "job", id: closed.jobId }} />}
            </Note>
          </div>
        )}
        <ul className="a1s-queue">
          {recent.map((q) => <Outcome key={q.id} s={s} q={q} />)}
          {rows.map(({ quote: q, age, quiet, stale: old, task }) => {
            const open = task?.status === "open";
            const lose = losing?.id === q.id ? losing : null;
            const accept = () => { if (acceptQuote(q.id)) remember(q.id); };
            return (
              <li key={q.id} id={"a1s-q-" + q.id} className={"a1s-q" + (nav.quoteId === q.id ? " is-on" : "")}>
                <div className="a1s-q-who">
                  <b>{q.name}, {q.area}</b>
                  <span>{q.title}</span>
                  <small><span className="a1s-mono">{q.id}</span> from {campaignOf(s, q.campaignId)?.name || "an unknown source"}</small>
                </div>
                <div className="a1s-q-val"><i className="a1s-l">Value</i><span className="a1s-mono">{euro(q.value)}</span></div>
                <div className="a1s-q-time">
                  <span>Sent {days(age)} ago</span>
                  <span className="a1s-inline">{quiet ? `Last contact ${days(quiet)} ago` : "In contact today"}{old && <Chip tone="warn">Stale</Chip>}</span>
                </div>
                <div className="a1s-q-task">
                  {open ? `Follow-up with ${staffName(s, task.assigneeId)}, due ${soft(when(s.baseDate, task.due, s.clock))}` : task ? "Follow-up call done" : "No follow-up booked"}
                </div>
                {lose ? (
                  <form className="a1s-lose" onSubmit={(e) => { e.preventDefault(); loseQuote(q.id, lose.reason); remember(q.id); setLosing(null); }}>
                    <label className="a1-label">Why was it lost
                      <select className="a1-select" value={lose.reason} onChange={(e) => setLosing({ id: q.id, reason: e.target.value })}>
                        {LOST_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </label>
                    <Btn size="sm" variant="danger" type="submit">Mark lost</Btn>
                    <Btn size="sm" variant="ghost" onClick={() => setLosing(null)}>Cancel</Btn>
                  </form>
                ) : (
                  <div className="a1s-q-act">
                    {task
                      ? <Btn size="sm" variant="primary" onClick={accept}>Mark accepted</Btn>
                      : <Btn size="sm" variant="primary" onClick={() => followUpQuote(q.id)}>Follow up</Btn>}
                    <Menu align="end" label={`More for ${q.id}`}
                      trigger={(isOpen, toggle) => <IconBtn label={`More for ${q.id}`} aria-expanded={isOpen} onClick={toggle}><Dots /></IconBtn>}
                      items={[
                        ...(task ? [] : [{ label: "Mark accepted", onSelect: accept }]),
                        { label: "Mark lost", danger: true, onSelect: () => setLosing({ id: q.id, reason: LOST_REASONS[0] }) },
                        "divider" as const,
                        { label: "Show the enquiry", onSelect: () => { setNav({ stage: "leads", leadId: q.leadId, quoteId: undefined, method: undefined, repeats: undefined, pg: undefined }); jump("a1s-funnel"); } },
                      ]} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {!rows.length && !recent.length && <Empty title={`No open quotes for ${inText(label)}`} sub="Every quote from this source has been won or lost." />}
      </Card>
    </>
  );
}

/** A quote closed from the queue: what happened, with the records it made and what it moved above. */
function Outcome({ s, q }: { s: State; q: Quote }) {
  const camp = campaignOf(s, q.campaignId);
  const c = cohort(s, { campaignId: q.campaignId });
  const job = jobOf(s, q.jobId);
  const won = q.status === "accepted";
  const counted = won ? c.wins.some((w) => w.id === q.id) : c.lost.some((w) => w.id === q.id);
  const sameReason = c.lost.filter((x) => x.lostReason === q.lostReason).length;
  return (
    <li id={"a1s-q-" + q.id} className={"a1s-q is-done" + (won ? " is-won" : "")} role="status">
      <div className="a1s-q-who">
        <b>{q.name}, {q.area}</b>
        <span>{q.title}</span>
        <small><span className="a1s-mono">{q.id}</span> from {camp?.name || "an unknown source"}</small>
      </div>
      <div className="a1s-q-val"><i className="a1s-l">Value</i><span className="a1s-mono">{euro(q.value)}</span></div>
      <div className="a1s-q-res">
        <span className="a1s-inline">
          <Chip tone={won ? "ok" : "bad"}>{won ? "Accepted" : `Lost: ${lower(q.lostReason || "Not recorded")}`}</Chip>
          {won && job && <>One job made: <RefLink s={s} r={{ type: "job", id: job.id }} /></>}
        </span>
        {won && job && <span className="a1s-inline"><JobStatusChip status={job.status} /> in dispatch</span>}
        <span>
          {!counted
            ? "This enquiry falls outside the period, so the figures above do not move."
            : won
              ? `${camp?.name} now reads ${c.wins.length} won and ${c.show.booked} booked, up ${euro(q.value)}. Win rate ${c.show.winRate}.`
              : `${camp?.name} now has ${c.lost.length} lost ${plural(c.lost.length, "quote", "quotes")}, ${sameReason} for this reason. Win rate ${c.show.winRate}.`}
        </span>
      </div>
      {won && job && <div className="a1s-q-act"><Btn size="sm" onClick={() => openA1("Dispatch", { jobId: job.id })}>Open in dispatch</Btn></div>}
    </li>
  );
}

/* ── 5. why quotes are lost, and how fast we answer ────────────────────── */

function Lost({ s, sel, label, nav, setNav }: View) {
  const reasons = lostReasons(sel);
  const max = Math.max(0, ...reasons.map((r) => r.quotes.length));
  return (
    <Card title="Why quotes are lost" meta={`${sel.lost.length} lost of ${sel.quotes.length} sent. Select a reason to list its quotes.`}>
      {!reasons.length && <p className="a1-quiet">No lost quotes recorded for {inText(label)} in this period.</p>}
      <ul className="a1s-bars">
        {reasons.map((r) => {
          const on = nav.reason === r.reason;
          return (
            <li key={r.reason}>
              <button type="button" className="a1s-br" aria-expanded={on} onClick={() => setNav({ reason: on ? undefined : r.reason })}>
                <span className="a1s-br-l">{r.reason}</span>
                <Bar value={r.quotes.length} max={max} />
                <span className="a1s-n">{r.quotes.length}</span>
              </button>
              {on && (
                <ul className="a1s-sub">
                  {r.quotes.map((q) => (
                    <li key={q.id}>
                      <span><span className="a1s-mono">{q.id}</span> {q.name}, {q.area}: {lower(q.title)}</span>
                      <span className="a1s-mono">{euro(q.value)}</span>
                      <small>{campaignOf(s, q.campaignId)?.name}, sent {dateShort(s.baseDate, q.sentDay)}</small>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function Response({ s, sel, nav, setNav }: View) {
  const rows = responseTimes(sel);
  const target = s.targets.response_time;
  // Bars are drawn against the slowest method, or the target when everything beats it.
  const max = Math.max(target, ...rows.map((r) => (Number.isFinite(r.median) ? r.median : 0)));
  return (
    <Card title="How fast we answer" meta={`Median time to a first response, by how the enquiry arrived. Target: ${target} min.`}>
      <ul className="a1s-bars">
        {rows.map((r) => {
          const on = nav.slow === r.method;
          const has = r.leads.length > 0;
          const over = has && r.median > target;
          return (
            <li key={r.method}>
              <div className="a1s-br is-static">
                <span className="a1s-br-l">{r.label}</span>
                {has ? <Bar value={r.median} max={max} tone={over ? "warn" : undefined} /> : <span />}
                <span className="a1s-inline">
                  {over && <Chip tone="warn">Over target</Chip>}
                  <span className="a1s-n">{has ? answered(r.median) : "None"}</span>
                </span>
              </div>
              <small>
                {r.leads.length} {plural(r.leads.length, "enquiry", "enquiries")}
                {r.slow.length > 0 && <>, <button type="button" className="a1-link" aria-expanded={on} onClick={() => setNav({ slow: on ? undefined : r.method })}>{r.slow.length} waited over an hour</button></>}
              </small>
              {on && (
                <ul className="a1s-sub">
                  {r.slow.slice().sort((a, b) => b.responseMins - a.responseMins).map((l) => (
                    <li key={l.id}>
                      <span><span className="a1s-mono">{l.id}</span> {l.name}, {l.area}</span>
                      <span className="a1s-mono">{span(l.responseMins)}</span>
                      <small>{campaignOf(s, l.campaignId)?.name}, {dateShort(s.baseDate, l.day)}</small>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* ── 6. capacity before spend ──────────────────────────────────────────── */

function Capacity({ s, sel, label, campaign }: View & { campaign?: Campaign }) {
  const [refused, setRefused] = useState("");
  const caps = capacities(s);
  const paid = sel.campaigns.filter((c) => c.spend > 0);
  const advised = paid.length ? paid : sel.campaigns.slice(0, 1);
  const act = actionOf(s, "capacity");
  const trades = new Set(advised.map((c) => c.trade));
  return (
    <>
      <SectionHead title="Capacity before spend" meta="Share of the next three days already booked, travel included. A trade is full at 80% or more." />
      <div className="ui-grid is-2 a1s-capgrid">
        <Card pad={false} title="Crews by trade">
          <ul className="a1s-caps">
            {caps.map((c) => (
              <li key={c.trade} className={trades.has(c.trade) ? "is-on" : ""}>
                <div className="a1s-cap-name">
                  <b>{TRADE_LABEL[c.trade]}</b>
                  <small>{c.crews} {plural(c.crews, "crew", "crews")}</small>
                </div>
                <div className="a1s-cap-use">
                  <span className="a1s-cap-bar" aria-hidden="true"><b className={c.full ? "is-full" : ""} style={{ width: c.used * 100 + "%" }} /><i /></span>
                  <span className="a1s-inline"><span className="a1s-cap-pct"><span className="a1s-n">{pct(c.used)}</span> booked</span><Chip tone={c.full ? "warn" : "ok"}>{c.full ? "Full" : "Has room"}</Chip></span>
                </div>
                <div className="a1s-cap-next">
                  <small>Next free window</small>
                  <span>{c.next ? `${staffName(s, c.next.staffId)}, ${soft(windowLabel(s.baseDate, c.next.day, c.next.start, c.next.end, s.clock))}` : "None in the next week"}</span>
                </div>
              </li>
            ))}
          </ul>
          <p className="a1s-foot">The mark on each bar is the 80% line.</p>
        </Card>
        <Card title="Should spend go up" meta={campaign ? campaign.name : `${label}: each paid campaign against the crews it feeds`}>
          <div className="a1-stack a1s-advice">
            {advised.map((camp) => {
              const advice = spendAdvice(s, camp);
              const cap = camp.trade === "mixed" ? undefined : caps.find((c) => c.trade === camp.trade);
              const mine = !!act && act.refs.some((r) => r.type === "campaign" && r.id === camp.id);
              const can = mine && act ? canApprove(s, act) : { ok: false };
              const verdict = !camp.spend ? "No ad spend" : advice.more ? "Room for more leads" : cap?.full ? "Hold spend" : "Not yet";
              return (
                <div key={camp.id} className="a1-stack">
                  <Note tone={advice.more ? "ok" : cap?.full && camp.spend ? "warn" : "neutral"} title={`${camp.name}: ${lower(verdict)}`}
                    action={mine && act && isLive(s, act) && can.ok ? (
                      <Btn size="sm" variant="primary" onClick={() => { const res = approveAction("capacity"); setRefused(res.ok ? "" : res.reason || "That could not be approved."); }}>Hold the budget</Btn>
                    ) : undefined}>
                    {advice.text}
                  </Note>
                  {mine && act && isLive(s, act) && !can.ok && <p className="a1-quiet">Holding the budget {lower(can.reason || "needs approval.")}</p>}
                  {mine && refused && <p className="a1-err" role="alert">{refused}</p>}
                  {mine && act && act.status === "resolved" && (
                    <Note tone="ok" title="Budget held" action={<RefLink s={s} r={{ type: "action", id: act.id }}>See the decision</RefLink>}>
                      {act.history.length ? act.history[act.history.length - 1].text : "Held at its current level."}
                    </Note>
                  )}
                  {mine && act && !isLive(s, act) && act.status !== "resolved" && (
                    <p className="a1-quiet">
                      The budget decision is {act.status === "assigned" ? `with ${staffName(s, act.assignedTo)}` : act.status === "snoozed" ? "snoozed" : "dismissed"}.{" "}
                      <RefLink s={s} r={{ type: "action", id: act.id }}>See it in actions</RefLink>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </>
  );
}
