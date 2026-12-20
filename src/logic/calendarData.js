/* Seed data for Work › Calendar. Re-skin per client like data.js.
   Illustrative demo data for A1 Tradesmen: only the company and Eugene Murphy are real.
   Days are relative, so the demo always opens on a full week:
   - series: repeat on ISO weekdays (1 = Monday ... 7 = Sunday)
   - events: day = days from this week's Monday (negative = earlier weeks)
   - tasks: due = days from today */

/* Person keys are the lowercase first name without accents, shared with briefData.js and
   TEAM_TODAY in data.js. `me` is the signed-in owner. Customers keep their own keys. */
export const CAL_PEOPLE = {
  me:      {name:"Eugene Murphy", initials:"EM", tint:"var(--accent)"},
  sinead:  {name:"Sinéad Walsh", initials:"SW", tint:"#9fd6f0"},
  conor:   {name:"Conor Daly", initials:"CD", tint:"#e6c78a"},
  orla:    {name:"Orla Keane", initials:"OK", tint:"#c8b4f0"},
  declan:  {name:"Declan Farrell", initials:"DF", tint:"#e2a08c"},
  marek:   {name:"Marek Nowak", initials:"MN", tint:"#a8e0c0"},
  aoife:   {name:"Aoife Byrne", initials:"AB", tint:"#f0c48a"},
  tomasz:  {name:"Tomasz Kowalski", initials:"TK", tint:"#9fd6f0"},
  niall:   {name:"Niall Sheridan", initials:"NS", tint:"#e6c78a"},
  dara:    {name:"Dara Kelly", initials:"DK", tint:"#c8b4f0"},
  ciara:   {name:"Ciara Flynn", initials:"CF", tint:"#e2a08c"},
  liam:    {name:"Liam O'Connor", initials:"LO", tint:"#a8e0c0"},
  sean:    {name:"Seán Brennan", initials:"SB", tint:"#f0c48a"},
  kevin:   {name:"Kevin Doyle", initials:"KD", tint:"#9fd6f0"},
  fiona:   {name:"Fiona Brady", initials:"FB", tint:"#e6c78a"}
};

/* kind: meeting | call | routine (an agent runs it) | focus (time blocked for work) */
export const CAL_SERIES = [
  {id:"s-brief", title:"Morning briefing", kind:"routine", days:[1,2,3,4,5], start:"07:00", end:"07:30",
   agent:"Briefing agent", note:"Reads calls, jobs, projects and billing overnight and posts the things that need you to Home and WhatsApp."},
  {id:"s-reception", title:"Reception summary", kind:"routine", days:[1,2,3,4,5,6,7], start:"07:30", end:"07:45",
   agent:"Reception agent", note:"Sums up yesterday's calls: who rang, what was booked and what went to the duty team."},
  {id:"s-watch", title:"Project watch", kind:"routine", days:[1,2,3,4,5], start:"08:00", end:"08:20",
   agent:"Project watch agent", note:"Checks each project's required jobs, deliveries and sign-offs, and flags anything that holds up the next trade."},
  {id:"s-ops", title:"Weekly ops meeting", kind:"meeting", days:[1], start:"08:30", end:"09:15",
   who:["me","sinead","conor","declan"], place:"Walkinstown yard"},
  {id:"s-quotes", title:"Quote follow-ups", kind:"routine", days:[2,4], start:"10:00", end:"10:30",
   agent:"Quote follow-up agent", note:"Drafts a follow-up for every quote with no reply after three days and parks it for Orla."},
  {id:"s-billing", title:"Billing run", kind:"routine", days:[1,2,3,4,5], start:"15:00", end:"15:30",
   agent:"Billing agent", note:"Drafts an invoice for every job that passed close-out and parks it for Marek to review."},
  {id:"s-dispatch", title:"Dispatch plan", kind:"routine", days:[1,2,3,4,5], start:"16:00", end:"16:30",
   agent:"Dispatch agent", note:"Builds tomorrow's plan from the booked jobs, each trade's skills and the areas they are in."},
  {id:"s-plan", title:"Confirm tomorrow's plan", kind:"meeting", days:[1,2,3,4,5], start:"16:45", end:"17:00",
   who:["conor","sinead"], place:"Walkinstown yard"},
  {id:"s-oncall", title:"Weekend on-call handover", kind:"routine", days:[5], start:"16:30", end:"17:00",
   agent:"Weekend handover", note:"Sends the open jobs and the on-call rota to whoever has the weekend."},
  {id:"s-closeout", title:"Close-out check", kind:"routine", days:[1,2,3,4,5], start:"17:15", end:"17:35",
   agent:"Job close-out agent", note:"Checks every visit closed today for photos, notes and a customer sign-off, and asks for anything missing."}
];

/* Days from this week's Monday to today (Monday = 0). The live story is told as "today",
   "tomorrow" and "the day after", so those events are placed from TODAY and land on the
   right day whenever the demo is opened. Everything else sits on a fixed day of the week. */
const TODAY = (new Date().getDay() + 6) % 7;

