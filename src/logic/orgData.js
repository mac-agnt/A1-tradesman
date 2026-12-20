/* Agents › Org chart seed for A1 Tradesmen, Walkinstown, Dublin 12: plumbing, boiler servicing,
   construction, roofing, painting, and skip and portaloo hire, all run from the Walkinstown yard.
   Everything here is illustrative demo data. Only the company and Eugene Murphy are real.

   Same schema as the org chart design, so its original data can be pasted in:
   DEPTS, ORCH, AGENTS (built with A), EX, ACT, SCENARIOS and DATA.
   Pulse adds a few optional fields, all safe to leave out:
   - DEPTS[].lead: the team lead's id when it is not the team's own id.
   - shape, tint on any agent: its AgentFace. An agent whose id is an AGENT_DEFS id
     takes that agent's real shape and tint, and Message opens its chat in Agents › Team.
   - ask on any other agent: what its Message button asks Helios instead.
   Team colours are the agent tints in FACE_TINTS, so the chart adds no new colours. */
import { AGENT_DEFS, FACE_SHAPES, FACE_TINTS } from "./data";

const TINT = Object.fromEntries(FACE_TINTS.map((t) => [t[1], { tint: t[0], color: t[2] }]));
const REAL = Object.fromEntries(AGENT_DEFS.map((a) => [a.id, a]));
/* A team colour by its FACE_TINTS name. If the palette ever loses that name, the team takes
   a colour that is still in it, so the chart never adds one of its own. */
const teamTint = (name, i) => {
  const t = TINT[name] || { tint: FACE_TINTS[i % FACE_TINTS.length][0], color: FACE_TINTS[i % FACE_TINTS.length][2] };
  return { tint: t.tint, color: t.color };
};
/* A real Pulse agent keeps the name and role AGENT_DEFS gives it, so the two stay in step. */
const nameOf = (id, name) => (REAL[id] && REAL[id].name) || name;
const roleOf = (id, role) => (REAL[id] && REAL[id].role) || role;

/* Left to right as a job runs: your office, then from the first call to the invoice. */
export const DEPTS = [
  { id: "office", short: "Office", name: "Owner's office", lead: "briefing", ...teamTint("Lemon", 0) },
  { id: "intake", short: "Intake", name: "Intake and calls", lead: "reception", ...teamTint("Teal", 6) },
  { id: "dispatch", short: "Dispatch", name: "Dispatch", ...teamTint("Coral", 5) },
  { id: "jobs", short: "Jobs", name: "Jobs and projects", ...teamTint("Mint", 4) },
  { id: "sales", short: "Sales", name: "Sales and marketing", lead: "quotes", ...teamTint("Sky", 1) },
  { id: "billing", short: "Billing", name: "Billing", ...teamTint("Tangerine", 3) },
];

const leadOf = (dept) => {
  const d = DEPTS.find((x) => x.id === dept);
  return d ? d.lead || d.id : dept;
};

export const STATUS = { live: "Live", idle: "Idle", approval: "Waiting on a person", planned: "Planned" };

export const ORCH = {
  id: "orch", kind: "orch", dept: null, name: "Helios", status: "live",
  role: "Routes every call, message and job to the right team",
  summary: "Reads every call summary, email, WhatsApp and web enquiry as it lands, decides which team owns it and hands it over with the customer, the site and the job attached. It tracks each one to done. Anything that goes to a customer, spends money or releases an invoice waits for a person.",
  triggers: ["A call ends on the main line", "Email to info@ or accounts@", "WhatsApp from a customer or a crew", "A web enquiry", "A team lead escalates"],
  tools: ["Phone line", "Gmail", "WhatsApp", "HubSpot", "Xero", "Sage"],
  outputs: "A routed job with an owner, a due time and the record it belongs to.",
  gate: "Customer messages, extra spend and invoices always wait for Eugene, or for Sinéad Walsh while Eugene is away.",
  handoffs: [],
  shape: "wide-eyed", tint: teamTint("Lime", 7).tint,
};

/* What the orchestrator does, for its card. */
export const DUTIES = [
  ["Reads every call, email and WhatsApp", "M4 6h16v12H4z M4 7l8 6 8-6"],
  ["Routes each job to the team that owns it", "M16 3h5v5 M4 20 21 3 M21 16v5h-5 M15 15l6 6 M4 4l5 5"],
  ["Holds anything customer-facing for your yes", "M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z M9 12l2 2 4-4"],
];

