import { euro } from "./format";
import { actionQueue, callStats, cohort, jobOf, LEVEL_LABEL, projectView, staffName } from "./selectors";
import { flags } from "./perf";
import { getState } from "./store";

/* Helios's answers on Home. The wording comes from the seed in data.js; any answer that
   quotes a live figure is rebuilt here from the store, so it stays true after a call is run,
   a quote is accepted or a decision is made. Keyed by the answer's tool name. */

type Answer = { tool: string; effect?: string; text: string; cols?: string[]; rows?: string[][]; actions?: [string, number][]; confirm?: boolean; confirmSummary?: string };

const MANAGEMENT = ["marketing_campaign_report", "sales_quotes_find", "jobs_closeout_check", "billing_invoices_find", "projects_find"];
const n = (count: number, one: string, many = one + "s") => count + " " + (count === 1 ? one : many);

export function liveAnswer(a: Answer): Answer {
  const s = getState();
  // The duty coordinator's view has no sales, margin or performance data, and Helios does not hand it over.
  if (s.role !== "eugene" && MANAGEMENT.includes(a.tool))
    return { tool: "core_permissions", effect: "read", text: "That sits outside the duty coordinator's view, so I can't show it here. Calls, dispatch and jobs are all open to you.", actions: [["How many calls came in today?", 1]] };

  if (a.tool === "calls_summary") {
    const c = callStats(s);
    return {
      ...a,
      text: `${n(c.total, "call")} came in today. The AI receptionist handled ${c.auto} automatically and the duty team took ${c.duty}. ${c.eugene ? n(c.eugene, "call") + " reached Eugene." : "None reached Eugene."}${c.pending ? " " + n(c.pending, "call is", "calls are") + " still open with a person." : ""}${c.missed ? " " + n(c.missed, "call was", "calls were") + " not answered and is not counted as handled." : ""}`,
      rows: [["AI receptionist", `${c.auto} of ${c.total}`], ["Duty team", `${c.duty} of ${c.total}`], ["Reached Eugene", String(c.eugene)]],
    };
  }
  if (a.tool === "marketing_campaign_report" || a.tool === "sales_quotes_find") {
    const c = cohort(s, { campaignId: "g-plumb" });
    if (a.tool === "sales_quotes_find")
      return {
        ...a,
        text: `From Google Ads plumbing in the last 30 days, ${c.quotes.length} quotes went out and ${c.wins.length} were won: a ${c.show.winRate} quote conversion, worth ${c.show.booked} booked. ${n(c.open.length, "quote is", "quotes are")} still open in the follow-up queue.`,
        rows: [["Quotes won", `${c.wins.length} of ${c.quotes.length}`], ["Quote conversion", c.show.winRate], ["Booked", c.show.booked]],
      };
    return {
      ...a,
      text: `Google Ads for plumbing over the last 30 days: ${c.show.spend} of spend brought in ${c.leads.length} unique leads. ${c.qualified.length} qualified, ${c.quotes.length} got a quote and ${c.wins.length} were won, for ${c.show.booked} booked. That is ${c.show.costPerLead} a lead, ${c.show.acquisitionCost} a customer and ${c.show.roas} the spend in booked value. Invoiced so far is ${c.show.invoiced}, which is a separate and smaller return.`,
      rows: [["Leads", String(c.leads.length), c.show.costPerLead + " a lead", c.qualified.length + " qualified"], ["Quotes", String(c.quotes.length), c.show.winRate + " conversion", c.wins.length + " won"], ["Booked", c.show.booked, c.show.acquisitionCost + " a customer", c.show.roas + " the " + c.show.spend + " spend"], ["Invoiced", c.show.invoiced, c.show.invoicedReturn + " the spend", c.show.grossProfit + " gross profit"]],
    };
  }
  if (a.tool === "projects_find") {
    const p = s.projects[0];
    if (!p) return a;
    const v = projectView(s, p);
    const waiting = !!v.delivery;
    return {
      ...a,
      text: `${p.id} is the ${p.name.toLowerCase()}. ${v.signed} of the ${v.required} required jobs are signed off. ${v.slip ? "It is forecast to finish " + n(v.slip, "day") + " late." : "It is forecast to finish on time."}${v.rootCause ? " " + v.rootCause : ""}${waiting ? " An alternative delivery is waiting for approval in Actions." : " The delivery decision has been made and both visits are rebooked in sequence."} Progress only moves when a job is signed off.`,
      rows: [["Required jobs signed off", `${v.signed} of ${v.required}`], ["Forecast slip", v.slip ? n(v.slip, "day") : "None"], ["Blocked jobs", String(v.blocked.length)]],
      cols: [p.id, "Now"],
    };
  }
  if (a.tool === "core_inbox_find") {
    const open = actionQueue(s, true).open;
    if (!open.length) return { ...a, text: "Nothing is waiting on a decision from you. The Actions history shows what was decided and by whom.", cols: undefined, rows: undefined };
    return {
      ...a,
      text: `${n(open.length, "thing needs", "things need")} a decision, ranked in Actions. Everything else is in hand.`,
      cols: ["Decision", "Owner", "Approval"],
      rows: open.slice(0, 5).map((x) => [x.title, staffName(s, x.ownerId), LEVEL_LABEL[x.level]]),
    };
  }
  if (a.tool === "jobs_closeout_check") {
    const f = flags(s).find((x) => x.staff.id === "dara" && x.measure.key === "evidence");
    if (!f) return { ...a, text: "Dara Kelly's close-out evidence is no longer flagged: the missing photos have a recorded cause or the review is done. Performance shows the detail.", cols: undefined, rows: undefined };
    return {
      ...a,
      text: `After photos are missing on ${f.measure.misses.length} of Dara Kelly's last ${f.measure.n} comparable painting jobs, against a ${Math.round(f.measure.target * 100)}% target. The next step is a supervisor review of those jobs with Dara. It is a review of the record, not a disciplinary decision.`,
      rows: [["Photos missing", `${f.measure.misses.length} of ${f.measure.n}`], ["Completeness target", Math.round(f.measure.target * 100) + "%"]],
    };
  }
  if (a.tool === "billing_invoices_find") {
    const j = jobOf(s, "J-1019");
    const inv = s.invoices.find((i) => i.jobId === "J-1019");
    if (j && inv && inv.status !== "review") return { ...a, text: `J-1019, the ${euro(j.value)} boiler replacement, has been released from billing review. The invoice is ${inv.status} and the job record shows who released it.`, rows: [["Value", euro(j.value)], ["Invoice", inv.status]] };
  }
  return a;
}
