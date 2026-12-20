/* Seed data for Home › Brief, the owner's morning brief. Re-skin per client like data.js.
   The shape is fixed (CLAUDE.md, "Brief"): change the words, never the sections.
   Illustrative demo data for A1 Tradesmen: only the company and Eugene Murphy are real.

   Text tokens keep the demo reading as this morning, whatever day it is opened:
     {today}   this weekday, e.g. "Tuesday"
     {in:N}    the weekday N days from today, e.g. {in:2} on a Tuesday is "Thursday"
     {owner}   the owner's first name (the Home greeting name)
   Sources are keys of BRIEF_SOURCES. Every line names one. */

/* Every tool the brief read this morning and when it last synced. A source may carry `failed`,
   the reason it did not come through; the demo has none, so the rail reads "Every tool came through". */
export const BRIEF_SOURCES = {
  phone:    {name:"Phone line", abbr:"PH", tint:"#e6c78a", synced:"06:58"},
  gmail:    {name:"Gmail", abbr:"GM", tint:"#f07a9d", synced:"06:59"},
  whatsapp: {name:"WhatsApp", abbr:"WA", tint:"#5fe0a8", synced:"06:52"},
  hubspot:  {name:"HubSpot", abbr:"HS", tint:"#f0994b", synced:"06:54"},
  xero:     {name:"Xero", abbr:"XR", tint:"#8fa6ff", synced:"06:56"},
  calendar: {name:"Calendar", abbr:"CA", tint:"#c8b4f0", synced:"07:00"},
  pulse:    {name:"Pulse", abbr:"PL", tint:"var(--accent)", synced:"07:00"}
};