const A = (id, dept, name, role, status, summary, triggers, tools, outputs, handoffs, gate, extra) => {
  const real = REAL[id];
  return {
    id, dept, kind: id === leadOf(dept) ? "head" : "sub", name, role, status, summary, triggers, tools, outputs,
    handoffs: handoffs || [], gate: gate || "",
    shape: (extra && extra.shape) || (real && real.shape) || "",
    tint: (extra && extra.tint) || (real && real.tint) || "",
    ...(extra || {}),
  };
};

export const AGENTS = [
  /* Owner's office */
  A("briefing", "office", nameOf("briefing", "Briefing agent"), roleOf("briefing", "Reads the whole business every morning and tells you what needs you"), "idle",
    "Reads calls, jobs, projects and billing overnight and posts the 07:00 briefing to Home and WhatsApp. This morning it put three things in front of you: the P-207 delivery, the invoice for J-1019 and the Kimmage skip collection.",
    ["Every weekday at 07:00", "A team lead escalates overnight"], ["Call log", "Job board", "Approvals", "WhatsApp"],
    "One briefing with at most three things that need you, each with one action.", ["office.approvals", "office.report"]),
  A("office.approvals", "office", "Approval router", "Sends each decision to the right person", "live",
    "Runs every request through the approval rules. Extra spend on a project and invoice releases go to Eugene, and to Sinéad Walsh while Eugene is away. Each decision is written as the person who made it.",
    ["An approval is raised", "A request sits unanswered for 4 hours"], ["Approvals", "Tasks", "WhatsApp"],
    "Each request in the right queue, with its owner and due time.", ["briefing"],
    "It routes requests. Only a person approves them.", { ask: "What needs my decision today?" }),
  A("office.report", "office", "Weekly report", "Writes Monday's one-pager for the ops meeting", "idle",
    "Pulls last week's calls, jobs, projects and billing into one page and sends it to the management team before Monday's ops meeting at the Walkinstown yard.",
    ["Mondays at 07:30"], ["Call log", "Job board", "Xero", "Gmail"],
    "A one-page report filed against the week.", ["briefing"], "",
    { ask: "Which jobs slipped last week?" }),
  A("office.handover", "office", "Weekend handover", "Writes Friday's on-call note", "idle",
    "Every Friday at 16:30 it lists the open jobs, who is on call and any customer still waiting on an answer, and sends it to whoever has the weekend.",
    ["Fridays at 16:30"], ["Job board", "Calendar", "WhatsApp"],
    "A handover note on WhatsApp for the on-call rota.", ["dispatch.rota"], "",
    { ask: "Which jobs are still open before the weekend?" }),

  /* Intake and calls */
  A("reception", "intake", nameOf("reception", "Reception agent"), roleOf("reception", "Answers every call"), "live",
    "Picks up every call to the main line, day and night. It confirms who is calling, takes the details, books routine work into free slots and gives arrival times. Yesterday it took 48 calls: 43 needed nobody, 5 went to the duty team and none reached Eugene.",
    ["A call to the main line", "A caller rings back about an open job"], ["Phone line", "Call log", "Job board", "Calendar"],
    "A call summary on the customer's record, and a booking, a quote request or a handover to the duty team.", ["intake.triage", "dispatch"],
    "It never quotes a price, and it gives job details only to a caller it can match to the record."),
  A("intake.triage", "intake", "Call triage", "Decides what each call needs", "live",
    "Sorts every call as it happens: new work, an arrival time, a change of date, a repeat fault, a complaint, a quote or a hire. Urgent calls and anyone who asks for a person go straight to Sinéad Walsh on the duty desk with the details already taken.",
    ["A call is in progress", "A caller asks for a person"], ["Phone line", "Call log", "WhatsApp"],
    "A reason, an urgency and an owner on every call.", ["dispatch", "quotes"],
    "Complaints and urgent calls always go to a person.", { ask: "Which calls went to the duty team?" }),
  A("intake.match", "intake", "Customer match", "Ties each caller to a customer and a site", "live",
    "Matches the number and the address to the customer record, so whoever takes the call sees the open jobs, the last visit and who was on site. A new caller gets a record from the first call.",
    ["A call starts", "A new number rings"], ["Call log", "HubSpot", "Job board"],
    "The right customer, site and job history in front of whoever takes the call.", ["reception"], "",
    { ask: "Who rang more than once this week?" }),
  A("intake.web", "intake", "Web and email enquiries", "Answers enquiries that do not come by phone", "live",
    "Replies to web forms and emails to info@ in A1's tone, asks the questions a call would have asked and opens the same enquiry record.",
    ["A web form", "An email enquiry"], ["Gmail", "HubSpot", "Tasks"],
    "A first reply and an enquiry with the details filled in.", ["quotes", "sales.surveys"],
    "First replies never quote a price.", { ask: "Who enquired by email this week?" }),
  A("intake.reminders", "intake", "Visit reminders", "Confirms each visit the day before", "idle",
    "Messages each customer the day before a visit with the time window and the tradesperson's name, and passes any change back to Dispatch.",
    ["16:00 the day before a visit"], ["WhatsApp", "Calendar"],
    "A confirmed visit, or a change request for Dispatch.", ["dispatch"],
    "Only sends templates Eugene has approved.", { ask: "Which visits are confirmed for tomorrow?" }),

  /* Dispatch */
  A("dispatch", "dispatch", nameOf("dispatch", "Dispatch agent"), roleOf("dispatch", "Matches each job to the right trade, time and area"), "live",
    "Puts every booked job with a tradesperson who has the skill and the time and is already in that part of the city. It builds tomorrow's plan each afternoon and sends it to Conor Daly to confirm.",
    ["A job is booked or moved", "Tomorrow's jobs are confirmed at 16:00"], ["Job board", "Calendar", "WhatsApp"],
    "Tomorrow's plan, sent to each crew once Conor confirms it.", ["dispatch.rota", "dispatch.updates"],
    "Moving a tradesperson's day needs Conor's yes."),
  A("dispatch.rota", "dispatch", "Crew rota", "Knows who is on, off and on call", "idle",
    "Keeps the rota for the plumbers, painters, roofers, builders and the hire driver: shifts, leave and the weekend on-call.",
    ["Leave is booked", "The on-call rota changes"], ["Calendar", "Sage", "Tasks"],
    "An up-to-date rota that Dispatch plans against.", ["dispatch"], "",
    { ask: "Who is on call this weekend?" }),
  A("dispatch.routes", "dispatch", "Route planner", "Orders each crew's day by area", "live",
    "Groups each crew's visits by area, so a day in Crumlin and Kimmage is not broken by a trip to Tallaght, and leaves room for an urgent call-out.",
    ["Tomorrow's plan is drafted", "An urgent job lands"], ["Job board", "Calendar"],
    "A running order for each crew.", ["dispatch.updates"], "",
    { ask: "Where are the crews working today?" }),
  A("dispatch.hire", "dispatch", "Hire desk", "Tracks skips and portaloos out on hire", "approval",
    "Keeps the hire register: what is out, where it is and when it is due back. The skip at Joan Whelan's in Kimmage (J-1027) was due for collection yesterday and has no driver. Kevin Doyle is free tomorrow at 08:00.",
    ["A hire is booked", "A collection date passes"], ["Hire register", "Calendar", "WhatsApp"],
    "A delivery and a collection slot on every hire.", ["dispatch", "billing.hire"],
    "Allocating a driver waits for a person.", { ask: "Which hire collections are overdue?" }),
  A("dispatch.updates", "dispatch", "Customer updates", "Keeps customers posted on WhatsApp", "live",
    "Tells customers when the tradesperson is on the way, when a visit moves and when their materials have arrived, from approved templates only.",
    ["A tradesperson sets off", "A visit moves"], ["WhatsApp", "Job board"],
    "A message to the customer at each step.", ["reception"],
    "Only sends templates Eugene has approved.", { ask: "Which customers were told about a change today?" }),

  /* Jobs and projects */
  A("jobs", "jobs", nameOf("jobs", "Job close-out agent"), roleOf("jobs", "Checks every finished visit is properly closed"), "live",
    "Checks each visit as it closes for photos, notes, materials used and the customer's sign-off, and asks the tradesperson for anything missing before the job moves to billing.",
    ["A visit is marked done", "A job is still open the day after its last visit"], ["Job board", "WhatsApp", "Files"],
    "A complete close-out, ready for billing.", ["billing", "jobs.evidence"],
    "It asks for what is missing. It never marks a visit complete itself."),
  A("projects", "jobs", nameOf("projects", "Project watch agent"), roleOf("projects", "Watches multi-trade projects and what holds up the next trade"), "approval",
    "Follows each building project job by job. On P-207, the Rathmines shop refurbishment for The Corner Press, four of six required jobs are signed off. A sanitaryware delivery from Liffey Plumbing Supplies is two days late, which blocks the plumbing fit-out and then the painting. Southside Trade Supplies can deliver tomorrow at 13:00 for €85 extra, and that waits for Eugene.",
    ["A delivery date changes", "A required job is signed off or slips"], ["Project plans", "Gmail", "Calendar", "Job board"],
    "The knock-on of any delay, and an option to fix it.", ["office.approvals", "dispatch", "jobs.materials"],
    "Extra spend on a project waits for Eugene."),
  A("jobs.evidence", "jobs", "Evidence check", "Tracks close-out photos against the target", "live",
    "Measures how many visits close with photos against the 95% completeness target. Photos are missing on 4 of Dara Kelly's last 12 painting visits, so it has asked for a supervisor review. It never makes a decision about a person.",
    ["A visit closes", "Weekly completeness review"], ["Job board", "Files"],
    "A completeness figure for each trade, and a review request when it drops.", ["jobs", "office.approvals"],
    "A gap goes to a supervisor for review. It is never a disciplinary decision.", { ask: "How complete is our close-out evidence?" }),
  A("jobs.materials", "jobs", "Materials and deliveries", "Tracks supplier deliveries against the jobs that need them", "live",
    "Follows each order from Liffey Plumbing Supplies, Southside Trade Supplies, Naas Road Paint & Decor and Ballymount Roofing Supplies to the site or the yard, and tells the crew when their materials have landed.",
    ["A supplier confirms or changes a date", "A delivery is signed for"], ["Gmail", "WhatsApp", "Project plans"],
    "An expected date on every open order.", ["projects", "dispatch"],
    "Orders are placed by a person.", { ask: "Which deliveries are due this week?" }),
  A("jobs.service", "jobs", "Service reminders", "Offers annual boiler services before they are due", "idle",
    "Finds boilers A1 fitted or serviced that are coming up on a year and offers each customer three times.",
    ["Six weeks before a service is due"], ["Job board", "WhatsApp", "Calendar"],
    "Service visits booked from the customer's reply.", ["dispatch"], "",
    { ask: "Which boilers are due a service?" }),

  /* Sales and marketing */
  A("quotes", "sales", nameOf("quotes", "Quote follow-up agent"), roleOf("quotes", "Follows up every quote until it is won or closed"), "live",
    "Watches every open quote. When one has had no reply for three days it drafts a follow-up in Orla Keane's tone and parks it for Orla to read. It also flags any quote that is about to run out.",
    ["A quote has no reply after three days", "A quote is about to run out"], ["HubSpot", "Gmail", "WhatsApp"],
    "A drafted follow-up on each quiet quote, and a won or closed outcome on every one.", ["sales.estimates", "dispatch"],
    "Follow-ups go out after Orla reads them."),
  A("sales.estimates", "sales", "Quote builder", "Drafts quotes from the survey notes", "approval",
    "Builds each quote from the survey notes, the photos and the rate card, and sets out the trades a bigger job needs in order. The bathroom refit quote for Deirdre Lynch in Harold's Cross is with Orla Keane.",
    ["A survey is completed", "Orla asks for a quote"], ["Rate card", "Files", "HubSpot", "Gmail"],
    "A priced quote, ready for Orla to read.", ["quotes", "projects"],
    "Every quote is read by Orla before it goes.", { ask: "Which quotes are waiting to go out?" }),
  A("sales.surveys", "sales", "Survey booker", "Books a survey before a bigger quote", "idle",
    "Books roof, bathroom and building surveys into the first free slot near the customer and sends the tradesperson the enquiry notes.",
    ["An enquiry needs a survey"], ["Calendar", "HubSpot", "Job board"],
    "A booked survey with the notes attached.", ["dispatch", "sales.estimates"], "",
    { ask: "Which surveys are booked this week?" }),
  A("sales.campaigns", "sales", "Campaign tracker", "Ties ad spend to leads, quotes and won jobs", "live",
    "Follows every lead from the ad it came from to the job it became. Google Ads plumbing, last 30 days: €1,200 spend, 40 leads, 30 qualified, 20 quotes, 8 won and €8,400 booked. That is €30 a lead, €150 a customer and 7x booked value on spend.",
    ["A lead comes in from an ad", "A quote from an ad lead is won"], ["HubSpot", "Call log"],
    "Cost per lead, cost per customer and booked value for each campaign.", ["quotes", "office.report"], "",
    { ask: "How is the Google Ads plumbing campaign doing?" }),
  A("sales.reviews", "sales", "Review requests", "Asks happy customers for a review", "planned",
    "Will ask for a review a week after a job closes with no callback, and pass anything unhappy straight to the duty team.",
    ["Seven days after a job closes"], ["WhatsApp", "Gmail"],
    "Review requests, and a heads-up on any unhappy reply.", ["intake.triage"], "",
    { ask: "How are customers rating us?" }),

  /* Billing */
  A("billing", "billing", nameOf("billing", "Billing agent"), roleOf("billing", "Drafts the invoice as soon as a job is properly closed"), "approval",
    "Turns every closed job into an invoice draft with the quote, the visit times and the materials behind it. J-1019, the boiler replacement for Paul Hennessy in Templeogue, was completed four days ago. The €1,850 draft is waiting on billing review.",
    ["A job passes close-out", "A project stage is signed off"], ["Job board", "Xero", "Files"],
    "An invoice draft with its evidence, ready for review.", ["billing.checks", "office.approvals"],
    "Nothing is released to a customer until a person says yes."),
  A("billing.checks", "billing", "Invoice checks", "Compares each draft with the quote and the visit", "live",
    "Checks every draft against the quote, any agreed extras and the close-out evidence, and lists what does not match for Marek Nowak.",
    ["An invoice is drafted"], ["Job board", "Files", "Xero"],
    "A checked draft, or a short list of questions.", ["billing"],
    "Marek settles anything that does not match.", { ask: "Which invoice drafts have open questions?" }),
  A("billing.payments", "billing", "Payment match", "Matches payments to invoices", "idle",
    "Matches each payment in Xero to its invoice and marks the job paid, and lists anything it cannot place for Marek.",
    ["New payments in Xero"], ["Xero", "Gmail"],
    "A matched ledger and a short query list.", ["billing.reminders"], "",
    { ask: "Who paid this week?" }),
  A("billing.reminders", "billing", "Payment reminders", "Drafts a reminder when an invoice goes past its terms", "idle",
    "Drafts a polite reminder for any invoice past its terms and parks it for Marek to read.",
    ["An invoice passes its due date"], ["Xero", "Gmail"],
    "Reminder drafts, parked until Marek approves them.", ["billing.payments"],
    "Sending is a write, so every reminder waits for a yes.", { ask: "Which invoices are waiting on payment?" }),
  A("billing.hire", "billing", "Hire charges", "Works out what each hire comes to", "live",
    "Counts the days each skip and portaloo was out from the hire register and adds the charge to the job's invoice draft.",
    ["A hire is collected"], ["Hire register", "Xero"],
    "Hire lines on the right invoice draft.", ["billing"], "",
    { ask: "Which hire items are out this week?" }),
];