export const CAL_EVENTS = [
  {day:-5, title:"Greenhills Community Centre roof walk", kind:"meeting", start:"10:00", end:"11:00", who:["me","liam"], place:"Greenhills Community Centre"},
  {day:-3, title:"Halpin Property Management account review", kind:"call", start:"13:30", end:"14:15", who:["me","orla"], meet:true},
  {day:1, title:"Supplier call, Naas Road Paint & Decor", kind:"call", start:"09:30", end:"10:00", who:["me","declan"], meet:true},
  {day:2, title:"Surgery refit survey, Dolphin's Barn Dental", kind:"meeting", start:"13:30", end:"14:30", who:["me","sean"], place:"Dolphin's Barn Dental"},
  {day:3, title:"Hire yard review with Kevin", kind:"meeting", start:"13:00", end:"13:45", who:["me","kevin"], place:"Walkinstown yard"},
  {day:4, title:"Project review with Declan", kind:"meeting", start:"09:30", end:"10:30", who:["me","declan"], place:"Walkinstown yard"},
  {day:9, title:"Campaign review with Orla", kind:"meeting", start:"13:00", end:"14:00", who:["me","orla"], place:"Walkinstown yard"},
  {day:10, title:"Ballymount Roofing Supplies account call", kind:"call", start:"10:00", end:"10:45", who:["me","liam"], meet:true},
  {day:11, title:"On-call rota sign-off", kind:"call", start:"09:30", end:"10:00", who:["me","sinead"], meet:true},

  /* Today */
  {day:TODAY, title:"Living room repaint, Eimear Dowling", kind:"focus", start:"08:30", end:"15:30", who:["dara"], place:"Crumlin"},
  {day:TODAY, title:"Radiator replacement, Ronan Clarke", kind:"focus", start:"09:00", end:"12:00", who:["tomasz"], place:"Rathfarnham"},
  {day:TODAY, title:"Boiler service, Halpin Property Management", kind:"focus", start:"10:30", end:"12:30", who:["aoife"], place:"Rathfarnham"},
  {day:TODAY, title:"Skip delivery, Mick Brophy", kind:"focus", start:"10:30", end:"11:30", who:["kevin"], place:"Greenhills"},
  {day:TODAY, title:"Quote review with Orla", kind:"meeting", start:"11:30", end:"12:15", who:["me","orla"], place:"Walkinstown yard"},
  {day:TODAY, title:"Supplier call, Liffey Plumbing Supplies", kind:"call", start:"12:30", end:"12:50", who:["declan"]},
  {day:TODAY, title:"Billing review with Marek", kind:"meeting", start:"16:00", end:"16:30", who:["me","marek"], place:"Walkinstown yard"},

  /* Tomorrow: P-207 as planned. Aoife Byrne is left free from 14:00 to 16:00 and Kevin Doyle at 08:00. */
  {day:TODAY + 1, title:"P-207 plumbing fit-out", kind:"focus", start:"08:00", end:"12:30", who:["tomasz"], place:"The Corner Press, Rathmines"},
  {day:TODAY + 1, title:"Boiler service, Dolphin's Barn Dental", kind:"focus", start:"08:30", end:"10:00", who:["aoife"], place:"Dolphin's Barn"},
  {day:TODAY + 1, title:"P-207 site meeting with Fiona Brady", kind:"meeting", start:"15:30", end:"16:15", who:["me","declan","fiona"], place:"The Corner Press, Rathmines"},

  /* The day after, and on */
  {day:TODAY + 2, title:"P-207 painting", kind:"focus", start:"08:00", end:"16:00", who:["dara"], place:"The Corner Press, Rathmines"},
  {day:TODAY + 2, title:"Roof survey, Halpin Property Management", kind:"meeting", start:"10:00", end:"11:00", who:["liam"], place:"Rathfarnham"},
  {day:TODAY + 3, title:"Portaloo delivery, Pat and Mary Duffy", kind:"focus", start:"10:30", end:"11:30", who:["kevin"], place:"Drimnagh"}
];

/* All-day checklists on the given weekdays. The first one is already ticked on past days. */
export const CAL_CHECKLISTS = [
  {title:"Van checks", days:[1,3,5]},
  {title:"Hire yard count", days:[1,3,5]},
  {title:"Close-out photo review", days:[1,3,5]}
];

/* Up next. leverage: 1 to 5, how much finishing it moves the business. mins: how long it takes. */
export const CAL_TASKS = [
  {title:"Approve the alternative delivery for P-207", due:0, leverage:5, priority:"High", mins:10},
  {title:"Release the invoice for J-1019, Paul Hennessy", due:0, leverage:5, priority:"High", mins:15},
  {title:"Allocate the Kimmage skip collection, J-1027", due:0, leverage:5, priority:"High", mins:10},
  {title:"Reply to Fiona Brady about the Rathmines shop", due:0, leverage:4, priority:"High", mins:15},
  {title:"Ask Declan to review close-out photos on painting visits", due:1, leverage:4, priority:"Medium", mins:20},
  {title:"Read the bathroom refit quote for Deirdre Lynch", due:1, leverage:4, priority:"Medium", mins:30},
  {title:"Sign off last week's timesheets", due:-2, leverage:3, priority:"Medium", mins:20},
  {title:"Answer Greenhills Community Centre on the earlier start", due:0, leverage:3, priority:"Medium", mins:15},
  {title:"Review the Google Ads plumbing campaign with Orla", due:2, leverage:3, priority:"Medium", mins:30},
  {title:"Agree the roof survey scope for Halpin Property Management", due:2, leverage:3, priority:"Medium", mins:30},
  {title:"Confirm next week's on-call rota with Sinéad", due:3, leverage:3, priority:"Medium", mins:15},
  {title:"Check portaloo stock before the Drimnagh job", due:5, leverage:2, priority:"Low", mins:20},
  {title:"Update the new starter page for tradespeople", due:9, leverage:2, priority:"Low", mins:45}
];