export const BRIEF = {
  compiledAt: "07:00",
  readMins: 6,
  /* calm | watch | act: the chip beside the date */
  status: "watch",
  headline: "The phones looked after themselves yesterday; three things need you, and the Rathmines delivery has a clock on it.",

  /* Needs you: at most three, the decisions only the owner can make.
     kind: decision | deadline | overdue | risk.
     Actions: done = mark handled with that label, ask = put the question to Helios on Home,
     open = an Approvals id whose work viewer opens.
     sync ties an item to the rest of Pulse: inbox = an ITEMS key, approval = an Approvals id.
     joined: one fact per tool about the same record. Make one item do this: it is the line that sells. */
  needs: [
    {id:"delivery", kind:"decision", title:"Approve the alternative delivery for P-207, €85 extra",
     why:"Southside Trade Supplies can deliver the sanitaryware to the Rathmines shop tomorrow at 13:00 for €85 extra. Without it the plumbing fit-out and the painting both wait.",
     joined:[["gmail","Liffey Plumbing Supplies: the sanitaryware order is two days late"],
             ["pulse","P-207 has four of six required jobs signed off. The fit-out and the painting are the two left"],
             ["calendar","Tomasz Kowalski is booked for the fit-out tomorrow at 08:00, and Dara Kelly paints on {in:2}"],
             ["whatsapp","Fiona Brady asked last night whether The Corner Press still opens on time"]],
     primary:{label:"Approve", done:"Approved"}, secondary:{label:"Ask", ask:"What does the late delivery do to project P-207?"},
     sync:{inbox:"delivery"}},
    {id:"invoice", kind:"decision", title:"Release the invoice for J-1019, €1,850",
     why:"Paul Hennessy's boiler replacement in Templeogue was completed four days ago and is still waiting on billing review. The draft is ready.",
     sources:["pulse","xero"],
     primary:{label:"Release", done:"Released"}, secondary:{label:"Ask", ask:"Why is J-1019 still waiting on billing review?"},
     sync:{inbox:"invoice"}},
    {id:"collection", kind:"overdue", title:"Allocate the Kimmage skip collection, J-1027",
     why:"Joan Whelan's skip was due for collection yesterday and has no driver against it. Kevin Doyle is free tomorrow at 08:00.",
     sources:["pulse","calendar"],
     primary:{label:"Allocate Kevin", done:"Kevin allocated"}, secondary:{label:"Ask", ask:"Which hire collections are overdue?"},
     sync:{inbox:"collection"}}
  ],

  /* Everything else that happened, one area each, always in this order:
     inbox | messages | money | customers | operations. Reword titles and summaries; keep the ids.
     summary: the gist in one or two sentences. numbers: optional, what moved off its normal
     (tone up = good, down = bad; spark = recent shape, oldest first, 0 to 1).
     items: what happened, explained. Each has who (a person, company or system), at (when),
     tag [label, tone], title, text (what happened), note (why it matters, or what Pulse did),
     source, and at most one action. person = a key in calendarData.js CAL_PEOPLE for the avatar,
     otherwise initials + tint, otherwise the source's own badge.
     tone: ok | warn | bad | accent | neutral */
  areas: [
    {id:"inbox", title:"Inbox", tab:"Inbox", sources:["gmail"],
     summary:"41 emails since 18:00. Five are worth your time and one of them is the decision at the top. Pulse filed the rest.",
     footer:"36 others filed: supplier statements, newsletters and internal threads.",
     items:[
       {id:"e-liffey", who:"Liffey Plumbing Supplies", org:"Supplier", initials:"LP", tint:"#c8b4f0", at:"17:48", tag:["Delay","warn"],
        title:"Sanitaryware for P-207 is two days late",
        text:"The order for the Rathmines shop refurbishment will not land when planned. It is the delivery the plumbing fit-out is waiting on.",
        note:"Project watch checked the programme: the fit-out tomorrow at 08:00 and the painting on {in:2} both depend on it.",
        action:{label:"Ask Pulse", ask:"What does the late delivery do to project P-207?"}, source:"gmail"},
       {id:"e-southside", who:"Southside Trade Supplies", org:"Supplier", initials:"ST", tint:"#a8e0c0", at:"18:20", tag:["Decide","warn"],
        title:"Can deliver tomorrow at 13:00",
        text:"Southside has the same sanitaryware in stock and can deliver it to Rathmines tomorrow at 13:00 for €85 extra.",
        note:"Project watch asked for the alternative. Nothing is ordered until you approve it.",
        action:{label:"Approve", done:"Approved"}, sync:{inbox:"delivery"}, source:"gmail"},
       {id:"e-halpin", who:"Halpin Property Management", org:"Rathfarnham", initials:"HP", tint:"#e6c78a", at:"16:52", tag:["Quote request","accent"],
        title:"Roof repair at a Rathfarnham apartment block",
        text:"The facilities manager asks for a price to repair flashing and replace slipped slates on one block.",
        note:"Orla Keane has it. A survey with Liam O'Connor is in the diary for {in:2} at 10:00.",
        source:"gmail"},
       {id:"e-greenhills", who:"Greenhills Community Centre", org:"Greenhills", initials:"GC", tint:"#e2a08c", at:"19:30", tag:["Needs reply","warn"],
        title:"Can the hall repaint start a week earlier?",
        text:"The centre has a gap in its bookings and asks whether the main hall painting can start a week earlier than quoted.",
        note:"Dispatch checked the painters' diary: Ciara Flynn has room that week. A yes is drafted.",
        action:{label:"Send yes", done:"Yes sent"}, source:"gmail"},
       {id:"e-dental", who:"Dolphin's Barn Dental", org:"Commercial", initials:"DB", tint:"#9fd6f0", at:"06:40", tag:["FYI","neutral"],
        title:"Access confirmed for tomorrow's boiler service",
        text:"The practice manager confirms the plant room will be open from 08:30 tomorrow.",
        note:"Added to the visit notes for Aoife Byrne.", source:"gmail"}
     ]},

    {id:"messages", title:"Messages and calls", tab:"Messages", sources:["phone","whatsapp"],
     summary:"48 calls yesterday. The AI receptionist handled 43, the duty team took 5 and none reached you. Two messages are worth a look.",
     numbers:[
       {label:"Calls yesterday", value:"48", delta:"43 automatic", tone:"up", note:"5 went to the duty team", source:"phone",
        spark:[.52,.6,.56,.64,.6,.7,.66,.74,.8]},
       {label:"Calls that reached you", value:"0", delta:"None", tone:"up", note:"the duty team took the rest", source:"phone",
        spark:[.7,.6,.62,.46,.4,.3,.22,.12,.04]}
     ],
     items:[
       {id:"c-calls", who:"Reception agent", at:"07:30", tag:["48 calls","ok"],
        title:"Every call was answered",
        text:"43 of yesterday's 48 calls were handled automatically, from bookings to arrival times and hire questions. The other 5 went to the duty team with the details already taken.",
        note:"None reached you. Every call has a summary on the customer's record.", source:"phone"},
       {id:"c-fiona", who:"Fiona Brady", org:"The Corner Press", person:"fiona", at:"20:44", tag:["Needs reply","warn"],
        title:"Will the shop still open on time?",
        text:"“{owner}, I hear the bathroom fittings are held up. Are we still on for the opening? I have stock arriving next week.”",
        note:"This is the P-207 delivery at the top. A reply with the plan is drafted and waits for your decision.",
        action:{label:"Draft reply", done:"Reply drafted"}, source:"whatsapp"},
       {id:"c-joan", who:"Joan Whelan", org:"Kimmage", initials:"JW", tint:"#e2a08c", at:"18:10", tag:["Call","accent"],
        title:"Asked when the skip will be collected",
        text:"The skip in the driveway is full and was due to go yesterday. The receptionist took the details and said someone would confirm a time.",
        note:"This is the collection at the top. Kevin Doyle is free tomorrow at 08:00.",
        action:{label:"Allocate Kevin", done:"Kevin allocated"}, sync:{inbox:"collection"}, source:"phone"},
       {id:"c-sinead", who:"Sinéad Walsh", org:"Duty desk", person:"sinead", at:"17:35", tag:["FYI","neutral"],
        title:"Five calls taken by the duty team",
        text:"All five have an owner and a next step. Nothing from the duty desk is waiting on you.",
        source:"whatsapp"},
       {id:"c-conor", who:"Conor Daly", org:"Scheduling", person:"conor", at:"17:05", tag:["FYI","neutral"],
        title:"Today's plan went to every crew",
        text:"The plan for today was confirmed and sent out last night. The one job with nobody on it is the Kimmage skip collection.",
        source:"whatsapp"}
     ]},

    {id:"money", title:"Money", tab:"Money", sources:["xero","pulse"],
     summary:"One finished job is waiting to be billed: Paul Hennessy's boiler replacement, €1,850. Overnight payments are matched and yesterday's invoices are in Xero.",
     items:[
       {id:"m-j1019", who:"Paul Hennessy", org:"Templeogue", initials:"PH", tint:"#f0c48a", at:"4 days ago", tag:["Not billed","warn"],
        title:"J-1019 is done and not yet invoiced",
        text:"The boiler replacement was completed four days ago. The €1,850 invoice draft is ready and waiting on billing review.",
        note:"The Billing agent checked the draft against the quote. Releasing it is the second decision at the top.",
        action:{label:"Release", done:"Released"}, sync:{inbox:"invoice"}, source:"pulse"},
       {id:"m-halpin", who:"Halpin Property Management", at:"23:10", tag:["Paid","ok"],
        title:"Paid for the gutter repairs",
        text:"Matched to the invoice in Xero and cleared. The account has nothing outstanding.", source:"xero"},
       {id:"m-duffy", who:"Pat and Mary Duffy", at:"21:26", tag:["Paid","ok"],
        title:"Paid the deposit on the bathroom refit",
        text:"The deposit is matched to the job, so the Drimnagh refit can keep its start date.", source:"xero"},
       {id:"m-creche", who:"St Agnes Road Crèche", at:"Yesterday", tag:["Reminder drafted","neutral"],
        title:"The classroom repaint invoice is past its terms",
        text:"The Billing agent drafted a polite reminder and parked it for Marek Nowak to read.",
        action:{label:"Who owes us", ask:"Which invoices are waiting on payment?"}, source:"xero"},
       {id:"m-xero", who:"Xero", at:"06:56", tag:["Posted","ok"],
        title:"Yesterday's invoices are in Xero",
        text:"Every invoice released yesterday is posted, and the ledger matches Pulse line for line.",
        source:"xero"}
     ]},

    {id:"customers", title:"Customers and sales", tab:"Customers", sources:["hubspot","whatsapp","pulse"],
     summary:"The Google Ads plumbing campaign booked €8,400 on €1,200 of spend in the last 30 days. One quote was accepted overnight and one is going quiet.",
     numbers:[
       {label:"Cost per lead", value:"€30", delta:"40 leads", tone:"up", note:"Google Ads plumbing, last 30 days", source:"hubspot",
        spark:[.8,.74,.7,.62,.6,.5,.46,.4,.36]},
       {label:"Booked on €1,200 spend", value:"€8,400", delta:"7x", tone:"up", note:"8 won from 20 quotes", source:"hubspot",
        spark:[.3,.4,.36,.5,.46,.6,.58,.7,.86]}
     ],
     items:[
       {id:"s-ads", who:"Google Ads plumbing", org:"Campaign", at:"Last 30 days", tag:["7x","ok"],
        title:"€1,200 spent, €8,400 booked",
        text:"40 leads came in, 30 qualified, 20 got a quote and 8 were won. That is €30 a lead and €150 a customer, with 40% of quotes converting.",
        note:"It is on the list for today's quote review with Orla Keane.", source:"hubspot"},
       {id:"s-reilly", who:"Colm Reilly", org:"Walkinstown", initials:"CR", tint:"#a8e0c0", at:"20:15", tag:["Won","ok"],
        title:"Accepted the bathroom refit quote",
        text:"Accepted by email last night after Orla Keane's follow-up. Pulse opened the job and asked Conor Daly for dates.", source:"hubspot"},
       {id:"s-maher", who:"Siobhán Maher", org:"Tallaght", initials:"SM", tint:"#c8b4f0", at:"Ends {in:2}", tag:["Going quiet","warn"],
        title:"Boiler replacement quote, no reply yet",
        text:"Two follow-ups and no answer. The quote runs out on {in:2}.",
        note:"A short call from Orla lands better than a third message.",
        action:{label:"Ask Orla to call", done:"Passed to Orla"}, source:"hubspot"},
       {id:"s-nolan", who:"Gerry Nolan", org:"Perrystown", initials:"GN", tint:"#e6c78a", at:"16:40", tag:["New lead","accent"],
        title:"A price to re-felt a garage roof",
        text:"Rang yesterday afternoon. The receptionist took the details and opened the enquiry for a roof survey.",
        note:"The Quote follow-up agent will chase it once the quote is out.", source:"hubspot"},
       {id:"s-thanks", who:"Anna Kowalczyk", org:"Inchicore", initials:"AK", tint:"#9fd6f0", at:"19:02", tag:["Thank you","ok"],
        title:"A thank you after the boiler service",
        text:"“Aoife was on time, explained everything and left the place spotless. Would use A1 again.”",
        action:{label:"Reply", done:"Reply sent"}, source:"whatsapp"}
     ]},

    {id:"operations", title:"Jobs and operations", tab:"Jobs", sources:["pulse","calendar"],
     summary:"Today's plan is covered. The Rathmines shop is the one to watch: two of its six required jobs wait on the late delivery, and one skip collection has no driver.",
     numbers:[
       {label:"P-207 required jobs", value:"4 of 6", delta:"2 waiting", tone:"down", note:"on the sanitaryware delivery", source:"pulse",
        spark:[.1,.1,.28,.28,.46,.64,.64,.64,.64]}
     ],
     items:[
       {id:"o-p207", who:"P-207, Rathmines shop", org:"The Corner Press", at:"07:00", tag:["4 of 6","warn"],
        title:"Two required jobs wait on one delivery",
        text:"Four of the six required jobs are signed off. The plumbing fit-out (Tomasz Kowalski, tomorrow at 08:00) and the painting (Dara Kelly, {in:2}) cannot start until the sanitaryware lands.",
        note:"Project watch found the alternative: Southside Trade Supplies, tomorrow at 13:00, €85 extra. It is at the top for your yes.",
        source:"pulse"},
       {id:"o-plan", who:"Today's plan", at:"07:00", tag:["Covered","ok"],
        title:"Every booked visit has a crew",
        text:"Dispatch matched each visit to a trade and an area, and Conor Daly confirmed the plan last night.", source:"pulse"},
       {id:"o-evidence", who:"Close-out evidence", org:"Painting visits", at:"Yesterday", tag:["Review","warn"],
        title:"Photos missing on 4 of Dara Kelly's last 12 visits",
        text:"The target is 95% of visits closed with photos. Four of the last twelve painting visits were closed without them.",
        note:"This is one for a supervisor review, to find out why. It is not a disciplinary matter.",
        action:{label:"Ask Declan to review", done:"Review requested"}, sync:{inbox:"evidence"}, source:"pulse"},
       {id:"o-survey", who:"Liam O'Connor", org:"Roofing", person:"liam", at:"{in:2} 10:00", tag:["Booked","ok"],
        title:"Roof survey for Halpin Property Management",
        text:"Dispatch put Liam on the Rathfarnham survey on {in:2} at 10:00.",
        source:"calendar"},
       {id:"o-hire", who:"Hire desk", at:"06:45", tag:["Hire","neutral"],
        title:"A portaloo goes to Drimnagh on {in:3}",
        text:"Kevin Doyle delivers it to Pat and Mary Duffy at 10:30, before the bathroom refit starts.",
        source:"calendar"}
     ]}
  ],

  /* who = a person key in calendarData.js (CAL_PEOPLE). state: in | free | out | stretched */
  team: {
    summary: "Everyone on today's plan is in.",
    people: [
      {who:"tomasz", state:"in", note:"On the Rathmines fit-out tomorrow at 08:00, if the delivery lands."},
      {who:"dara", state:"in", note:"Paints the Rathmines shop on {in:2}, after the fit-out."},
      {who:"kevin", state:"free", note:"Free tomorrow at 08:00. The Kimmage collection would fit."},
      {who:"sinead", state:"in", note:"On the duty desk. Took five calls yesterday."},
      {who:"marek", state:"in", note:"Has J-1019 in billing review."}
    ]
  },

  /* Agents overnight: id = an agent in AGENT_DEFS (data.js), mins = how long its overnight run took */
  agents: [
    {id:"reception", did:"Answered 48 calls yesterday. 43 needed nobody, 5 went to the duty team and none reached you.", mins:45},
    {id:"projects", did:"Spotted the late delivery on P-207, worked out what it holds up and found the alternative for tomorrow at 13:00.", mins:25},
    {id:"dispatch", did:"Built today's plan and flagged the Kimmage collection as the one job with no driver.", mins:20},
    {id:"billing", did:"Drafted the invoice for J-1019 and parked it for review. Nothing was released.", mins:15},
    {id:"quotes", did:"Drafted follow-ups on the quiet quotes and parked them for Orla Keane.", mins:15},
    {id:"jobs", did:"Checked yesterday's closed visits for photos, notes and sign-off, and asked for a supervisor review on painting visits.", mins:15}
  ],

  clear: ["today's crew plan", "the on-call rota", "van checks", "hire yard stock", "every connection"],

  /* The voice note. Written for the ear: numbers the way people say them.
     target = a needs id, an area id, or headline | coming | agents | clear.
     {coming} is spoken from the calendar. Lines for needs already handled are skipped. */
  voice: {
    lang: ["en-IE", "en-GB", "en-AU", "en-US"],
    rate: 1,
    script: [
      {target:"headline", text:"Good morning {owner}. Here's your brief for {today}. The phones looked after themselves yesterday. Three things need you, and the Rathmines delivery has a clock on it."},
      {target:"delivery", text:"First, the Rathmines shop. The bathroom fittings from Liffey Plumbing Supplies are two days late. That holds up Tomasz's fit-out tomorrow morning, and Dara's painting on {in:2}. Southside Trade Supplies can deliver tomorrow at one o'clock for eighty-five euro extra. It needs your yes."},
      {target:"invoice", text:"Second, an invoice. Paul Hennessy's boiler replacement in Templeogue was finished four days ago. Eighteen hundred and fifty euro, drafted and waiting on billing review. It's ready to release."},
      {target:"collection", text:"Third, a skip in Kimmage. Joan Whelan's collection was due yesterday and has no driver. Kevin Doyle is free tomorrow morning at eight."},
      {target:"inbox", text:"Your inbox. Forty-one emails came in overnight, and five are worth your time. Liffey confirmed the delay and Southside sent the alternative. Halpin Property Management want a price on a roof repair in Rathfarnham. And Greenhills Community Centre would like their hall painted a week earlier. The rest is filed."},
      {target:"messages", text:"On calls and messages. Forty-eight calls yesterday. The receptionist handled forty-three, the duty team took five, and none reached you. Fiona Brady messaged about the shop opening, and Joan Whelan rang about the skip."},
      {target:"money", text:"On money. The one thing waiting is that Templeogue invoice. Halpin paid for the gutter repairs overnight, the Duffys paid their deposit, and yesterday's invoices are all in Xero."},
      {target:"customers", text:"On customers. The Google Ads plumbing campaign spent twelve hundred euro in the last thirty days and booked eight thousand four hundred. Forty leads, eight jobs won, thirty euro a lead. Colm Reilly accepted the bathroom quote. And Siobhán Maher's boiler quote runs out on {in:2} with no reply."},
      {target:"operations", text:"On jobs. Today's plan is covered. The Rathmines project has four of its six required jobs signed off, and the last two wait on that delivery. Photos were missing on four of Dara Kelly's last twelve painting visits, which is one for a supervisor review."},
      {target:"coming", text:"{coming}"},
      {target:"agents", text:"While you slept, the agents answered the phones, built today's plan, drafted the Templeogue invoice and found the alternative delivery. Nothing went out without a yes."},
      {target:"clear", text:"Everything else checked out: the crew plan, the on-call rota, van checks, hire stock and every connection. That's you briefed, {owner}."}
    ]
  }
};