/* Faces: agents without a real Pulse face take their team's tint and a shape no one else in the team has. */
const SHAPES = FACE_SHAPES.map((s) => s[0]);
DEPTS.forEach((d, di) => {
  const team = AGENTS.filter((a) => a.dept === d.id);
  const used = new Set(team.map((a) => a.shape).filter(Boolean));
  let k = di * 5;
  team.forEach((a) => {
    if (!a.tint) a.tint = d.tint;
    if (a.shape) return;
    while (used.has(SHAPES[k % SHAPES.length])) k++;
    a.shape = SHAPES[k % SHAPES.length];
    used.add(a.shape);
    k++;
  });
});

/* What each agent handles, for the inspector. */
export const EX = {
  "orch": ["Routing every call, message and enquiry", "Holding decisions for your yes", "Tracking each job to done"],
  "briefing": ["The 07:00 briefing", "What needs you today", "Overnight changes"],
  "office.approvals": ["Extra spend on projects", "Invoice releases", "Decision history"],
  "office.report": ["Monday's one-pager", "Last week by team", "The ops meeting pack"],
  "office.handover": ["Open jobs", "On-call rota", "Customers waiting"],
  "reception": ["New work bookings", "Arrival times", "Hire enquiries"],
  "intake.triage": ["Urgent calls", "Complaints", "Handovers to the duty team"],
  "intake.match": ["Caller and site records", "Open jobs per customer", "New callers"],
  "intake.web": ["Web forms", "Email enquiries", "First replies"],
  "intake.reminders": ["Day-before messages", "Time windows", "Change requests"],
  "dispatch": ["Tomorrow's plan", "Skill and area matching", "Urgent call-outs"],
  "dispatch.rota": ["Shifts and leave", "Weekend on-call", "Who is free"],
  "dispatch.routes": ["Running order by area", "Travel between visits", "Room for call-outs"],
  "dispatch.hire": ["Skips out on hire", "Portaloos out on hire", "Collections due"],
  "dispatch.updates": ["On-the-way messages", "New arrival times", "Materials arrived"],
  "jobs": ["Close-out photos", "Visit notes and materials", "Customer sign-off"],
  "projects": ["Required jobs per project", "Deliveries that block a trade", "Options when something slips"],
  "jobs.evidence": ["Photo completeness by trade", "The 95% target", "Supervisor review requests"],
  "jobs.materials": ["Supplier delivery dates", "Orders per job", "Materials-landed messages"],
  "jobs.service": ["Annual service dates", "Three-time offers", "Bookings from replies"],
  "quotes": ["Quiet quotes", "Follow-up drafts", "Quotes about to run out"],
  "sales.estimates": ["Survey pricing", "Multi-trade quotes", "Quote drafts for Orla"],
  "sales.surveys": ["Roof surveys", "Bathroom surveys", "Enquiry notes"],
  "sales.campaigns": ["Cost per lead", "Cost per customer", "Booked value on spend"],
  "sales.reviews": ["Review requests", "Unhappy replies", "Ratings"],
  "billing": ["Invoice drafts", "Evidence behind each draft", "Billing review queue"],
  "billing.checks": ["Draft against quote", "Agreed extras", "Questions for Marek"],
  "billing.payments": ["Payments in Xero", "Jobs marked paid", "Query list"],
  "billing.reminders": ["Invoices past terms", "Reminder drafts", "Replies from customers"],
  "billing.hire": ["Hire days", "Skip charges", "Portaloo charges"],
};

/* What each agent is doing now. Live agents with more than one line cycle through them. */
export const ACT = {
  "orch": ["Routing a call summary to Dispatch", "Filing a supplier email to P-207", "Holding 3 decisions for your yes", "Filing a crew photo to a job"],
  "briefing": ["Next briefing tomorrow at 07:00"],
  "office.approvals": ["Routing the P-207 delivery to Eugene", "Putting J-1019 in billing review", "Nudging a request open 4 hours"],
  "office.report": ["Next report Monday at 07:30"],
  "office.handover": ["Next handover Friday at 16:30"],
  "reception": ["Answering a call about a dripping tap", "Giving a customer an arrival time", "Booking a boiler service"],
  "intake.triage": ["Sorting a call as routine plumbing", "Passing an urgent call to Sinéad", "Tagging a hire enquiry"],
  "intake.match": ["Matching a caller to a Crumlin address", "Opening a record for a new caller", "Pulling a customer's last visit"],
  "intake.web": ["Replying to a web enquiry about a roof", "Asking for photos of a bathroom", "Opening an enquiry record"],
  "intake.reminders": ["Next reminders at 16:00"],
  "dispatch": ["Drafting tomorrow's plan", "Matching a boiler service to a gas engineer", "Holding two slots on P-207"],
  "dispatch.rota": ["Next rota check Friday"],
  "dispatch.routes": ["Ordering a plumber's day around Crumlin", "Grouping the Rathfarnham visits", "Leaving room for an urgent call-out"],
  "dispatch.hire": ["J-1027 collection is waiting for a driver"],
  "dispatch.updates": ["Telling a customer the plumber is on the way", "Sending a new arrival time"],
  "jobs": ["Checking a closed visit for photos", "Asking for a missing sign-off", "Passing a complete job to billing"],
  "projects": ["The P-207 delivery is waiting on Eugene"],
  "jobs.evidence": ["Counting photos on this week's closed visits", "Painting visits are with a supervisor for review"],
  "jobs.materials": ["Tracking a paint order to the yard", "Confirming a roofing delivery for Greenhills", "Telling a crew their materials landed"],
  "jobs.service": ["Next check Monday"],
  "quotes": ["Drafting a follow-up for a boiler quote", "Flagging a quote that runs out this week", "Closing a quote the customer declined"],
  "sales.estimates": ["Deirdre Lynch's quote is with Orla"],
  "sales.surveys": ["Waiting for a survey request"],
  "sales.campaigns": ["Tying a won job back to its ad", "Updating cost per lead", "Google Ads plumbing: 7x booked value on spend"],
  "billing": ["The J-1019 draft is waiting on billing review"],
  "billing.checks": ["Comparing a draft with its quote", "Checking the photos behind a draft", "Listing a question for Marek"],
  "billing.payments": ["Next payments check at 06:00"],
  "billing.reminders": ["Waiting for an invoice to pass its terms"],
  "billing.hire": ["Counting hire days on a returned skip", "Adding a portaloo charge to a draft"],
};

/* Workflows the Run button plays: [agent id, what it does at that step], and the line it ends on. */
export const SCENARIOS = [
  { id: "call", name: "A call becomes a booked job", done: "Done. The visit is booked and the customer has the time. Nothing needs you.", steps: [
    ["orch", "A call comes in on the main line: a radiator is not heating in Harold's Cross."],
    ["reception", "Answers, confirms the caller's name and address and takes the fault."],
    ["intake.match", "Finds Deirdre Lynch's record and last year's boiler service."],
    ["intake.triage", "Routine plumbing and nobody asked for a person. Passes it to Dispatch."],
    ["dispatch", "Offers the first free morning with Niall Sheridan, who is already in the area. The caller takes it."],
    ["dispatch.updates", "Sends the time and Niall's name on WhatsApp."]]},
  { id: "invoice", name: "A finished visit becomes an invoice draft", done: "Done. The €1,850 draft for J-1019 is waiting for your yes.", steps: [
    ["orch", "The boiler replacement at Paul Hennessy's in Templeogue is marked done."],
    ["jobs", "Checks the photos, the notes and the customer's sign-off. All there."],
    ["billing", "Drafts the invoice for J-1019 from the quote: €1,850."],
    ["billing.checks", "Compares the draft with the quote and the visit. It matches."],
    ["office.approvals", "Puts the draft in billing review. Nothing is released until a person says yes."]]},
  { id: "delivery", name: "A late delivery re-sequences a project", done: "Done. The alternative delivery for P-207 is waiting for your yes.", steps: [
    ["orch", "Liffey Plumbing Supplies email: the sanitaryware for P-207 is two days late."],
    ["projects", "Works out the knock-on: the plumbing fit-out tomorrow at 08:00, then the painting the day after."],
    ["jobs.materials", "Finds the same order at Southside Trade Supplies: tomorrow at 13:00, €85 extra."],
    ["dispatch", "Holds Tomasz Kowalski's and Dara Kelly's slots until the decision is made."],
    ["office.approvals", "Puts the €85 at the top of your approvals. Nothing is ordered until you say yes."]]},
  { id: "collection", name: "A hire collection passes its date", done: "Done. The Kimmage collection is waiting for you to allocate a driver.", steps: [
    ["orch", "The collection date for J-1027 passes with no driver against it."],
    ["dispatch.hire", "Finds the skip still out at Joan Whelan's in Kimmage."],
    ["dispatch.rota", "Kevin Doyle is free tomorrow at 08:00."],
    ["billing.hire", "Keeps counting the hire days until the skip is back."],
    ["office.approvals", "Asks you to allocate Kevin. Nobody's day moves until you say yes."]]},
  { id: "quote", name: "A quiet quote gets a follow-up", done: "Done. The follow-up is parked for Orla. Nothing needs you.", steps: [
    ["orch", "A boiler replacement quote for Siobhán Maher in Tallaght has had no reply for three days."],
    ["quotes", "Drafts a short follow-up in Orla's tone."],
    ["sales.campaigns", "Notes the lead came from the Google Ads plumbing campaign."],
    ["briefing", "Lists the quote in tomorrow's briefing, because it runs out this week."]]},
];

/* Data layer: what each team keeps in the shared database, and which agents use each table. */
export const DATA = {
  office: { name: "Office data", tables: [["Briefings", ["briefing"]], ["Approvals", ["office.approvals", "projects", "billing"]], ["Reports", ["office.report", "sales.campaigns"]]] },
  intake: { name: "Intake data", tables: [["Calls", ["reception", "intake.triage", "intake.match"]], ["Enquiries", ["intake.web", "reception", "quotes"]], ["Customers and sites", ["intake.match", "reception"]], ["Visit reminders", ["intake.reminders"]]] },
  dispatch: { name: "Dispatch data", tables: [["Visits", ["dispatch", "dispatch.routes", "jobs"]], ["Crew rota", ["dispatch.rota", "dispatch"]], ["Hire items", ["dispatch.hire", "billing.hire"]], ["Customer messages", ["dispatch.updates", "intake.reminders"]]] },
  jobs: { name: "Job data", tables: [["Jobs", ["jobs", "dispatch", "billing"]], ["Projects", ["projects"]], ["Evidence", ["jobs.evidence", "jobs", "billing.checks"]], ["Deliveries", ["jobs.materials", "projects"]], ["Service dates", ["jobs.service"]]] },
  sales: { name: "Sales data", tables: [["Quotes", ["quotes", "sales.estimates"]], ["Surveys", ["sales.surveys", "sales.estimates"]], ["Campaigns", ["sales.campaigns"]], ["Reviews", ["sales.reviews"]]] },
  billing: { name: "Billing data", tables: [["Invoices", ["billing", "billing.checks", "billing.reminders"]], ["Payments", ["billing.payments", "billing.reminders"]], ["Hire charges", ["billing.hire"]]] },
};

/* The one database underneath. */
export const DB = {
  name: "A1 Tradesmen database",
  blurb: "One source of truth for every call, job, project and invoice out of the Walkinstown yard. Every agent reads and writes here, and anything that leaves the business waits for a person.",
  syncs: ["Xero", "Sage", "HubSpot", "Gmail", "WhatsApp"],
};

/* The connectors: each tool that used to be a silo, what it holds, where that lands and who
   watches it. Re-skin them here. Every one is live: the demo shows the tools working.
   - id: the tool's key in the brand logo file under components/, which draws its real logo.
   - last: when it last synced. note: an optional line of reassurance under what it brings in.
   - holds: what sits in the tool, with a count each (sample figures, like the rest of the seed).
   - feeds: the DATA teams it lands in. by: the agent that looks after it (an agent id, or "orch"). */
export const CONNECTORS = [
  { id: "xero", name: "Xero", status: "live", last: "Last sync 4 minutes ago",
    brings: "Brings in invoices, payments and customer balances.",
    holds: [["Invoices", "3,010"], ["Payments", "2,790"], ["Customer accounts", "1,460"], ["Credit notes", "38"]],
    feeds: ["billing"], by: "billing.payments", how: "Kept in step by" },
  { id: "sage", name: "Sage", status: "live", last: "Last sync 3 minutes ago",
    brings: "Brings in timesheets, shifts and leave for the crews.",
    holds: [["Timesheets", "1,820"], ["Shifts", "4,960"], ["Leave days", "212"], ["Crew members", "14"]],
    feeds: ["dispatch"], by: "dispatch.rota", how: "Kept in step by" },
  { id: "hubspot", name: "HubSpot", status: "live", last: "Last sync 6 minutes ago",
    brings: "Brings in contacts, enquiries, quotes and campaign results.",
    holds: [["Contacts", "2,140"], ["Enquiries", "1,940"], ["Quotes", "1,120"], ["Campaigns", "9"]],
    feeds: ["sales", "intake"], by: "quotes", how: "Worked by" },
  { id: "gmail", name: "Gmail", status: "live", last: "Last read just now",
    brings: "Brings in the shared mailboxes: info@, accounts@ and supplier emails.",
    note: "Helios reads and files. Nothing is sent without your yes.",
    holds: [["Threads", "9,860"], ["Supplier emails", "1,420"], ["Enquiries by email", "610"], ["Attachments filed", "2,950"]],
    feeds: ["office", "jobs", "intake"], by: "orch", how: "Read by" },
  { id: "whatsapp", name: "WhatsApp", status: "live", last: "Last message just now",
    brings: "Brings in customer messages, crew photos and job updates.",
    holds: [["Conversations", "2,480"], ["Photos filed to jobs", "14,300"], ["Job updates", "5,120"], ["Customer replies", "1,870"]],
    feeds: ["dispatch", "jobs"], by: "jobs", how: "Filed by" },
];

/* What each table holds and where it comes from: [rows, the connector that feeds it or ""].
   Keyed by the table names in DATA. Sample figures; a table with no connector is made in Pulse. */
export const TABLE_ROWS = {
  "Briefings": ["186", ""], "Approvals": ["742", ""], "Reports": ["64", ""],
  "Calls": ["6,480", ""], "Enquiries": ["1,940", "hubspot"], "Customers and sites": ["2,140", "hubspot"], "Visit reminders": ["4,210", ""],
  "Visits": ["5,870", ""], "Crew rota": ["4,960", "sage"], "Hire items": ["64", ""], "Customer messages": ["2,480", "whatsapp"],
  "Jobs": ["3,260", ""], "Projects": ["41", ""], "Evidence": ["14,300", "whatsapp"], "Deliveries": ["1,420", "gmail"], "Service dates": ["890", ""],
  "Quotes": ["1,120", "hubspot"], "Surveys": ["530", ""], "Campaigns": ["9", "hubspot"], "Reviews": ["148", ""],
  "Invoices": ["3,010", "xero"], "Payments": ["2,790", "xero"], "Hire charges": ["310", ""],
};
