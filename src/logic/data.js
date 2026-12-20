/* Demo data and pure helpers for the Pulse prototype (A1 Tradesmen, Walkinstown, Dublin 12).
   Everything here is fictional demo data except the company and Eugene Murphy. */

const INK="var(--ink)", BODY="var(--body)", DIM="var(--dim)", FAINT="var(--faint)";
const LIME="var(--accent)", GREEN="var(--ok)", AMBER="var(--warn)", RED="var(--bad)", NEUTRAL="var(--neutral)";
const MONO="var(--mono)";

const ICONS = {
  navHome:"M12 3.2 3.6 9.1v10a1.5 1.5 0 0 0 1.5 1.5h13.8a1.5 1.5 0 0 0 1.5-1.5v-10L12 3.2Z M8.9 13.1h2l1-2.6 1.5 5 1.1-2.4h1.6",
  navAgents:"M12 2.4v2.3 M12 2.4a.9.9 0 1 0 0-.02 M8.2 6.5h7.6A2.2 2.2 0 0 1 18 8.7v5.1a2.2 2.2 0 0 1-2.2 2.2H8.2A2.2 2.2 0 0 1 6 13.8V8.7a2.2 2.2 0 0 1 2.2-2.2Z M9.9 10.6v1.4 M14.1 10.6v1.4 M6 10h-1.9 M18 10h1.9 M9.2 18.6h5.6 M9.2 21.2h5.6",
  navDash:"M4 5.6h7.2v5.1H4V5.6Z M13.6 5.6H20v8.6h-6.4V5.6Z M4 13.1h7.2v5.3H4v-5.3Z M13.6 16.6H20v1.8h-6.4v-1.8Z",
  navWork:"M9.4 4.4h5.2a1.4 1.4 0 0 1 1.4 1.4v1.1h2.4A1.6 1.6 0 0 1 20 8.5v9.1a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 17.6V8.5a1.6 1.6 0 0 1 1.6-1.6H8V5.8a1.4 1.4 0 0 1 1.4-1.4Z M8 6.9h8 M9.6 13.3l1.8 1.8 3.4-3.6",
  navRecords:"M12 3.6c3.9 0 7 1.1 7 2.5S15.9 8.6 12 8.6 5 7.5 5 6.1 8.1 3.6 12 3.6Z M5 6.1v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6.1 M5 11.8v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-5.7",
  navActivity:"M4.6 4.6h14.8A1.6 1.6 0 0 1 21 6.2v11.6a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 17.8V6.2a1.6 1.6 0 0 1 1.6-1.6Z M6 12.4h2.2l1.5-4.1 2.3 8 1.9-5.4 1.2 1.5H18",
  navAdmin:"M12 2.9 5 5.6v5.9c0 4 2.8 7.1 7 8.6 4.2-1.5 7-4.6 7-8.6V5.6L12 2.9Z M12 8.6a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z M8.8 16.3a3.6 3.6 0 0 1 6.4 0",
  helios:"M21 11.5a8.4 8.4 0 0 1-9 8.4 9.9 9.9 0 0 1-4-.8L3 21l1.9-4.9A8.3 8.3 0 0 1 4 11.5 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z M8 12h1.6l1.2-2.6 1.6 5 1.4-2.4H16",
  inbox:"M3 13h4l1.5 3h7l1.5-3h4 M3 13l2.4-7A2 2 0 0 1 7.3 4.6h9.4a2 2 0 0 1 1.9 1.4L21 13v4.4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V13Z",
  work:"M6 4.6h12a1.6 1.6 0 0 1 1.6 1.6v12.2A1.6 1.6 0 0 1 18 20H6a1.6 1.6 0 0 1-1.6-1.6V6.2A1.6 1.6 0 0 1 6 4.6Z M8.4 10.4l1.9 1.9 3.9-3.9 M8.4 15.6h7.2",
  approvals:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  insights:"M4.5 19.5V13 M9.7 19.5V7.5 M14.9 19.5v-8 M20 19.5V5",
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  orgs:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5 M7.5 15.5h2.5",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  locations:"M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z",
  visits:"M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z M9 13.5l1.6 1.6 3.4-3.4",
  autos:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  agents:"M8.5 3.6h7A2.4 2.4 0 0 1 17.9 6v5.6a2.4 2.4 0 0 1-2.4 2.4h-7A2.4 2.4 0 0 1 6.1 11.6V6a2.4 2.4 0 0 1 2.4-2.4Z M9.6 8.2h.01 M14.4 8.2h.01 M12 14v2.6 M7.6 20.4h8.8 M12 16.6c-2.4 0-4.4 1.7-4.4 3.8h8.8c0-2.1-2-3.8-4.4-3.8Z",
  dash:"M4.4 4.4h6v6h-6v-6Z M13.6 4.4h6v3.6h-6V4.4Z M13.6 11.6h6v8h-6v-8Z M4.4 14h6v5.6h-6V14Z",
  files:"M5 7.2a1.8 1.8 0 0 1 1.8-1.8h3l1.8 2.2h5.6A1.8 1.8 0 0 1 19 9.4v7.4a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 16.8V7.2Z",
  pulseLine:"M2.5 12.5h3.6l2.1-6.4 3.2 12.2 2.6-8.4 1.8 2.6h5.7",
  records:"M6.4 3.6h7.4l4.2 4.2v12.6H6.4V3.6Z M13.4 3.8v4.2h4.2 M9 12.4h6 M9 16h4",
  tree:"M4.5 6h5 M4.5 12h5 M4.5 18h5 M12.5 6h7 M12.5 12h7 M12.5 18h7",
  graph:"M7 7.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M17.6 10.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M9.4 21.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M8.6 6.4l7.6 2.6 M15.8 11.4l-5.6 5.2",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  brief:"M3.5 17.5h17 M7 17.5a5 5 0 0 1 10 0 M12 5v2.6 M5.4 9.9l1.8 1.3 M18.6 9.9l-1.8 1.3 M9 20.5h6",
  /* A1 Tradesmen client pages (src/a1, src/views/pages/a1). */
  a1Calls:"M5 4.5h3.6l1.7 4.2-2.2 1.4a10.8 10.8 0 0 0 5.8 5.8l1.4-2.2 4.2 1.7V19a1.5 1.5 0 0 1-1.6 1.5C10.5 20 4 13.5 3.5 6.1A1.5 1.5 0 0 1 5 4.5Z",
  a1Dispatch:"M3 7.5h10.5v9H3v-9Z M13.5 10.5h4l3 3v3h-7v-6Z M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  a1Jobs:"M9 4.5h6v2.5H9V4.5Z M7 5.8H6a1.5 1.5 0 0 0-1.5 1.5v11A1.5 1.5 0 0 0 6 19.8h12a1.5 1.5 0 0 0 1.5-1.5v-11A1.5 1.5 0 0 0 18 5.8h-1 M8.5 11.5h7 M8.5 15h4.5",
  a1Sales:"M4 10v4h3l8 4.5v-13L7 10H4Z M18 9.5a3.5 3.5 0 0 1 0 5 M7 14v4.5h2.5",
  a1Perf:"M4.5 17a8 8 0 1 1 15 0 M12 13l4-4.5 M12 14.2a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Z",
  a1Crew:"M8 3.5h8A1.5 1.5 0 0 1 17.5 5v14a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V5A1.5 1.5 0 0 1 8 3.5Z M10.5 17.5h3"
};

/* Ontology stays first and is never removed (PulseLogic enforces this too). */
const REC_SECTIONS = [
  {id:"ontology", label:"Ontology", blurb:"How every record connects: entities, predicates and the paths between them."},
  {id:"files", label:"Files", blurb:"Documents, contracts and certificates, indexed where Helios can read them."},
  {id:"contacts", label:"Contacts", blurb:"Every person the business deals with, staff and external."},
  {id:"data", label:"Data", blurb:"The tools that used to be silos, the one database they feed, and each team's tables."}
];

/* [name, role, email, organisation, tag, colour]. Tags: staff, customer, supplier, watch.
   A homeowner's organisation is their surname and area, the way a job is filed. */
const CONTACTS = [
  ["Sinéad Walsh","Duty coordinator","sinead@a1-demo.example","A1 Tradesmen","staff","var(--accent)"],
  ["Conor Daly","Scheduler","conor@a1-demo.example","A1 Tradesmen","staff","#9fd6f0"],
  ["Orla Keane","Commercial lead","orla@a1-demo.example","A1 Tradesmen","staff","#e6c78a"],
  ["Declan Farrell","Contracts manager","declan@a1-demo.example","A1 Tradesmen","staff","#c8b4f0"],
  ["Marek Nowak","Accounts","marek@a1-demo.example","A1 Tradesmen","staff","#a8e0c0"],
  ["Aoife Byrne","Plumber and gas boiler engineer","aoife@a1-demo.example","A1 Tradesmen","staff","#e2a08c"],
  ["Tomasz Kowalski","Plumber and heating engineer","tomasz@a1-demo.example","A1 Tradesmen","staff","#9fd6f0"],
  ["Dara Kelly","Painter","dara@a1-demo.example","A1 Tradesmen","staff","#e6c78a"],
  ["Kevin Doyle","Hire driver and groundworker","kevin@a1-demo.example","A1 Tradesmen","staff","#c8b4f0"],
  ["Fiona Brady","Owner","fiona.brady@example.ie","The Corner Press","customer","#9fd6f0"],
  ["Brian Halpin","Property manager","brian.halpin@example.ie","Halpin Property Management","watch","#e6c78a"],
  ["Paul Hennessy","Homeowner","paul.hennessy@example.ie","Hennessy, Templeogue","customer","#a8e0c0"],
  ["Joan Whelan","Homeowner","joan.whelan@example.ie","Whelan, Kimmage","customer","#e2a08c"],
  ["Niamh Gallagher","Homeowner","niamh.gallagher@example.ie","Gallagher, Terenure","customer","#c8b4f0"],
  ["Gary Lawlor","Trade desk","gary.lawlor@example.ie","Liffey Plumbing Supplies","supplier","#9fd6f0"],
  ["Eileen Roche","Account manager","eileen.roche@example.ie","Southside Trade Supplies","supplier","#c8b4f0"]
];

const FILE_TREE = [
  {type:"folder", id:"f-org", name:"Customers", depth:0},
  {type:"file", id:"fl-1", name:"The Corner Press, P-207 contract.pdf", depth:1, parent:"f-org", indexed:true,
   path:"Customers / The Corner Press", title:"The Corner Press, P-207 contract",
   facts:[["TYPE","PDF · 8 pages"],["ADDED","6 Oct 2026"],["INDEXED","All 8 pages"],["OWNER","Declan Farrell"]],
   body:["The contract for the Rathmines shop refurbishment, project P-207. It lists six required jobs, and each one is signed off before the next trade starts.",
     "Four of the six are signed off. The plumbing fit-out with Tomasz Kowalski and the painting with Dara Kelly are the two still to go, in that order.",
     "Any added cost needs Eugene Murphy's approval, which is why the €85 delivery charge from Southside Trade Supplies sits in Actions."],
   links:[["The Corner Press","org"],["Fiona Brady","person"],["P-207","order"]]},
  {type:"file", id:"fl-2", name:"Halpin Property Management, maintenance agreement.pdf", depth:1, parent:"f-org", indexed:true,
   path:"Customers / Halpin Property Management", title:"Halpin Property Management, maintenance agreement",
   facts:[["TYPE","PDF · 5 pages"],["ADDED","14 Feb 2025"],["INDEXED","All 5 pages"],["OWNER","Orla Keane"]],
   body:["The standing agreement for reactive call-outs at the Halpin Property Management buildings in Rathfarnham: plumbing, roofing and painting at agreed day rates.",
     "Invoices are on thirty-day terms. One from October is 64 days old, which is why the account is on watch.",
     "Either side can end the agreement with sixty days' notice."],
   links:[["Halpin Property Management","org"],["Brian Halpin","person"],["INV-2291","invoice"]]},
  {type:"folder", id:"f-cert", name:"Certificates", depth:0},
  {type:"file", id:"fl-3", name:"Aoife Byrne, gas registration 2026.pdf", depth:1, parent:"f-cert", indexed:true,
   path:"Certificates / Engineers", title:"Aoife Byrne, gas registration 2026",
   facts:[["TYPE","PDF · 2 pages"],["EXPIRES","14 Mar 2027"],["INDEXED","Both pages"],["OWNER","Conor Daly"]],
   body:["Registration as a gas installer covering domestic boilers, valid to 14 March 2027.",
     "The renewal reminder goes out sixty days before that date, to Aoife and to the scheduler."],
   links:[["Aoife Byrne","person"],["Certificate renewal reminder","workflow"]]},
  {type:"file", id:"fl-4", name:"Public liability, 2026.pdf", depth:1, parent:"f-cert", indexed:false,
   path:"Certificates / Insurance", title:"Public liability, 2026",
   facts:[["TYPE","PDF · 12 pages"],["EXPIRES","1 Apr 2027"],["INDEXED","Not indexed"],["OWNER","Marek Nowak"]],
   body:["The public liability policy for the Walkinstown yard and every site the crews work on. Not indexed, so Helios cannot answer questions from it yet.",
     "Indexing it would let a commercial customer's request for proof of cover be answered from the record."],
   links:[["Walkinstown yard","location"],["Rathmines site (P-207)","location"]]},
  {type:"folder", id:"f-fin", name:"Finance", depth:0},
  {type:"file", id:"fl-5", name:"INV-2291.pdf", depth:1, parent:"f-fin", indexed:true,
   path:"Finance / Invoices", title:"INV-2291",
   facts:[["TYPE","PDF · 1 page"],["VALUE","€6,840"],["AGE","64 days"],["OWNER","Marek Nowak"]],
   body:["The oldest unpaid invoice on the ledger and the reason Halpin Property Management is on watch.",
     "Two reminders have gone out. The third is drafted and waiting on Marek Nowak inside the chase routine."],
   links:[["Halpin Property Management","org"],["Chase unpaid invoices","workflow"]]},
  {type:"file", id:"fl-6", name:"Month-end close, November.xlsx", depth:1, parent:"f-fin", indexed:false,
   path:"Finance / Close", title:"Month-end close, November",
   facts:[["TYPE","XLSX · 9 sheets"],["ADDED","1 Dec 2026"],["INDEXED","Not indexed"],["OWNER","Marek Nowak"]],
   body:["The working file behind the November close. Cash collected came in at €154.3k against €149k in October.",
     "Spreadsheets are stored but not indexed by default. The numbers Helios quotes come from the ledger, not from here."],
   links:[["Cash","area"],["Month-end close pack","workflow"]]}
];

const ONTO_NODES = [
  ["Organisation","entity",500,300,1,"Customers and suppliers, homes and businesses alike. Balances arrive from the ledger through the record spine."],
  ["Person","entity",300,190,1,"One entity for office staff, crews and customer contacts, scoped by role rather than split in two."],
  ["Site","entity",700,190,1,"Where the work happens: the Walkinstown yard, a customer's home or a project site."],
  ["Team","entity",250,430,1,"Trades and the office are records, so the team scope on a grant resolves against them."],
  ["Job","entity",690,430,1,"A call-out, or one step of a project. Queues are one permission-filtered query."],
  ["Approval","entity",850,320,0,"A request and its steps. Each decision is written as the person who made it."],
  ["Invoice","ledger",390,95,0,"Read through the spine. Xero stays the source of truth."],
  ["Quote","ledger",620,95,0,"Quotes sent and won, linked to the customer who asked for them."],
  ["Visit","module",860,470,0,"A crew on site, with its arrival time, close-out photos and sign-off."],
  ["File","entity",140,300,0,"Documents against any record. Indexed pages are what Helios can read."],
  ["works at","predicate",395,240,0,"Person → Organisation."],
  ["located at","predicate",605,240,0,"Organisation → Site."],
  ["member of","predicate",360,370,0,"Person → Team."],
  ["relates to","predicate",600,370,0,"Job → anything."],
  ["attached to","predicate",140,372,0,"File → anything."]
];

const ONTO_EDGES = [
  [500,300,300,190],[500,300,700,190],[500,300,250,430],[500,300,690,430],
  [500,300,850,320],[500,300,390,95],[500,300,620,95],[500,300,140,300],
  [300,190,250,430],[700,190,860,470],[690,430,850,320],[690,430,860,470],
  [300,190,140,300],[390,95,620,95]
];

const REC_TEMPLATES = [
  ["Field sheet","Records","Labelled fields in a grid: the default for a person, organisation or location.",
   "M5 5.5h14v13H5v-13Z M5 10h14 M12 10v8.5","grid"],
  ["Contact card","Records","A portrait, key fields and every linked record in one compact panel.",
   "M12 11.5a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8Z M5.5 19c.8-3 3.3-4.7 6.5-4.7s5.7 1.7 6.5 4.7","card"],
  ["Directory","Records","A sortable table of many records at once, built for lists.",
   "M4.5 6.5h15 M4.5 12h15 M4.5 17.5h15 M4.5 6.5h.01 M4.5 12h.01 M4.5 17.5h.01","rows"],
  ["Timeline","Case work","Ordered events with who did what and when. Good for a case or a claim.",
   "M12 3.5v17 M12 7.5h6 M12 13h-6 M12 18h6","timeline"],
  ["Kanban board","Case work","Cards in columns by status. For anything that moves through stages.",
   "M5 5h4.5v14H5V5Z M9.75 5h4.5v9h-4.5V5Z M14.5 5H19v6h-4.5V5Z","kanban"],
  ["Checklist","Case work","Ticked steps in order, with an owner and a due date on each.",
   "M5 6.5h2l1.4 1.4L11 5.5 M5 12.5h2l1.4 1.4 2.6-2.4 M5 18.5h2l1.4 1.4 2.6-2.4 M15 6.5h4 M15 12.5h4 M15 18.5h4","checklist"],
  ["Ledger","Finance","Rows and running totals. For anything with amounts and dates.",
   "M4 6h16 M4 12h16 M4 18h16 M9 3.5v17","ledger"],
  ["Invoice","Finance","Line items, totals and a status, built to be sent, not just stored.",
   "M7 3.5h10v17H7v-17Z M9.5 8h5 M9.5 11.5h5 M9.5 15h3","invoice"],
  ["Document","Notes","Long-form text with linked records pulled out down the side.",
   "M7 3.5h7l5 5v12H7v-17Z M14 3.7v5h5 M10 13h6 M10 16.5h4","document"],
  ["Gallery","Notes","A wall of images and files with a caption on each, for a site or a job.",
   "M4.5 6h6v6h-6V6Z M13.5 6h6v6h-6V6Z M4.5 14h6v4h-6v-4Z M13.5 14h6v4h-6v-4Z","gallery"],
  ["Map & locations","Ops","A pinboard of places, with the record's fields beside each pin.",
   "M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z","map"],
  ["Schedule","Ops","A calendar of bookings against this record, with recurring rules.",
   "M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z","schedule"]
];
const REC_TEMPLATE_CATS = ["All","Records","Case work","Finance","Notes","Ops"];

/* ---- admin hub ---- */
/* ---- admin hub: 13 settings areas in five groups ---- */
const PEOPLE = [
  ["Sinéad Walsh","Duty coordinator","sinead@a1-demo.example","Walkinstown yard","active","Admin","2 min ago"],
  ["Conor Daly","Scheduler","conor@a1-demo.example","Walkinstown yard","active","Manager","6 min ago"],
  ["Orla Keane","Commercial lead","orla@a1-demo.example","Walkinstown yard","active","Manager","18 min ago"],
  ["Declan Farrell","Contracts manager","declan@a1-demo.example","Rathmines site","active","Manager","34 min ago"],
  ["Marek Nowak","Accounts","marek@a1-demo.example","Walkinstown yard","active","Admin","11 min ago"],
  ["Aoife Byrne","Plumber and gas boiler engineer","aoife@a1-demo.example","On the road","active","Standard","1 h ago"],
  ["Tomasz Kowalski","Plumber and heating engineer","tomasz@a1-demo.example","Rathmines site","active","Standard","48 min ago"],
  ["Niall Sheridan","Plumber","niall@a1-demo.example","On the road","active","Standard","2 h ago"],
  ["Dara Kelly","Painter","dara@a1-demo.example","Rathmines site","active","Standard","3 h ago"],
  ["Ciara Flynn","Painter","ciara@a1-demo.example","On the road","active","Standard","1 h ago"],
  ["Liam O'Connor","Roofer","liam@a1-demo.example","On the road","active","Standard","2 h ago"],
  ["Seán Brennan","Carpenter and builder","sean@a1-demo.example","Rathmines site","active","Standard","4 h ago"],
  ["Kevin Doyle","Hire driver and groundworker","kevin@a1-demo.example","On the road","active","Standard","25 min ago"],
  ["Fiona Brady","Owner · The Corner Press","fiona.brady@example.ie","Rathmines","external","External","2 days ago"],
  ["Brian Halpin","Property manager · Halpin Property Management","brian.halpin@example.ie","Rathfarnham","inactive","External","19 days ago"]
];
const ROLE_LEVELS = ["Admin","Manager","Standard","External"];
const PERM_KEYS = [["view","View records"],["edit","Edit records"],["approve","Approve payments"]];
const GRANT_DEFS = [
  ["view","View records","Read anything in scope"],
  ["edit","Edit records","Create and change records"],
  ["approve","Approve decisions","Say yes to parked work"],
  ["pay","Release payments","Send money out"],
  ["export","Export data","Download and share out"],
  ["agents","Manage agents","Create and grant agents"],
  ["settings","Change settings","Modules, roles, integrations"],
  ["audit","Read the audit log","Every action, everyone"]
];
const ROLE_SCOPES = ["All records","Their location","Assigned only"];
const DEFAULT_PERMS = {Admin:{view:true,edit:true,approve:true}, Manager:{view:true,edit:true,approve:true},
  Standard:{view:true,edit:true,approve:false}, External:{view:true,edit:false,approve:false}};
const INTEGRATIONS = [
  {name:"Gmail", blurb:"Mail in and out of Pulse. Threads attach to the customer or job they mention, and drafts wait for your yes.", tint:"#ea4335", status:"connected", statusKind:"ok",
   glyph:"M4 7.2 12 13 20 7.2 M4 7.2v10.6h16V7.2 M4 7.2 8.5 4h7L20 7.2",
   lastSync:"2 min ago", usage:"120 emails/day", auth:"OAuth 2.0", scopes:["Read","Send"]},
  {name:"Xero", blurb:"Invoices, payments and credit notes sync both ways, so the ledger and the job record never drift.", tint:"#13b5ea", status:"connected", statusKind:"ok",
   glyph:"M4.5 12a7.5 7.5 0 0 1 12.8-5.3 M19.5 12a7.5 7.5 0 0 1-12.8 5.3 M17.3 4v3.3h-3.3 M6.7 20v-3.3H10",
   lastSync:"4 min ago", usage:"Invoices post as they are released", auth:"OAuth 2.0", scopes:["Read","Write"]},
  {name:"Sage", blurb:"Nightly read of supplier accounts and older job costing, mapped onto Pulse organisations.", tint:"#00d639", status:"read only", statusKind:"warn",
   glyph:"M4 8 12 4.5 20 8 12 11.5 4 8Z M4 13 12 16.5 20 13 M4 18 12 21.5 20 18",
   lastSync:"14 min ago", usage:"4 supplier accounts read nightly", auth:"API key", scopes:["Read"]},
  {name:"HubSpot", blurb:"Enquiries, quotes and customer contacts stay matched to Pulse records without a second address book.", tint:"#ff7a59", status:"connected", statusKind:"ok",
   glyph:"M12 9.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z M12 4v3.4 M12 16.6V20 M4 12h3.4 M16.6 12H20 M6.5 6.5l2.4 2.4 M15.1 15.1l2.4 2.4 M17.5 6.5l-2.4 2.4 M8.9 15.1l-2.4 2.4",
   lastSync:"6 min ago", usage:"1.9k contacts synced", auth:"OAuth 2.0", scopes:["Read","Write"]},
  {name:"WhatsApp Business", blurb:"Arrival messages, crew updates and customer reminders go out from the job, logged against it as they go.", tint:"#25d366", status:"write only", statusKind:"warn",
   glyph:"M4 19.5 5.3 15A7.7 7.7 0 1 1 8.6 18.2L4 19.5Z M8.6 10.3c0 3 2.4 5.4 5.4 5.4",
   lastSync:"11 min ago", usage:"85 messages/day", auth:"API key", scopes:["Send"]},
  {name:"Resend", blurb:"Transactional email for everything Pulse generates: reminders, briefings and receipts.", tint:"var(--accent)", status:"write only", statusKind:"warn",
   glyph:"M3.5 12 20.5 4 16 20l-3.4-6.6L3.5 12Z",
   lastSync:"38 min ago", usage:"60 emails/day", auth:"API key", scopes:["Send"]},
  /* The three "—" below are the not-connected placeholders Settings.tsx compares against. Leave them. */
  {name:"Composio", blurb:"One connector for the long tail of tools, so a new system does not need a new build.", tint:DIM, status:"not connected", statusKind:"off",
   glyph:"M9 3v5 M15 3v5 M6 8h12v3.5a6 6 0 0 1-12 0V8Z M12 17.5V21",
   lastSync:"—", usage:"—", auth:"—", scopes:[]}
];

/* Background catalogue. Each entry is pure CSS so a tile is the real thing at
   thumbnail size, not a picture of it. */
const BG_DEFS = [
  {id:"bloom", name:"Bloom", cat:"Signature",
   css:"background:radial-gradient(60% 48% at 50% 34%, var(--accent-faint), transparent 72%), radial-gradient(44% 38% at 16% 84%, rgba(255,255,255,.05), transparent 70%)",
   thumb:"background:radial-gradient(62% 58% at 46% 34%, var(--accent-soft), transparent 74%), radial-gradient(50% 46% at 82% 84%, rgba(255,255,255,.08), transparent 72%), var(--surface-2)"},
  {id:"mist", name:"Mist", cat:"Signature",
   css:"background:radial-gradient(52% 44% at 24% 22%, rgba(255,255,255,.07), transparent 70%), radial-gradient(56% 46% at 80% 76%, rgba(255,255,255,.05), transparent 72%)",
   thumb:"background:radial-gradient(58% 52% at 24% 22%, rgba(255,255,255,.16), transparent 72%), radial-gradient(60% 54% at 82% 78%, rgba(255,255,255,.10), transparent 74%), var(--surface-2)"},
  {id:"grid", name:"Grid", cat:"Signature",
   css:"background-image:linear-gradient(var(--border) 1px, transparent 1px),linear-gradient(90deg, var(--border) 1px, transparent 1px);background-size:56px 56px;mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%);-webkit-mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%)",
   thumb:"background-color:var(--surface-2);background-image:linear-gradient(var(--border-strong) 1px, transparent 1px),linear-gradient(90deg, var(--border-strong) 1px, transparent 1px);background-size:14px 14px"},
  {id:"none", name:"None", cat:"Signature", css:"", thumb:"background:var(--surface-2)"},

  {id:"aurora", name:"Aurora", cat:"Gradient",
   css:"background:radial-gradient(70% 52% at 18% 8%, var(--bloom-a), transparent 66%), radial-gradient(64% 48% at 84% 22%, var(--bloom-b), transparent 68%), radial-gradient(70% 60% at 50% 104%, var(--bloom-c), transparent 70%);filter:blur(24px)",
   thumb:"background:radial-gradient(72% 60% at 16% 6%, var(--bloom-a), transparent 68%), radial-gradient(66% 54% at 86% 24%, var(--bloom-b), transparent 70%), radial-gradient(74% 66% at 50% 108%, var(--bloom-c), transparent 72%), var(--surface-2)"},
  {id:"horizon", name:"Horizon", cat:"Gradient",
   css:"background:linear-gradient(180deg, transparent 0%, var(--accent-faint) 58%, transparent 100%), radial-gradient(90% 40% at 50% 72%, var(--accent-soft), transparent 70%)",
   thumb:"background:linear-gradient(180deg, var(--surface-2) 0%, var(--accent-faint) 58%, var(--surface-2) 100%), radial-gradient(90% 44% at 50% 74%, var(--accent-soft), transparent 70%)"},
  {id:"dusk", name:"Dusk", cat:"Gradient",
   css:"background:linear-gradient(200deg, var(--bloom-c) -10%, transparent 46%), linear-gradient(20deg, var(--bloom-b) -10%, transparent 52%);opacity:.5",
   thumb:"background:linear-gradient(200deg, var(--bloom-c) -12%, transparent 48%), linear-gradient(20deg, var(--bloom-b) -12%, transparent 54%), var(--surface-2)"},
  {id:"ember", name:"Ember", cat:"Gradient",
   css:"background:radial-gradient(60% 70% at 84% 96%, var(--bloom-a), transparent 64%), radial-gradient(50% 60% at 10% 96%, var(--bloom-c), transparent 66%)",
   thumb:"background:radial-gradient(64% 76% at 84% 100%, var(--bloom-a), transparent 66%), radial-gradient(54% 66% at 8% 100%, var(--bloom-c), transparent 68%), var(--surface-2)"},

  {id:"mesh", name:"Mesh", cat:"Abstract",
   css:"background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:22px 22px;mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%);-webkit-mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%)",
   thumb:"background-color:var(--surface-2);background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:8px 8px"},
  {id:"contour", name:"Contour", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 30% 110%, transparent 0 22px, var(--border) 22px 23px);mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%);-webkit-mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%)",
   thumb:"background:repeating-radial-gradient(circle at 26% 116%, var(--surface-2) 0 9px, var(--border-strong) 9px 10px)"},
  {id:"weave", name:"Weave", cat:"Abstract",
   css:"background:repeating-linear-gradient(48deg, transparent 0 16px, var(--border) 16px 17px), repeating-linear-gradient(-48deg, transparent 0 16px, var(--border) 16px 17px);opacity:.7",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(48deg, transparent 0 7px, var(--border-strong) 7px 8px), repeating-linear-gradient(-48deg, transparent 0 7px, var(--border-strong) 7px 8px)"},
  {id:"halo", name:"Halo", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 50% 50%, transparent 0 46px, var(--accent-line) 46px 47px);mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%);-webkit-mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%)",
   thumb:"background:repeating-radial-gradient(circle at 50% 50%, var(--surface-2) 0 11px, var(--accent-line) 11px 12px)"},
  {id:"drift", name:"Drift", cat:"Abstract",
   css:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%);filter:blur(30px);opacity:.6",
   thumb:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%), var(--surface-2)"},
  {id:"scan", name:"Scanlines", cat:"Abstract",
   css:"background:repeating-linear-gradient(0deg, var(--border) 0 1px, transparent 1px 7px);mask-image:linear-gradient(180deg, #000, transparent 88%);-webkit-mask-image:linear-gradient(180deg, #000, transparent 88%)",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(0deg, var(--border-strong) 0 1px, transparent 1px 5px)"}
];

const THEMES = [
  {id:"dark", label:"Dark", group:"Dark", bg:"#0b0c0b", surface:"#1a1c19", ink:"#f2f3ef", accent:"#c8f04b"},
  {id:"indigo", label:"Indigo", group:"Dark", bg:"#0a0b13", surface:"#1a1b26", ink:"#f0f1fa", accent:"#8b93ff"},
  {id:"slate", label:"Slate", group:"Dark", bg:"#100e0c", surface:"#211c17", ink:"#f4f0ea", accent:"#e8a14a"},
  {id:"plum", label:"Plum", group:"Dark", bg:"#100a10", surface:"#20151f", ink:"#f6eef4", accent:"#f077b0"},
  {id:"ember", label:"Ember", group:"Dark", bg:"#0b0b0b", surface:"#1c1714", ink:"#f7f3ef", accent:"#f4561a"},
  {id:"harbour", label:"A1 dark", group:"Dark", bg:"#0d0c0b", surface:"#161413", ink:"#f6f4f2", accent:"#f26418"},
  {id:"cargo", label:"Cargo", group:"Dark", bg:"#0a0a0a", surface:"#1a1c1a", ink:"#f2f5f2", accent:"#4ade80"},
  {id:"ocean", label:"Ocean", group:"Dark", bg:"#080e12", surface:"#141f25", ink:"#eaf4f8", accent:"#4fd4d0"},
  {id:"graphite", label:"Graphite", group:"Dark", bg:"#111112", surface:"#212124", ink:"#f4f4f5", accent:"#f4f4f5"},
  {id:"light", label:"A1 light", group:"Light", bg:"#f7f3ee", surface:"#ffffff", ink:"#1b1613", accent:"#d0450b"},
  {id:"warm", label:"Warm paper", group:"Light", bg:"#faf5ec", surface:"#fffdf9", ink:"#2a2016", accent:"#c9683f"},
  {id:"mist", label:"Mist", group:"Light", bg:"#eef1f4", surface:"#ffffff", ink:"#141e20", accent:"#0e9f6e"},
  {id:"sand", label:"Sand", group:"Light", bg:"#f6f1e6", surface:"#fffdf7", ink:"#221d12", accent:"#7d5fd6"}
];

const ADMIN_ICONS = {
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  structure:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5",
  shield:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  agent:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5",
  flow:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  plug:"M9 3.5v5 M15 3.5v5 M6.5 8.5h11v3a5.5 5.5 0 0 1-11 0v-3Z M12 17v3.5",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  lock:"M6.5 10.5h11a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19v-7a1.5 1.5 0 0 1 1.5-1.5Z M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3",
  audit:"M8 3.5h8l3.5 3.5v13a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5h2Z M9 12h6 M9 16h4",
  brand:"M12 3.5 14.6 9l6.4.6-4.8 4.2 1.4 6.2-5.6-3.3-5.6 3.3 1.4-6.2L3 9.6 9.4 9 12 3.5Z",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  data:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"
};

const ADMIN_CARDS = [
  {id:"people", group:"ORGANISATION", title:"People & access", icon:"people", tint:"#6ad0f0",
   blurb:"Invite, suspend and offboard the people who use Pulse.",
   tags:["16 people","5 teams","1 yard"], badge:"2 waiting", badgeKind:"warn",
   footer:"Last login checked 4 minutes ago", action:"Review 2 invites",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Add, invite or remove employees","",""],["Create teams and departments","5 teams"],["Assign managers","4 reporting lines"],
     ["Set locations","Walkinstown yard · Rathmines site"],["Suspend accounts","0 suspended"],["View last login","16 people tracked"]]},
  {id:"teams", group:"ORGANISATION", title:"Roles & permissions", icon:"shield", tint:"var(--accent)",
   blurb:"Permission templates, and exactly what each person can reach.",
   tags:["4 roles","64 permissions","3 scopes"],
   heroLabel:"THE QUESTION THIS ANSWERS", heroAction:"Show me what someone can access",
   heroText:"Pick a person and see every record, action and export they can reach, resolved through their grants, not guessed from the menus.",
   footer:"Preview Pulse as another user", action:"Open preview",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Create permission templates","4 in use"],["View, edit, export and delete access","per permission"],
     ["Restrict by team, location or record owner","3 scopes"],["Set approval limits","every added cost on a project"],["Preview Pulse as another user",""]]},
  {id:"structure", group:"ORGANISATION", title:"Company structure", icon:"structure", tint:"#f0c04b",
   blurb:"Who reports to whom, where they work and when.",
   tags:["1 yard","Europe/Dublin","EUR"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Company details","A1 Tradesmen"],["Departments","5"],["Teams","5"],["Locations","1 yard, 1 project site"],
     ["Reporting lines","4"],["Working hours","08:00 to 17:30, Mon to Fri"],["Holidays","Irish public holidays"],
     ["Default currency and timezone","EUR · Europe/Dublin"]]},

  {id:"agents", group:"CONTROL", title:"Agents & AI controls", icon:"agent", tint:"var(--accent)",
   blurb:"What agents may read, what they may do, and where they must stop.",
   tags:["7 agents","318 actions today","€0.62 spent"],
   heroLabel:"GLOBAL CONTROL", heroAction:"Pause every agent",
   heroText:"One switch pauses every agent at once. Anything mid-run finishes its current step and then holds.",
   footer:"Write and external tools always need a yes", action:"Review limits",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Create approved agent roles","7 approved"],["Control which data agents can read","by permission"],
     ["Control which actions agents can take","read · write · external"],["Set approval requirements","all write tools", true],
     ["Set spending and usage limits","€40/month cap"],["Manage agent memory and retention","90 days"]]},
  {id:"wf", group:"CONTROL", title:"Workflow controls", icon:"flow", tint:"#9d8cf5",
   blurb:"The guardrails for anything that runs on its own.",
   tags:["Managers only","2 approval rules","Holds for a person"],
   footer:"Recurring runs live in Work, on the Calendar", action:"Open Work",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Who can create workflows","Managers only"],["Maximum autonomy","proposes, never sends", true],
     ["Approval rules","2 configured"],["When a run needs a person","hold and tell the owner"],
     ["Usage limits","500 runs/day"],["Global pause","all workflows", true],["Default notification settings","inbox only"]]},
  {id:"notif", group:"CONTROL", title:"Notifications", icon:"bell", tint:"#f0994b",
   blurb:"Which events reach people, on which channel, and when not to.",
   tags:["Inbox","WhatsApp","Quiet 19:00 to 07:00"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Which events trigger notifications","14 of 21 events"],["Email","", true],["WhatsApp","", true],
     ["Mobile push","", false],["In-app","", true],["Escalation rules","after 4 hours unread"],
     ["Quiet hours","19:00 to 07:00"],["Daily and weekly summaries","07:00 daily"]]},

  {id:"integrations", group:"SYSTEMS", title:"Integrations", icon:"plug", tint:"#6ad0f0",
   blurb:"Email, accounting, CRM and messaging, and which way data flows.",
   tags:["6 connected","1 available","All live"],
   footer:"Every connection synced in the last hour", action:"Open integrations",
   listLabel:"CONNECTIONS",
   rows:[["Gmail","read and write"],["Xero","read and write"],["Sage","read only"],["HubSpot","read and write"],
     ["WhatsApp Business","write only"],["Resend","write only"],["Composio","not connected"]]},
  {id:"modules", group:"SYSTEMS", title:"Modules & configuration", icon:"modules", tint:"#f0c04b",
   blurb:"Turn modules on, and make Pulse speak the business's own words.",
   tags:["3 installed","1 available","2 renamed terms"],
   heroLabel:"TERMINOLOGY", heroAction:"Edit terminology",
   heroText:"Organisation reads as Customer, and Task reads as Job, everywhere in the interface, including what Helios says back to you.",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Enable or disable modules","3 installed"],["Rename business terminology","2 overridden"],
     ["Create custom fields","9 fields"],["Configure statuses","6 sets"],["Edit record types","7 types"],
     ["Set required information","per record type"],["Manage form layouts","4 layouts"]]},
  {id:"health", group:"SYSTEMS", title:"Data health", icon:"health", tint:"#e2705c",
   blurb:"What Pulse found in the data, and the fix for each.",
   tags:["7 issue types","74 records affected"], badge:"3 fixes ready", badgeKind:"warn",
   footer:"Last scanned 12 minutes ago", action:"Fix 3 automatically",
   listLabel:"ISSUES FOUND",
   trend:[96,91,88,84,80,77,74],
   bySeverity:[["High","31",RED],["Medium","27",AMBER],["Low","16",DIM]],
   issues:[["Duplicate records","21","high","Merge on matching name, phone and Eircode","Fix automatically"],
     ["Missing required fields","9","high","9 customers have no Eircode on file","Fix automatically"],
     ["Jobs with no trade set","11","medium","Call-outs logged before trades were tagged","Review"],
     ["Out-of-date information","16","medium","Not touched in over 18 months","Review"],
     ["Accounts with no owner","1","high","St Agnes Road Crèche has no account owner","Assign"],
     ["Unmatched records","10","low","Photos with no job attached","Review"],
     ["Records needing review","6","low","Flagged by an agent as inconsistent","Review"]],
   rows:[]},

  {id:"security", group:"GOVERNANCE", title:"Security", icon:"lock", tint:"#8fa6ff",
   blurb:"Sign-in, sessions, devices and the keys that reach the API.",
   tags:["SSO on","2FA enforced","3 API keys"], badge:"2 advisories", badgeKind:"warn",
   footer:"2 security recommendations open", action:"Review",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Single sign-on","Google Workspace", true],["Two-factor authentication","enforced", true],
     ["Login policies","30-day session"],["Active sessions","17"],["Approved devices","19"],
     ["IP restrictions","off", false],["Security alerts","on", true],["API keys","3 active"],
     ["Data retention rules","7 years"]]},
  {id:"audit", group:"GOVERNANCE", title:"Audit log", icon:"audit", tint:"#9d8cf5",
   blurb:"A locked history of who changed what. Searchable, exportable, never editable.",
   tags:["Append-only","7-year retention"],
   footer:"Nobody can edit or delete entries", action:"Export",
   listLabel:"WHAT IS RECORDED",
   rows:[["Permission changes","12 this month"],["Employee access","46"],["Data exports","4"],
     ["Integration changes","3"],["Agent actions","2,140"],["Deleted records","2"],["Admin changes","9"]]},
  {id:"datamgmt", group:"GOVERNANCE", title:"Data management", icon:"data", tint:"#5fe0a8",
   blurb:"Import, export, restore and, carefully, delete.",
   tags:["Backup 02:00","30-day restore"],
   footer:"Last backup completed 02:00 today", action:"Run backup",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Import data","CSV, Sage, HubSpot"],["Export data","full or per module"],["Backup status","healthy · 02:00 daily"],
     ["Restore previous versions","30 days available"],["Merge records","21 candidates"],
     ["Data retention","7 years"],["Delete company data","requires two admins"]]},

  {id:"brand", group:"EXPERIENCE", title:"Branding", icon:"brand", tint:"var(--accent)",
   blurb:"Logo, accent colour, templates and how agents appear.",
   tags:["Lime accent","2 templates"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Company logo","a1-tradesmen-mark.svg"],["Pulse accent colour","oklch(0.86 0.19 118)"],
     ["Email templates","3"],["Document templates","2"],["Agent appearance","12 faces · 6 shells"],
     ["Customer-facing portal branding","on", true]]},
  {id:"appearance", group:"EXPERIENCE", title:"Appearance & themes", icon:"brand", tint:"#6ad0f0",
   blurb:"Pick a light or dark theme for how Pulse looks to you.",
   tags:["8 themes","4 dark","4 light"],
   listLabel:"THEMES", rows:[]}
];

/* How each Settings row is changed, keyed by the row's label in ADMIN_CARDS.
   A list = pick one from a menu (include the row's current value). "text" = type it in.
   A row with no entry here is shown as a fact and can't be edited. Re-skin with the rows. */
const ADMIN_CHOICES = {
  "Set approval limits": ["every added cost on a project", "added costs over €100", "added costs over €500", "added costs over €1,000"],
  "Company details": "text",
  "Working hours": "text",
  "Holidays": ["Irish public holidays", "UK bank holidays", "No holidays set"],
  "Default currency and timezone": ["EUR · Europe/Dublin", "GBP · Europe/London", "USD · America/New_York"],
  "Set spending and usage limits": ["€20/month cap", "€40/month cap", "€100/month cap", "No cap"],
  "Manage agent memory and retention": ["30 days", "90 days", "1 year", "Until deleted"],
  "Who can create workflows": ["Admins only", "Managers only", "Everyone"],
  "When a run needs a person": ["hold and tell the owner", "hold and tell the duty coordinator", "hold and tell whoever set it up"],
  "Usage limits": ["100 runs/day", "500 runs/day", "2,000 runs/day"],
  "Default notification settings": ["inbox only", "inbox and email", "inbox and WhatsApp"],
  "Escalation rules": ["after 1 hour unread", "after 4 hours unread", "after 1 day unread", "never"],
  "Quiet hours": ["18:00 to 08:00", "19:00 to 07:00", "22:00 to 06:00", "off"],
  "Daily and weekly summaries": ["07:00 daily", "08:00 daily", "Mondays 08:00", "off"],
  "Login policies": ["8-hour session", "7-day session", "30-day session", "90-day session"],
  "Data retention rules": ["1 year", "3 years", "7 years", "10 years"],
  "Data retention": ["1 year", "3 years", "7 years", "10 years"],
  "Export data": ["full or per module", "full only", "admins only"],
  "Pulse accent colour": "text"
};

const ADMIN_GROUPS = [
  ["ORGANISATION", "repeat(3,1fr)"],
  ["CONTROL", "repeat(3,1fr)"],
  ["SYSTEMS", "repeat(3,1fr)"],
  ["GOVERNANCE", "repeat(3,1fr)"],
  ["EXPERIENCE", "repeat(3,1fr)"]
];

/* ---- activity feeds ---- */
const SRC_TINT = {Gmail:"#f07a9d", Pulse:"var(--accent)", Sage:"#6ad0f0", WhatsApp:"#5fe0a8",
  HubSpot:"#f0994b", Xero:"#8fa6ff", Agent:"var(--accent)"};
const SRC_ABBR = {Gmail:"GM", Pulse:"PL", Sage:"SG", WhatsApp:"WA", HubSpot:"HS", Xero:"XR", Agent:"AI"};

/* [title, note, actor, about, source, status]. An agent's actor is its AGENT_DEFS name, so its
   face shows. A homeowner's "about" is their surname and area, the way CONTACTS files them. */
const DATA_EVENTS = [
  ["New customer created","Colm Reilly was added from a call the Reception agent answered.","Reception agent","Reilly, Walkinstown","Pulse","completed"],
  ["Invoice imported","INV-2318 for €640 arrived from Xero and matched to a completed job.","Xero sync","Dolphin's Barn Dental","Xero","completed"],
  ["Email received","Signed change to the shop counter layout, filed against P-207.","fiona.brady@example.ie","The Corner Press","Gmail","completed"],
  ["File uploaded","P-207 contract.pdf, 8 pages indexed for Helios.","Declan Farrell","The Corner Press","Pulse","completed"],
  ["38 records imported","Nightly Sage read brought in 38 supplier lines across 4 accounts.","Sage sync","4 suppliers","Sage","completed"],
  ["CRM record updated","Quote moved to won after the customer accepted by email.","HubSpot sync","Gallagher, Terenure","HubSpot","completed"],
  ["Form submitted","Web enquiry for a boiler service in Perrystown.","Web form","Nolan, Perrystown","Pulse","completed"],
  ["WhatsApp message received","Close-out photos filed against the visit.","Ciara Flynn","Lynch, Harold's Cross","WhatsApp","completed"],
  ["External system synced","Released invoices posted to Xero and reconciled overnight.","Xero sync","Xero ledger","Xero","completed"]
];

const PEOPLE_EVENTS = [
  ["Sinéad took a call from the duty line","A commercial caller asked for a person. Sinéad booked a roof inspection.","Sinéad Walsh","Halpin Property Management","Pulse","completed"],
  ["Conor changed a booking","Thursday's boiler service moved to 11:00 to suit the customer.","Conor Daly","Kowalczyk, Inchicore","Pulse","completed"],
  ["Eugene approved a quote","Gutter and fascia repair at €1,240, cleared to send.","Eugene Murphy","Clarke, Rathfarnham","Pulse","completed"],
  ["Marek uploaded a report","November month-end close workbook, nine sheets.","Marek Nowak","Walkinstown yard","Pulse","completed"],
  ["Orla edited customer details","Billing contact corrected so invoices reach accounts.","Orla Keane","Dolphin's Barn Dental","Pulse","completed"],
  ["Aoife completed a visit","Boiler service closed out with photos and the customer's sign-off.","Aoife Byrne","Maher, Tallaght","Pulse","completed"],
  ["Delivery change requested","Southside Trade Supplies can deliver tomorrow at 13:00 for €85 extra. Waiting on Eugene.","Declan Farrell","The Corner Press","Pulse","awaiting"],
  ["Billing review requested","J-1019, the boiler replacement at €1,850, was completed four days ago. Waiting on a billing review.","Marek Nowak","Hennessy, Templeogue","Pulse","awaiting"]
];

const AI_EVENTS = [
  ["Reception agent answered a call","A dripping kitchen tap in Drimnagh. Booked for tomorrow morning with Niall Sheridan.","Reception agent","Duffy, Drimnagh","Agent","working"],
  ["Quote follow-up agent qualified a new lead","A bathroom refit enquiry from Google Ads, with photos and a budget.","Quote follow-up agent","Maher, Tallaght","HubSpot","working"],
  ["Dispatch agent updated a schedule","Friday's roof repairs put in order of travel for Liam O'Connor.","Dispatch agent","Walkinstown yard","Agent","working"],
  ["Helios prepared a report","Weekly management one-pager written and filed.","Helios","Management","Agent","working"],
  ["Agent paused for approval","The J-1019 invoice is drafted at €1,850. It needs a billing review before it goes.","Billing agent","Hennessy, Templeogue","Agent","awaiting"],
  ["Job close-out agent checked a visit","Photos and sign-off are in for the hall repaint. Ready for billing.","Job close-out agent","Lynch, Harold's Cross","Agent","completed"],
  ["Project watch agent flagged a late delivery","Sanitaryware for P-207 is two days late from Liffey Plumbing Supplies.","Project watch agent","The Corner Press","Agent","working"],
  ["Briefing Agent posted the morning brief","Four things need you. The rest is in hand.","Briefing Agent","Eugene Murphy","WhatsApp","completed"]
];

const STREAM_DEFS = [
  {id:"data", title:"New data", sub:"Information entering Pulse", pool:DATA_EVENTS, every:3200,
   tint:"#6ad0f0", icon:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"},
  {id:"people", title:"Employee activity", sub:"Decisions people made", pool:PEOPLE_EVENTS, every:6400,
   tint:"#f0c04b", icon:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9"},
  {id:"ai", title:"AI activity", sub:"Agents at work", pool:AI_EVENTS, every:4600,
   tint:"var(--accent)", icon:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5"}
];

/* The side rail. Order is locked (PulseLogic puts it back): Home, Briefing, then the Dashboards
   group (Overview, one dashboard per ASPECT_DEFS area, then any added with Add dashboard), then
   the Workspace group (Agents, Approvals, Records, Work, Activity). Re-skin the labels, icons and
   the two group titles here. Records and Work nest their own tabs from REC_SECTIONS and WORK_SECTIONS. */
const NAV = [
  {label:"Home", icon:"helios", page:"Home"},
  {label:"Briefing", icon:"brief", page:"Brief"},
  {section:"Dashboards"},
  {label:"Overview", icon:"navDash", page:"Dashboard"},
  {section:"Workspace"},
  {label:"Agents", icon:"navAgents", page:"Agents"},
  {label:"Actions", icon:"approvals", page:"Approvals"},
  {label:"Records", icon:"navRecords", page:"Records"},
  {label:"Work", icon:"navWork", page:"Work"},
  {label:"Activity", icon:"pulseLine", page:"Activity", live:true},
  /* A1 Tradesmen client pages. They join the end of the Workspace group (the guard's rule).
     The Approvals slot above is the management Actions queue. My day is the crew view only. */
  {label:"Calls", icon:"a1Calls", page:"Calls"},
  {label:"Dispatch", icon:"a1Dispatch", page:"Dispatch"},
  {label:"Jobs & Projects", icon:"a1Jobs", page:"Jobs"},
  {label:"Sales & Marketing", icon:"a1Sales", page:"Sales"},
  {label:"Performance", icon:"a1Perf", page:"Performance"},
  {label:"My day", icon:"a1Crew", page:"Crew"}
];

/* The signed-in owner: the rail card and the top bar read this. While they are
   Away, delegate takes their approvals. */
const OWNER = {name:"Eugene Murphy", initials:"EM", role:"Managing director", org:"A1 Tradesmen", delegate:"Sinéad Walsh"};

/* The top-bar island and its Today card.
   needs: what only the owner can do, most important first. key = an ITEMS key, so acting
   here clears the inbox item (and the Approvals entry when approval is set). subject names
   the record in short, for the line that confirms what was done.
   raised = minutes ago. due = {in: minutes from now} or {day: days from today, at: "HH:MM"};
   with no deadline give stat instead, the one number that matters.
   act: done = handled with that label, ask = a question for Helios, open = a page.
   busy shows while a done action runs. critical items still reach the owner in Focus or Away.
   updates: for your information. They never badge the island.
   arrival: one live update the island shows once, delay seconds after the app opens. */
/* `by` on a need is the AGENT_DEFS id of the agent that raised it: its face shows on the item. */
const NOTIFY = {
  needs: [
    {key:"delivery", by:"projects", subject:"P-207 delivery", title:"Approve the P-207 delivery", meta:"Southside Trade Supplies has it in stock, €85 extra",
     tone:"accent", raised:26, due:{day:1, at:"13:00"}, dueLabel:"Delivery",
     act:{label:"Approve delivery", done:"Delivery approved", busy:"Booking Southside Trade Supplies for 13:00"},
     open:{page:"Approvals", label:"Open in Actions"}},
    {key:"invoice", by:"billing", subject:"J-1019 invoice", title:"Release the J-1019 invoice", meta:"Boiler replacement, Paul Hennessy, Templeogue. Signed off and not yet billed.",
     tone:"warn", raised:72, stat:{n:"€1,850", u:"to bill"},
     act:{label:"Release invoice", done:"Invoice released", busy:"Sending the invoice to Paul Hennessy"},
     open:{page:"Approvals", label:"Open in Actions"}},
    {key:"collection", by:"dispatch", subject:"J-1027 collection", title:"Allocate the Kimmage skip collection", meta:"Joan Whelan, past its date, no driver. Kevin Doyle has a free 08:00 slot.",
     tone:"warn", raised:140, due:{day:1, at:"08:00"}, dueLabel:"Kevin is free",
     act:{label:"Allocate Kevin", done:"Kevin allocated", busy:"Putting Kevin Doyle on the 08:00 collection"},
     open:{page:"Approvals", label:"Open in Actions"}},
    {key:"evidence", by:"jobs", subject:"Close-out photos", title:"Assign a review of Dara Kelly's close-outs", meta:"Photos missing on 4 of his last 12 painting visits. The target is 95%.",
     tone:"warn", raised:210, stat:{n:"4", u:"of 12"},
     act:{label:"Assign review", done:"Review assigned", busy:"Passing the visits to a supervisor"},
     open:{page:"Approvals", label:"Open in Actions"}}
  ],
  updates: [
    {id:"u-mention", who:"Declan Farrell", person:"declan", text:"mentioned you on “Rathmines plumbing fit-out”", ago:52,
     open:{page:"Jobs"}},
    {id:"u-helios", who:"Helios", text:"put the Google Ads plumbing figures together", ago:124,
     ask:"How is Google Ads plumbing doing?"},
    {id:"u-brief", who:"Briefing Agent", text:"posted your morning brief. Four things need you.", at:"07:00",
     open:{page:"Brief"}}
  ],
  arrival: {id:"u-sinead", who:"Sinéad Walsh", person:"sinead", text:"The duty team has its five calls in hand. None reached you.",
    delay:40, open:{page:"Calls"}}
};

/* Top-bar presence: who is working today. who = a CAL_PEOPLE key (calendarData.js),
   seen = minutes since they were last active in Pulse, where = where they are today.
   Each person's next commitment comes from the calendar seed. */
const TEAM_TODAY = [
  {who:"sinead", role:"Duty coordinator", where:"Walkinstown yard", seen:2},
  {who:"conor", role:"Scheduler", where:"Walkinstown yard", seen:6},
  {who:"declan", role:"Contracts manager", where:"Rathmines site", seen:34},
  {who:"aoife", role:"Plumber and gas boiler engineer", where:"On the road, Tallaght", seen:61}
];

/* Real places for the maps, as [lat, lng]. Re-skin per client.
   places: where each location sits (the names in LOCATIONS and the Operations legend).
   sites: this week's jobs per location, [name, lat, lng, van]; van = a van is on its way there now. */
const GEO = {
  places: {
    "Walkinstown yard": [53.3197, -6.3287],
    "Rathmines site (P-207)": [53.3219, -6.2659]
  },
  sites: {
    "Walkinstown yard": [
      ["Gallagher, Terenure", 53.3098, -6.2835, true],
      ["St Agnes Road Crèche, Crumlin", 53.3220, -6.3100],
      ["Duffy, Drimnagh", 53.3336, -6.3180, true],
      ["Maher, Tallaght", 53.2859, -6.3733, true],
      ["Hennessy, Templeogue", 53.2960, -6.3080],
      ["Whelan, Kimmage", 53.3150, -6.2950],
      ["Halpin Property Management, Rathfarnham", 53.2990, -6.2850, true],
      ["Farrelly, Clondalkin", 53.3220, -6.3950],
      ["Keogh, Ballyfermot", 53.3430, -6.3520, true],
      ["Kowalczyk, Inchicore", 53.3400, -6.3200],
      ["Greenhills Community Centre", 53.3070, -6.3350],
      ["Nolan, Perrystown", 53.3090, -6.3150, true]
    ],
    "Rathmines site (P-207)": [
      ["Lynch, Harold's Cross", 53.3260, -6.2780, true]
    ]
  }
};

/* Inbox items follow the real InboxItem shape: what happened, why it matters, what I can do. */
const ITEMS = {
  delivery:{kind:"Approval", importance:"high", icon:ICONS.approvals, age:"26m",
    title:"P-207 delivery from Southside Trade Supplies, €85 extra",
    why:"The sanitaryware from Liffey Plumbing Supplies is two days late. It blocks the plumbing fit-out, and the painting after it.",
    detail:"Southside Trade Supplies can deliver tomorrow at 13:00 for €85 extra. Tomasz Kowalski starts the plumbing fit-out once it lands and Dara Kelly paints after him. Four of the six required jobs on the Rathmines shop refurbishment are signed off.",
    actionLabel:"Approve delivery", secondaryLabel:"Wait for Liffey", group:"Approvals",
    fields:[{k:"Project",v:"P-207, The Corner Press"},{k:"Raised by",v:"Project watch agent"},{k:"Extra cost",v:"€85"},{k:"Delivery",v:"Tomorrow 13:00"}],
    history:[{when:"Today 08:40",text:"Project watch agent found the Liffey Plumbing Supplies delivery two days late"},{when:"Today 08:52",text:"Southside Trade Supplies offered tomorrow at 13:00 for €85 extra"}]},
  invoice:{kind:"Approval", importance:"high", icon:ICONS.records, age:"1h",
    title:"J-1019 invoice is waiting on a billing review",
    why:"The boiler replacement for Paul Hennessy in Templeogue, €1,850, was completed four days ago.",
    detail:"The Billing agent has the invoice drafted at €1,850 and holds it until someone has reviewed it. Releasing it sends the invoice to the customer and posts it to Xero.",
    actionLabel:"Release invoice", secondaryLabel:"Open the job", group:"Approvals",
    fields:[{k:"Job",v:"J-1019"},{k:"Customer",v:"Paul Hennessy, Templeogue"},{k:"Value",v:"€1,850"},{k:"Completed",v:"Four days ago"}],
    history:[{when:"4 days ago",text:"Boiler replacement completed"},{when:"Today 08:10",text:"Billing agent asked for a billing review"}]},
  collection:{kind:"Task", importance:"high", icon:ICONS.a1Dispatch, age:"2h",
    title:"Skip collection J-1027 has no driver",
    why:"Joan Whelan's skip in Kimmage was due for collection yesterday.",
    detail:"No driver is allocated to the collection. Kevin Doyle is free tomorrow at 08:00. Allocating him puts the job on his day and tells Joan Whelan the new time.",
    actionLabel:"Allocate Kevin", secondaryLabel:"Pick another time", group:"Work",
    fields:[{k:"Job",v:"J-1027"},{k:"Customer",v:"Joan Whelan, Kimmage"},{k:"Was due",v:"Yesterday"},{k:"Free",v:"Kevin Doyle, tomorrow 08:00"}],
    history:[{when:"Yesterday 17:30",text:"The collection passed its day with no driver"},{when:"Today 07:00",text:"Dispatch agent found Kevin Doyle free tomorrow at 08:00"}]},
  evidence:{kind:"Alert", importance:"normal", icon:ICONS.a1Jobs, age:"3h",
    title:"Close-out photos missing on 4 of Dara Kelly's last 12 visits",
    why:"The target is 95% of painting visits closed out with photos.",
    detail:"This needs a supervisor to go through the four visits with Dara. It is a review of how the close-outs were recorded. It is not a disciplinary decision.",
    actionLabel:"Assign review", secondaryLabel:"See the four visits", group:"Alerts",
    fields:[{k:"Painter",v:"Dara Kelly"},{k:"Photos missing",v:"4 of 12 visits"},{k:"Target",v:"95% complete"},{k:"Next step",v:"Supervisor review"}],
    history:[{when:"Today 07:00",text:"Job close-out agent checked the last 12 painting visits"},{when:"Today 07:02",text:"Raised for a supervisor review"}]}
};
const ORDER = ["delivery","invoice","collection","evidence"];

/* What Helios answers, picked by pickAnswer below. Live figures here are the demo's story facts:
   quote them as written and do not add other "today" or "last 30 days" totals.
   Each action label is asked back as a question, so word it to land on another answer. */
const ANSWERS = {
  calls:{tool:"calls_summary", effect:"read",
    text:"48 calls came in today. The AI receptionist handled 43 of them automatically and the duty team took the other 5. None reached you.",
    cols:["Calls today","Handled"],
    rows:[["AI receptionist","43 of 48"],["Duty team","5 of 48"],["Reached Eugene","0"]],
    actions:[["What needs me today?",1],["How is Google Ads plumbing doing?",0]]},
  ads:{tool:"marketing_campaign_report", effect:"read",
    text:"Google Ads for plumbing over the last 30 days: €1,200 of spend brought in 40 leads. 30 qualified, 20 got a quote and 8 were won, for €8,400 booked. That is €30 a lead, €150 a customer and 7x the spend in booked value.",
    cols:["Stage","Last 30 days","Rate","Detail"],
    rows:[["Leads","40","€30 a lead","30 qualified"],["Quotes","20","40% conversion","8 won"],["Booked","€8,400","€150 a customer","7x the €1,200 spend"]],
    actions:[["How are quotes converting?",1],["How many calls came in today?",0]]},
  quotes:{tool:"sales_quotes_find", effect:"read",
    text:"From Google Ads plumbing in the last 30 days, 20 quotes went out and 8 were won: a 40% quote conversion, worth €8,400 booked. The Quote follow-up agent checks in on every open quote so none goes quiet.",
    cols:["Google Ads plumbing","Last 30 days"],
    rows:[["Quotes won","8 of 20"],["Quote conversion","40%"],["Booked","€8,400"]],
    actions:[["How is Google Ads plumbing doing?",1],["What needs me today?",0]]},
  invoice:{tool:"billing_invoices_find", effect:"read",
    text:"J-1019 is the boiler replacement for Paul Hennessy in Templeogue, €1,850. It was completed four days ago and is waiting on a billing review. Release it in Actions and the invoice goes to the customer and posts to Xero.",
    cols:["J-1019","Now"],
    rows:[["Value","€1,850"],["Completed","4 days ago"],["Waiting on","Billing review"]],
    actions:[["What needs me today?",1],["Is everything connected to Xero?",0]]},
  evidence:{tool:"jobs_closeout_check", effect:"read",
    text:"Close-out photos are missing on 4 of Dara Kelly's last 12 painting visits, against a 95% completeness target. The next step is a supervisor review of those four visits with Dara. It is a review of the record, not a disciplinary decision.",
    cols:["Dara Kelly, painting","Last 12 visits"],
    rows:[["Photos missing","4 of 12"],["Completeness target","95%"]],
    actions:[["What needs me today?",1],["Is P-207 on track?",0]]},
  collection:{tool:"dispatch_jobs_find", effect:"read",
    text:"J-1027 is the skip collection for Joan Whelan in Kimmage. It was due yesterday and no driver is allocated. Kevin Doyle is free tomorrow at 08:00, so allocating him in Actions settles it.",
    cols:["J-1027","Now"],
    rows:[["Was due","Yesterday"],["Driver","None allocated"],["Kevin Doyle","Free tomorrow 08:00"]],
    actions:[["Who is free tomorrow?",1],["What needs me today?",0]]},
  project:{tool:"projects_find", effect:"read",
    text:"P-207 is the Rathmines shop refurbishment for The Corner Press. Four of the six required jobs are signed off. The sanitaryware delivery from Liffey Plumbing Supplies is two days late, which blocks the plumbing fit-out with Tomasz Kowalski and then the painting with Dara Kelly. Southside Trade Supplies can deliver tomorrow at 13:00 for €85 extra, and that needs your approval.",
    cols:["P-207","Now"],
    rows:[["Required jobs signed off","4 of 6"],["Liffey Plumbing Supplies delivery","2 days late"],["Southside Trade Supplies, tomorrow 13:00","€85 extra"]],
    actions:[["Who is free tomorrow?",1],["What needs me today?",0]]},
  free:{tool:"dispatch_availability", effect:"read",
    text:"Kevin Doyle is free tomorrow at 08:00, which suits the Kimmage skip collection, J-1027. On the Rathmines shop, Tomasz Kowalski and Dara Kelly are waiting on the sanitaryware, so their day turns on the P-207 delivery decision.",
    cols:["Person","Trade","Tomorrow","Suits"],
    rows:[["Kevin Doyle","Hire driver","Free at 08:00","J-1027 collection"],["Tomasz Kowalski","Plumber","Once the delivery lands","P-207 fit-out"],["Dara Kelly","Painter","After the fit-out","P-207 painting"]],
    actions:[["What is the story with the Kimmage skip?",1],["Is P-207 on track?",0]]},
  needs:{tool:"core_inbox_find", effect:"read",
    text:"Four things need a decision from you, and each is one tap in Actions. Everything else is in hand.",
    cols:["Decision","About","Detail","Raised by"],
    rows:[["Approve delivery","P-207","€85 extra, tomorrow 13:00","Project watch"],["Release invoice","J-1019","€1,850, Paul Hennessy","Billing"],["Allocate Kevin","J-1027","Skip collection, Kimmage","Dispatch"],["Assign review","Dara Kelly","Photos missing, 4 of 12","Job close-out"]],
    actions:[["Is P-207 on track?",1],["How many calls came in today?",0]]},
  message:{tool:"core_whatsapp_draft", effect:"write", confirm:true,
    confirmSummary:"Send Joan Whelan one WhatsApp message with the new time for the J-1027 skip collection in Kimmage.",
    text:"Drafted. This is a write tool, so I have not sent it. The proposal is stored with the exact wording, and confirming sends that wording and nothing else.",
    actions:[["What needs me today?",1]]},
  sync:{tool:"core_operations_health", effect:"read",
    text:"Everything is connected and current. Gmail, Xero, Sage, HubSpot and WhatsApp all synced in the last fifteen minutes, and released invoices post to Xero as they go.",
    actions:[["What needs me today?",1],["How many calls came in today?",0]]},
  fallback:{tool:"core_search", effect:"read",
    text:"I can answer that from the records you have access to. Everything I reach goes through a registered tool with a declared permission. There is no SQL tool, and a record you may not see comes back as not found rather than forbidden.",
    actions:[["What needs me today?",0]]}
};

// Turns a plain-English filter name into a full dashboard area: the "primitive
// vibe-coding" bit: no real backend, just a seeded generator so the same phrase
// always produces the same numbers, with direction and vocabulary nudged by
// keywords in the text (expansion/growth trends up, risk/issue trends down, a
// region/cost/people/ops/customer word picks which metrics show).
function synthesizeCustomArea(name){
  const trimmed = (name || "").trim();
  if (!trimmed) return null;
  let seed = 0;
  for (let i = 0; i < trimmed.length; i++) seed = (seed * 31 + trimmed.charCodeAt(i)) >>> 0;
  const rnd = (n) => (((seed >>> (n % 24)) ^ (seed << ((n * 7) % 13))) >>> 0) % 997 / 997;
  const low = trimmed.toLowerCase();
  const has = (...words) => words.some(w => low.indexOf(w) > -1);
  const growth = has("expansion","growth","launch","scale","pilot","new site","open","opening","grow");
  const risk = has("risk","issue","delay","problem","complaint","fault","incident","churn","decline");
  const dir = risk ? -1 : (growth ? 1 : (rnd(2) > 0.45 ? 1 : -1));

  let vocab = "generic";
  if (has("region","area","dublin","rathmines","tallaght","crumlin","terenure","templeogue","walkinstown","rathfarnham","kimmage","drimnagh"))
    vocab = "region";
  else if (has("cost","spend","budget","saving","margin")) vocab = "cost";
  else if (has("staff","hiring","team","recruit","headcount")) vocab = "people";
  else if (has("supplier","stock","inventory","warehouse","fleet")) vocab = "ops";
  else if (has("customer","client","retention","account")) vocab = "customer";

  const V = {
    region:   {labels:["New enquiries","Jobs won","Revenue","Sites covered"], unit:"EUR BY MONTH"},
    cost:     {labels:["Spend","Cost per job","Supplier spend","Budget used"], unit:"EUR BY MONTH"},
    people:   {labels:["Headcount","Open roles","Time to hire","Retention"], unit:"PEOPLE"},
    ops:      {labels:["Materials on hand","Lead time","Late deliveries","Orders raised"], unit:"DAYS"},
    customer: {labels:["Active customers","Repeat rate","Lapsed","Reviews"], unit:"CUSTOMERS"},
    generic:  {labels:["Volume","Rate","Cost","Coverage"], unit:"ACTIVITY BY MONTH"}
  }[vocab];

  const months = ["Dec","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov"];
  let v0 = 40 + Math.floor(rnd(1) * 220);
  const chart = months.map((m, i) => {
    v0 = Math.max(8, Math.round(v0 * (1 + dir * (0.03 + rnd(i + 3) * 0.07))));
    return [m, v0, String(v0)];
  });
  const metrics = V.labels.map((label, i) => {
    const val = 20 + Math.floor(rnd(i + 5) * 400);
    const pct = 2 + Math.round(rnd(i + 9) * 18);
    const up = dir > 0 ? rnd(i + 12) > 0.25 : rnd(i + 12) > 0.7;
    const bars = [0,1,2,3,4,5,6,7,8].map(k => 0.3 + rnd(i * 3 + k) * 0.7);
    return [label, i === 1 ? pct + "%" : String(val), (up ? "+" : "\u2212") + pct + (i === 1 ? "pt" : "%"), up ? "up" : "down", "vs last month", bars];
  });
  const capName = trimmed.replace(/\b\w/g, c => c.toUpperCase());
  const split = [
    [capName + ", direct", String(Math.round(v0 * 0.5)), "48%", 1],
    ["Existing pipeline", String(Math.round(v0 * 0.3)), "31%", 0],
    ["Everything else", String(Math.round(v0 * 0.2)), "21%", 0]
  ];
  const table = [1,2,3].map(w => [capName + ", week " + w, String(20 + Math.floor(rnd(20 + w) * 200)),
    (dir > 0 ? "+" : "\u2212") + (3 + Math.floor(rnd(23 + w) * 14)) + "%", "Tagged from records mentioning \u201c" + low + "\u201d"]);
  table.push(["Everything else", String(20 + Math.floor(rnd(30) * 200)), "+0%", "Baseline"]);
  return {
    id: trimmed, label: capName, color: "var(--accent)", owner: "CUSTOM DASHBOARD",
    description: "Built from \u201c" + trimmed + "\u201d in plain words, out of the records Pulse already reads. Rename it to tighten it up.",
    kind: "columns", chartTitle: capName + " over time", chartUnit: V.unit,
    chart, splitTitle: "Where \u201c" + low + "\u201d shows up", split,
    tableCols: ["Item","Value","Change","Note"], table,
    metrics, legend: [capName, "Pipeline", "Other"]
  };
}

function pickAnswer(q){
  const s = q.toLowerCase();
  if (/draft|whatsapp|\btext\b|message|let (her|him|them) know/.test(s)) return ANSWERS.message;
  if (/google|\bads?\b|advert|marketing|\bleads?\b|campaign/.test(s)) return ANSWERS.ads;
  if (/quote|conversion|\bwon\b/.test(s)) return ANSWERS.quotes;
  if (/j-?1019|invoice|billing|hennessy|boiler replacement/.test(s)) return ANSWERS.invoice;
  if (/dara|photo|evidence|close-?out|review/.test(s)) return ANSWERS.evidence;
  if (/j-?1027|skip|collection|whelan|kimmage|driver/.test(s)) return ANSWERS.collection;
  if (/p-?207|rathmines|corner press|delivery|sanitaryware|supplier|liffey|southside|project|refurb/.test(s)) return ANSWERS.project;
  if (/\bfree\b|available|cover|kevin|tomorrow/.test(s)) return ANSWERS.free;
  if (/\bcalls?\b|phone|reception|answered|rang/.test(s)) return ANSWERS.calls;
  if (/sync|xero|integration|connect|health|sage|hubspot|gmail/.test(s)) return ANSWERS.sync;
  if (/need|decision|decide|approv|today|changed|morning|action|waiting|overnight/.test(s)) return ANSWERS.needs;
  return ANSWERS.fallback;
}

const ORGS = [
  ["Halpin Property Management","Customer","€6,840","64 days","watch"],
  ["The Corner Press","Customer","€12,400","18 days","active"],
  ["Dolphin's Barn Dental","Customer","€3,180","41 days","active"],
  ["Greenhills Community Centre","Customer","€1,460","9 days","active"],
  ["Liffey Plumbing Supplies","Supplier","€0","0 days","active"],
  ["Southside Trade Supplies","Supplier","€0","0 days","active"]
];
const TEAMS = [
  ["Office","5 members","Sinéad Walsh","core:approval:decide"],
  ["Plumbing and heating","3 members","Aoife Byrne","core:task:update"],
  ["Building, roofing and painting","4 members","Declan Farrell","core:task:update"],
  ["Hire and groundworks","1 member","Kevin Doyle","core:person:view"],
  ["Management","1 member","Eugene Murphy","all core permissions"]
];
/* Keep in step with GEO.places. */
const LOCATIONS = [
  ["Walkinstown yard","Walkinstown, Dublin 12","14 staff","active"],
  ["Rathmines site (P-207)","The Corner Press, Rathmines, Dublin 6","Project site","active"]
];

/* Seven agents, each working on its own. `by` on a NOTIFY need is one of these ids.
   Events, routines and schedules name an agent by its `name` here, so its face shows. */
const AGENT_DEFS = [
  {id:"briefing", name:"Briefing", shape:"crown-pebble", tint:"#191c1f", state:"complete", role:"Reads the whole business every morning and tells you the few things that need you",
   when:"07:02", preview:"Four things need you today.",
   thread:[
     {kind:"stamp", text:"Today 07:00"},
     {kind:"routine", text:"Ran routine", routine:"Morning briefing"},
     {kind:"agent", text:"Morning briefing:", lines:[
       {k:"Project", v:"P-207 · sanitaryware two days late from Liffey Plumbing Supplies"},
       {k:"Billing", v:"J-1019 · €1,850 waiting on a billing review"},
       {k:"Dispatch", v:"J-1027 · the Kimmage skip collection has no driver"},
       {k:"Close-outs", v:"Dara Kelly · photos missing on 4 of his last 12 painting visits"}]},
     {kind:"agent", text:"Four things need you today. Everything else is in hand."},
     {kind:"user", text:"How did the phones go?"},
     {kind:"agent", text:"48 calls today. The AI receptionist handled 43 automatically, the duty team took 5 and none reached you."}
   ]},
  {id:"reception", name:"Reception agent", shape:"rim-capsule", tint:"#1b2430", state:"working", role:"Answers every call, books the job or passes the caller to the duty team",
   when:"09:12", preview:"48 calls today. None reached you.",
   thread:[
     {kind:"stamp", text:"Today 09:10"},
     {kind:"agent", text:"A caller from Halpin Property Management asked for a person about a roof in Rathfarnham. I passed the call to the duty team and Sinéad Walsh booked an inspection."},
     {kind:"user", text:"How many reached me today?"},
     {kind:"agent", text:"None. 48 calls came in today: I handled 43 automatically and the duty team took the other 5."}
   ]},
  {id:"dispatch", name:"Dispatch agent", shape:"low-dome", tint:"#2b1b1e", state:"waiting", role:"Matches every job to a crew and a time, and raises any job with nobody on it",
   when:"07:01", preview:"J-1027 has no driver. Kevin is free tomorrow at 08:00.",
   thread:[
     {kind:"stamp", text:"Today 07:00"},
     {kind:"agent", text:"The skip collection for Joan Whelan in Kimmage, J-1027, was due yesterday and has no driver allocated. Kevin Doyle is free tomorrow at 08:00. Allocating a driver is your call, so it is waiting in Actions."},
     {kind:"user", text:"Anything else with nobody on it?"},
     {kind:"agent", text:"No. Every other job on the board has a crew."}
   ]},
  {id:"jobs", name:"Job close-out agent", shape:"control-cube", tint:"#16241f", state:"waiting", role:"Checks every finished visit for photos and sign-off, then passes it to billing",
   when:"07:02", preview:"Photos missing on 4 of Dara Kelly's last 12 visits.",
   thread:[
     {kind:"stamp", text:"Today 07:00"},
     {kind:"routine", text:"Ran routine", routine:"Close-out check"},
     {kind:"agent", text:"I checked Dara Kelly's last 12 painting visits. Close-out photos are missing on 4 of them, against a 95% completeness target."},
     {kind:"agent", text:"This needs a supervisor review, so I have raised it for you to assign. It is a question about the record, not a disciplinary decision."}
   ]},
  {id:"quotes", name:"Quote follow-up agent", shape:"offset-pebble", tint:"#10282a", state:"working", role:"Follows up every quote and keeps the marketing figures honest",
   when:"Yesterday", preview:"8 of 20 plumbing quotes won.",
   thread:[
     {kind:"stamp", text:"Yesterday 16:40"},
     {kind:"agent", text:"Google Ads plumbing over the last 30 days: 20 quotes went out and 8 were won, a 40% quote conversion, for €8,400 booked."},
     {kind:"user", text:"What does a customer cost us there?"},
     {kind:"agent", text:"€150 a customer, on €1,200 of spend. That is €30 a lead, and the booked value is 7x the spend."}
   ]},
  {id:"billing", name:"Billing agent", shape:"executive-capsule", tint:"#2a2118", state:"waiting", role:"Drafts the invoice when a job is closed out and holds it for review",
   when:"08:10", preview:"J-1019 is waiting on a billing review.",
   thread:[
     {kind:"stamp", text:"Today 08:10"},
     {kind:"agent", text:"J-1019 is ready to bill: the boiler replacement for Paul Hennessy in Templeogue, €1,850, completed four days ago. It is waiting on a billing review."},
     {kind:"agent", text:"Releasing an invoice is a write action, so it waits for your yes in Actions."}
   ]},
  {id:"projects", name:"Project watch agent", shape:"shield", tint:"#241b2e", state:"waiting", role:"Watches every project's required jobs and the deliveries they depend on",
   when:"08:52", preview:"Southside can deliver tomorrow at 13:00 for €85 extra.",
   thread:[
     {kind:"stamp", text:"Today 08:40"},
     {kind:"agent", text:"P-207, the Rathmines shop refurbishment for The Corner Press: four of the six required jobs are signed off. The sanitaryware delivery from Liffey Plumbing Supplies is two days late. That blocks the plumbing fit-out with Tomasz Kowalski, and then the painting with Dara Kelly."},
     {kind:"agent", text:"Southside Trade Supplies can deliver tomorrow at 13:00 for €85 extra. That needs your approval, so it is in Actions."}
   ]}
];

/* Dashboard figures are illustrative and cover closed months only: twelve months to last month.
   Nothing here is a "today" or "last 30 days" total. Those belong to the live pages. */
const KPI_DEFS = {
  revenue:{label:"Revenue", value:"€163,200", delta:"+4.6%", dir:"up", hint:"last month", hero:true},
  cash:{label:"Cash collected", value:"€154,300", delta:"+3.6%", dir:"up", hint:"last month"},
  overdue:{label:"Overdue debt", value:"€6,840", delta:"+€2,150", dir:"down", hint:"60 days+"},
  margin:{label:"Gross margin", value:"36.2%", delta:"+0.8pt", dir:"up", hint:"vs the month before"},
  jobs:{label:"Jobs completed", value:"212", delta:"+9", dir:"up", hint:"last month"},
  nps:{label:"Repeat rate", value:"46%", delta:"+3pt", dir:"up", hint:"customers booking again"},
  pipeline:{label:"Quoted", value:"€86,400", delta:"+11%", dir:"up", hint:"value sent last month"},
  utilisation:{label:"Crew hours", value:"83%", delta:"+1pt", dir:"up", hint:"billable share"}
};

const ASPECT_DEFS = [
  {id:"sales", label:"Revenue", color:"var(--accent)", owner:"ORLA KEANE", description:"Twelve months to last month, by trade and by account.",
   kind:"columns", chartTitle:"Revenue by month", chartUnit:"EUR",
   chart:[["Dec",118,"€0k"],["Jan",104,"€0k"],["Feb",112,"€0k"],["Mar",126,"€0k"],["Apr",131,"€0k"],["May",138,"€0k"],["Jun",142,"€0k"],["Jul",136,"€0k"],["Aug",129,"€0k"],["Sep",148,"€0k"],["Oct",156,"€0k"],["Nov",163,"€0k"]],
   splitTitle:"Where it came from",
   split:[["Plumbing and boilers","€62.4k","38%",1],["Construction","€44.1k","27%",0],["Roofing","€24.5k","15%",0],["Painting","€19.6k","12%",0],["Skip and portaloo hire","€12.6k","8%",0]],
   tableCols:["Account","Revenue","Change","Owner"],
   table:[["The Corner Press","€18,600","+22.4%","Declan Farrell"],["Halpin Property Management","€9,840","+6.1%","Orla Keane"],["Dolphin's Barn Dental","€4,260","−8.2%","Orla Keane"],["Greenhills Community Centre","€3,180","+3.4%","Orla Keane"]],
   metrics:[["Revenue","€163,200","+4.6%","up","last month",[.4,.55,.44,.62,.5,.7,.6,.78,1]],
     ["Jobs invoiced","208","+11","up","last month",[.5,.6,.44,.7,.55,.75,.62,.8,.9]],
     ["Average job","€785","+1.2%","up","vs the month before",[.6,.58,.62,.6,.66,.64,.7,.68,.74]],
     ["Commercial share","31%","−2pt","down","of revenue",[.7,.66,.7,.6,.62,.55,.58,.5,.48]]]},
  {id:"marketing", label:"Enquiries", color:"#e6c78a", owner:"ORLA KEANE", description:"Twelve months to last month: enquiries, quotes and what was won.",
   kind:"funnel", funnel:[["Enquiries","412","every channel",412],["Quoted","236","57% of enquiries",236],["Won","109","46% of quotes",109],["Repeat job","38","35% of wins",38]], chartTitle:"Enquiry to repeat job", chartUnit:"CONVERSION",
   chart:[["Dec",268,"268"],["Jan",301,"301"],["Feb",318,"318"],["Mar",334,"334"],["Apr",342,"342"],["May",356,"356"],["Jun",361,"361"],["Jul",348,"348"],["Aug",339,"339"],["Sep",377,"377"],["Oct",396,"396"],["Nov",412,"412"]],
   splitTitle:"Where they came from",
   split:[["Referral","148","36%",1],["Paid search","126","31%",0],["Repeat customers","97","23%",0],["Direct","41","10%",0]],
   tableCols:["Channel","Enquiries","Change","Cost each"],
   table:[["Referral","148","+9.6%","€0.00"],["Paid search","126","+12.5%","€27.40"],["Repeat customers","97","+4.3%","€0.00"],["Direct","41","−2.4%","€0.00"]],
   metrics:[["Enquiries","412","+16","up","last month",[.3,.4,.36,.5,.46,.6,.58,.7,.86]],
     ["Jobs won","109","+7","up","last month",[.2,.3,.24,.4,.36,.5,.44,.6,.7]],
     ["Cost per enquiry","€8.40","−€0.60","up","blended",[.8,.76,.7,.66,.6,.56,.5,.46,.4]],
     ["Repeat rate","46%","+3pt","up","booking again",[.5,.54,.58,.56,.62,.64,.66,.7,.74]]]},
  /* legend = the names in GEO.places. The crew table's last column is the first word of one of them. */
  {id:"operations", label:"Crews", color:"#dcded6", owner:"CONOR DALY", description:"Twelve months to last month: crews, vans and jobs closed out.",
   kind:"stacked", legend:["Walkinstown yard","Rathmines site (P-207)"], stacked:[["Dec",[148,0]],["Jan",[139,0]],["Feb",[151,0]],["Mar",[166,0]],["Apr",[172,0]],["May",[181,0]],["Jun",[188,0]],["Jul",[179,0]],["Aug",[171,0]],["Sep",[196,0]],["Oct",[189,14]],["Nov",[194,18]]], chartTitle:"Jobs completed by month", chartUnit:"JOBS",
   chart:[["Dec",148,"148"],["Jan",139,"139"],["Feb",151,"151"],["Mar",166,"166"],["Apr",172,"172"],["May",181,"181"],["Jun",188,"188"],["Jul",179,"179"],["Aug",171,"171"],["Sep",196,"196"],["Oct",203,"203"],["Nov",212,"212"]],
   splitTitle:"By trade",
   split:[["Plumbing and boilers","96","45%",1],["Painting","42","20%",0],["Roofing","30","14%",0],["Construction","23","11%",0],["Skip and portaloo hire","21","10%",0]],
   tableCols:["Crew","Jobs","On time","Location"],
   table:[["Aoife Byrne","38","96%","Walkinstown"],["Tomasz Kowalski","31","94%","Rathmines"],["Dara Kelly","27","93%","Rathmines"],["Kevin Doyle","29","97%","Walkinstown"],["Unassigned","1","n/a","Walkinstown"]],
   metrics:[["Jobs completed","212","+9","up","last month",[.5,.6,.5,.66,.6,.7,.66,.76,.84]],
     ["First-time fix","91%","+2pt","up","last month",[.4,.5,.6,.5,.66,.6,.72,.8,.9]],
     ["Visits closed out","94%","−1pt","down","with photos, target 95%",[.8,.78,.8,.76,.78,.74,.76,.72,.7]],
     ["Crew hours","83%","+1pt","up","billable share",[.6,.62,.6,.66,.64,.7,.68,.72,.74]]]},
  {id:"finance", label:"Cash", color:"#7fd8a4", owner:"MAREK NOWAK", description:"Twelve months to last month: cash in, debt by age and margin.",
   kind:"area", chartTitle:"Cash collected by month", chartUnit:"EUR",
   chart:[["Dec",109,"€0k"],["Jan",101,"€0k"],["Feb",104,"€0k"],["Mar",117,"€0k"],["Apr",124,"€0k"],["May",129,"€0k"],["Jun",137,"€0k"],["Jul",133,"€0k"],["Aug",126,"€0k"],["Sep",139,"€0k"],["Oct",149,"€0k"],["Nov",154,"€0k"]],
   splitTitle:"Debt by age",
   split:[["0 to 30 days","€38.6k","68%",1],["31 to 60 days","€11.2k","20%",0],["61 to 90 days","€6.8k","12%",0],["90 days plus","€0.0k","0%",0]],
   tableCols:["Account","Balance","Change","Oldest"],
   table:[["Halpin Property Management","€6,840","+45.8%","64 days"],["The Corner Press","€12,400","+18.0%","18 days"],["Dolphin's Barn Dental","€3,180","−6.2%","41 days"],["Greenhills Community Centre","€1,460","−12.0%","9 days"]],
   metrics:[["Cash collected","€154,300","+3.6%","up","last month",[.5,.56,.5,.62,.58,.68,.66,.74,.8]],
     ["Overdue debt","€6,840","+€2,150","down","60 days plus",[.3,.34,.4,.38,.46,.5,.6,.7,.84]],
     ["Gross margin","36.2%","+0.8pt","up","vs the month before",[.6,.62,.6,.64,.64,.66,.68,.7,.72]],
     ["Days to pay","24","+3","down","weighted",[.4,.44,.42,.5,.52,.6,.62,.7,.76]]]},
  {id:"support", label:"Callbacks", color:"#e2705c", owner:"SINÉAD WALSH", description:"Twelve months to last month: return visits and what caused them.",
   kind:"dots", target:10, targetLabel:"Target: 10 callbacks a month or fewer", chartTitle:"Callbacks by month", chartUnit:"COUNT",
   chart:[["Dec",14,"14"],["Jan",16,"16"],["Feb",13,"13"],["Mar",12,"12"],["Apr",13,"13"],["May",11,"11"],["Jun",10,"10"],["Jul",9,"9"],["Aug",11,"11"],["Sep",8,"8"],["Oct",7,"7"],["Nov",6,"6"]],
   splitTitle:"By cause",
   split:[["Workmanship","2","34%",1],["Part fault","2","33%",0],["Customer query","2","33%",0]],
   tableCols:["Site","Callbacks","First-visit fix","Cost"],
   table:[["Halpin Property Management","2","100%","€380"],["Gallagher, Terenure","1","100%","€140"],["Dolphin's Barn Dental","1","100%","€220"],["Reilly, Walkinstown","2","50%","€310"]],
   metrics:[["Open callbacks","6","−1","up","live",[.6,.58,.54,.5,.48,.44,.4,.38,.34]],
     ["First-visit fix","83%","+3pt","up","of callbacks",[.5,.54,.56,.6,.6,.66,.7,.74,.8]],
     ["Warranty cost","€1,050","−€180","up","last month",[.7,.66,.62,.6,.54,.5,.46,.44,.4]],
     ["Repeat faults","2","−1","up","same site",[.5,.5,.46,.4,.4,.36,.3,.3,.26]]]}
];

/* Metrics: what each area's day-by-day activity grid counts, and about how many a
   day, keyed by ASPECT_DEFS id. A new area without an entry counts "records". */
const ASPECT_ACTIVITY = {
  sales:{grid:"Jobs invoiced", unit:"jobs", week:"Jobs invoiced by weekday", rate:9},
  marketing:{grid:"Enquiries", unit:"enquiries", week:"Enquiries by weekday", rate:14},
  operations:{grid:"Jobs completed", unit:"jobs", week:"Jobs by weekday", rate:9.6},
  finance:{grid:"Payments received", unit:"payments", week:"Payments by weekday", rate:8},
  support:{grid:"Callbacks handled", unit:"callbacks", week:"Callbacks by weekday", rate:0.5}
};

/* Add dashboard: one-tap ideas, named the way the owner talks. Each becomes a live dashboard
   built by synthesizeCustomArea. Re-skin per client. */
const DASHBOARD_IDEAS = ["Boiler servicing", "Commercial accounts", "Skip hire", "Rathmines refurbishment", "Callbacks by trade"];

/* AREA items are the ASPECT_DEFS labels. */
const FILTER_GROUPS = [
  {title:"AREA", items:["Revenue","Enquiries","Crews","Cash","Callbacks"]},
  {title:"SPINE", items:["Location","Team","Person","Organisation","Module"]},
  {title:"TIME", items:["This week","This month","This quarter","Year to date"]}
];

/* Routines. An agent's `owner` is its AGENT_DEFS name, so the routine shows under that agent.
   Every run is "ok": the demo shows nothing failing. `saved` is the work the routine has done:
   its count of runs this month. It must start with a number (PulseLogic adds them up) and never
   claims hours or money saved. The figures are illustrative. */
const OPS_DEFS = [
  {id:"o1", name:"Weekly management report", kind:"report", owner:"Briefing Agent", ownerKind:"agent", initials:"BR",
   trigger:"Mon, 08:00", triggerKind:"schedule", next:"3 days", last:"Sent to 5 people", status:"healthy", rate:100, on:true,
   what:"Pulls last week's figures from every area, writes the commentary and sends one page to the office team before Monday's meeting.",
   why:"So Monday's meeting starts with one page everyone has already read.",
   saved:"2 runs this month",
   steps:[["Trigger","Every Monday at 08:00"],["Find","Last week's figures across all five areas"],["Check","Flag anything moving more than 10%"],["Draft","Write the one-page commentary"],["Send","Email the office team"],["Update","File the report against the week"]],
   runs:[["Mon 08:00","1m 12s","ok","5 recipients","€0.04"],["Mon 7 Dec 08:00","1m 04s","ok","5 recipients","€0.04"],["Mon 30 Nov 08:00","58s","ok","5 recipients","€0.03"]]},
  {id:"o2", name:"Chase unpaid invoices", kind:"automation", owner:"Billing agent", ownerKind:"agent", initials:"BA",
   trigger:"Daily, 09:00", triggerKind:"schedule", next:"Tomorrow", last:"1 draft waiting", status:"approval", rate:100, on:true,
   what:"Finds invoices past 14 days, leaves out anything in dispute, drafts a reminder in your tone and parks it for Marek Nowak.",
   why:"So the oldest debt gets attention first, every day.",
   saved:"14 runs this month",
   steps:[["Trigger","Every weekday at 09:00"],["Find","Unpaid invoices older than 14 days"],["Check","Leave out disputed invoices"],["Draft","Write a reminder for each"],["Approval","Marek Nowak reviews","gate"],["Send","Email the customer"],["Update","Record the activity in Pulse"]],
   runs:[["Today 09:00","42s","ok","1 reminder drafted","€0.02"],["Yesterday 09:00","51s","ok","Reminders sent","€0.03"],["Mon 09:00","47s","ok","Reminders sent","€0.03"]]},
  {id:"o3", name:"New enquiry follow-up", kind:"automation", owner:"Quote follow-up agent", ownerKind:"agent", initials:"QF",
   trigger:"New enquiry logged", triggerKind:"event", next:"Event-based", last:"Replied within minutes", status:"healthy", rate:100, on:true,
   what:"Replies to a new enquiry within minutes, asks the two questions a quote always needs, and creates the quote task for Orla Keane.",
   why:"So an enquiry gets a first reply whatever the hour.",
   saved:"38 runs this month",
   steps:[["Trigger","An enquiry is logged in Pulse"],["Find","Match against existing customers"],["Draft","Write the first reply"],["Send","Email or WhatsApp the customer"],["Update","Create a quote task for the commercial lead"]],
   runs:[["Today 16:20","6s","ok","1 enquiry","€0.01"],["Today 15:02","7s","ok","1 enquiry","€0.01"],["Today 11:48","6s","ok","1 enquiry","€0.01"]]},
  {id:"o4", name:"Certificate renewal reminder", kind:"routine", owner:"Conor Daly", ownerKind:"person", initials:"CD",
   trigger:"60 days before renewal", triggerKind:"event", next:"14:20", last:"1 notified", status:"healthy", rate:100, on:true,
   what:"Watches every engineer's registration and each insurance document, and gives sixty days' notice of a renewal date.",
   why:"So a renewal date is known sixty days ahead.",
   saved:"20 runs this month",
   steps:[["Trigger","60 days before a document's renewal date"],["Find","The owner of the certificate"],["Check","Has a renewal already been booked?"],["Send","Notify the owner and the scheduler"],["Update","Create the renewal task"]],
   runs:[["Today 14:20","3s","ok","1 notified","€0.01"],["Yesterday 14:20","4s","ok","0 due","€0.00"],["Fri 14:20","5s","ok","1 notified","€0.01"]]},
  {id:"o5", name:"Morning briefing", kind:"routine", owner:"Briefing Agent", ownerKind:"agent", initials:"BR",
   trigger:"Weekdays, 07:00", triggerKind:"schedule", next:"Tomorrow", last:"Delivered 07:02", status:"healthy", rate:100, on:true,
   what:"Reads the whole business overnight and tells you the few things that need you.",
   why:"So you start the day with a short list and nothing else.",
   saved:"14 runs this month",
   steps:[["Trigger","Every weekday at 07:00"],["Find","Overnight changes across calls, jobs, projects and cash"],["Check","Drop anything already handled"],["Draft","Write the briefing"],["Send","Post to Home and WhatsApp"]],
   runs:[["Today 07:00","22s","ok","1 briefing","€0.02"],["Yesterday 07:00","19s","ok","1 briefing","€0.02"],["Mon 07:00","24s","ok","1 briefing","€0.02"]]},
  {id:"o6", name:"Close-out check", kind:"task", owner:"Job close-out agent", ownerKind:"agent", initials:"JC",
   trigger:"Daily, 07:00", triggerKind:"schedule", next:"Tomorrow", last:"1 review raised", status:"healthy", rate:100, on:true,
   what:"Checks every finished visit for close-out photos and the customer's sign-off, and passes complete jobs to billing.",
   why:"So a job reaches billing with its photos and sign-off together.",
   saved:"20 runs this month",
   steps:[["Trigger","Every day at 07:00"],["Find","Visits completed since the last check"],["Check","Photos and sign-off against the 95% target"],["Approval","A supervisor reviews anything missing","gate"],["Update","Pass complete jobs to billing"]],
   runs:[["Today 07:00","31s","ok","1 review raised","€0.02"],["Yesterday 07:00","28s","ok","All complete","€0.02"]]},
  {id:"o7", name:"Xero invoice sync", kind:"automation", owner:"Billing agent", ownerKind:"agent", initials:"BA",
   trigger:"Hourly", triggerKind:"schedule", next:"On the hour", last:"Up to date", status:"healthy", rate:100, on:true,
   what:"Posts every released invoice into Xero and reconciles what came back.",
   why:"So an invoice is typed once and matches in both places.",
   saved:"470 runs this month",
   steps:[["Trigger","Every hour"],["Find","Released invoices not yet in Xero"],["Send","Post to Xero","external"],["Check","Reconcile what came back"],["Update","Mark them synced"]],
   runs:[["Today 02:14","6s","ok","Posted and reconciled","€0.03"],["Today 01:14","3s","ok","0 new","€0.00"],["Yesterday 23:14","4s","ok","Posted and reconciled","€0.01"]]},
  {id:"o8", name:"Overnight call handover", kind:"routine", owner:"Reception agent", ownerKind:"agent", initials:"RA",
   trigger:"Daily, 07:30", triggerKind:"schedule", next:"Tomorrow", last:"Sent to the duty team", status:"healthy", rate:100, on:true,
   what:"Hands the duty team every call taken overnight: who rang, what they need and what was booked.",
   why:"So the duty team starts the day knowing every overnight call.",
   saved:"20 runs this month",
   steps:[["Trigger","Every day at 07:30"],["Find","Calls answered since 18:00"],["Draft","Write the handover note"],["Send","WhatsApp the duty team"]],
   runs:[["Today 07:30","18s","ok","1 handover","€0.02"],["Yesterday 07:30","21s","ok","1 handover","€0.02"]]},
  {id:"o9", name:"Project delivery watch", kind:"task", owner:"Project watch agent", ownerKind:"agent", initials:"PW",
   trigger:"Weekdays, 08:30", triggerKind:"schedule", next:"Tomorrow", last:"1 change needs approval", status:"approval", rate:100, on:true,
   what:"Checks every supplier delivery against the project plan, and prices another supplier when one runs late.",
   why:"So a late delivery is known before a crew is on site.",
   saved:"14 runs this month",
   steps:[["Trigger","Every weekday at 08:30"],["Find","Deliveries due on each live project"],["Check","Which jobs each delivery holds up"],["Draft","Price another supplier"],["Approval","Eugene approves any added cost","gate"],["Update","Move the jobs that follow"]],
   runs:[["Today 08:30","24s","ok","1 raised for approval","€0.02"],["Yesterday 08:30","21s","ok","1 delivery being watched","€0.02"]]},
  {id:"o10", name:"Arrival messages", kind:"automation", owner:"Dispatch agent", ownerKind:"agent", initials:"DA",
   trigger:"Crew sets off", triggerKind:"event", next:"Event-based", last:"Sent as crews set off", status:"healthy", rate:100, on:true,
   what:"Sends the customer the crew member's name and a time window when the van leaves the job before.",
   why:"So the customer knows who is coming and when.",
   saved:"126 runs this month",
   steps:[["Trigger","A crew marks the job before as complete"],["Find","The next job and its customer"],["Draft","Write the arrival message"],["Send","WhatsApp the customer","external"],["Update","Log it against the job"]],
   runs:[["Today 11:05","4s","ok","1 message","€0.01"],["Today 09:40","4s","ok","1 message","€0.01"]]},
  {id:"o11", name:"Month-end close pack", kind:"report", owner:"Billing agent", ownerKind:"agent", initials:"BA",
   trigger:"1st, 07:00", triggerKind:"schedule", next:"1 Jan 07:00", last:"Delivered 1 Dec", status:"healthy", rate:100, on:true,
   what:"Assembles the close pack: aged debt, margin by trade, cash position and the commentary on what moved.",
   why:"So the month closes from one pack.",
   saved:"1 run this month",
   steps:[["Trigger","First of the month at 07:00"],["Find","Last month's ledger and margin data"],["Check","Reconcile against the bank"],["Draft","Write the commentary"],["Send","Email the pack to Marek Nowak"]],
   runs:[["1 Dec 07:00","3m 42s","ok","1 pack","€0.09"],["1 Nov 07:00","3m 51s","ok","1 pack","€0.09"]]}
];

const OPS_FILTERS = [
  ["all","All"], ["routine","Agent routines"], ["automation","Automations"],
  ["report","Scheduled reports"], ["task","Recurring tasks"], ["approval","Needs approval"]
];

const WORK_SECTIONS = [
  {id:"tasks", label:"Tasks", blurb:"Everything assigned to you or your team, in one permission-filtered list.",
   views:["All tasks","Due tasks","Review","Done"], filters:["Due date","Any status","Anyone","Any due date"]},
  {id:"canvas", label:"Canvas", blurb:"Pages, sheets, trackers and files in one place, filed by client and team.",
   views:[], filters:[]},
  {id:"signatures", label:"Signatures", blurb:"Send a PDF, place the fields, and watch it come back signed.",
   views:[], filters:[]},
  {id:"schedules", label:"Calendar", blurb:"Meetings, agent routines and time blocked for tasks, beside the list of what is next.",
   views:[], filters:[]}
];

/* `who` is a person's initials (PEOPLE, or the owner). */
const WORK_TASKS = [
  {id:"w1", title:"Chase INV-2291, Halpin Property Management", status:"In progress", priority:"High", who:"MN",
   due:"2d overdue", late:true, client:"Halpin Property Management", day:"Today", mins:"25 mins", view:"Due tasks"},
  {id:"w2", title:"Re-plan the Rathmines fit-out around the delivery", status:"In progress", priority:"High", who:"DF",
   due:"Due today", late:false, client:"The Corner Press", day:"Today", mins:"50 mins", view:"Due tasks"},
  {id:"w3", title:"Review the J-1019 invoice", status:"Review", priority:"Medium", who:"EM",
   due:"Due 12:00", late:false, client:"Hennessy, Templeogue", day:"Today", mins:"15 mins", view:"Review"},
  {id:"w4", title:"Sign off November timesheets", status:"Not started", priority:"Medium", who:"SW",
   due:"No due date", late:false, client:"Walkinstown yard", day:"Any day", mins:"Mins", view:"All tasks"},
  {id:"w5", title:"Quote the Greenhills Community Centre repaint", status:"Not started", priority:"High", who:"OK",
   due:"Thursday", late:false, client:"Greenhills Community Centre", day:"Thu", mins:"1 hour", view:"All tasks"},
  {id:"w6", title:"VAT return, November", status:"Done", priority:"Medium", who:"MN",
   due:"Filed Friday", late:false, client:"Walkinstown yard", day:"Fri", mins:"2 hours", view:"Done", done:true}
];

const WORKFLOWS = [
  {name:"Unpaid invoice reminder", state:"live", trigger:"schedule · daily 09:00",
   actions:[["notify.email","write"],["tasks.create","write"]], lastRun:"Today 09:00",
   result:"ok", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]},
  {name:"Approval routing for added project costs", state:"live", trigger:"event · core.approval.created",
   actions:[["approvals.route","read"],["notify.inbox","write"]], lastRun:"Today 08:52",
   result:"ok", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]},
  {name:"Job with no crew", state:"live", trigger:"event · jobs.job.unallocated",
   actions:[["notify.inbox","write"]], lastRun:"Today 07:00",
   result:"ok", resultKind:"ok", runSummary:"11 ok",
   runs:["idle","idle","ok","ok","ok","ok","ok","ok","idle","ok","ok","ok","ok","ok"]},
  {name:"Xero invoice sync", state:"live", trigger:"schedule · hourly",
   actions:[["xero.post","external"]], lastRun:"Today 02:14",
   result:"ok", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]}
];

const SCHEDULES = [
  {id:"s1", name:"Morning briefing", cadence:"Every weekday · 07:00", next:"Tomorrow 07:00", owner:"Briefing agent", on:true, day:1},
  {id:"s2", name:"Close-out check", cadence:"Daily · 07:00", next:"Tomorrow 07:00", owner:"Job close-out agent", on:true, day:1},
  {id:"s3", name:"Xero invoice sync", cadence:"Hourly", next:"On the hour", owner:"Billing agent", on:true, day:0},
  {id:"s4", name:"Project delivery watch", cadence:"Weekdays · 08:30", next:"Tomorrow 08:30", owner:"Project watch agent", on:true, day:3},
  {id:"s5", name:"Month-end close pack", cadence:"1st of the month · 07:00", next:"1 Jan 07:00", owner:"Billing agent", on:true, day:4}
];

const WIDGET_DEFS = [["brief","Morning brief"],["inbox","Agents"],["work","My work"],["activity","Activity"],["kpi","Today's numbers"],["visits","Site visits"]];
const WORK_WIDGETS = [
  {id:"queue", label:"My queue", value:"4", hint:"assigned to you", icon:"work", queue:"mine"},
  {id:"late", label:"Running late", value:"1", hint:"past its due date", icon:"health", queue:"overdue"},
  {id:"unassigned", label:"Unassigned", value:"1", hint:"nobody owns it yet", icon:"teams", queue:"unassigned"},
  {id:"week", label:"Next 7 days", value:"5", hint:"due this week", icon:"visits", queue:"upcoming"}
];
const PERSONALITIES = ["Straight-talking","Warm","Formal","Dry"];
const ANSWER_STYLES = ["Short answers","Show the working","Ask before acting"];
/* Every context source and every registered tool the agent could be granted:
   the builder shows the whole catalogue, grouped, rather than a sample. */
const CONTEXT_DEFS = [
  ["Organisations","records","Customers, suppliers and how they pay"],
  ["People","records","Customer contacts, office staff and crews"],
  ["Files","records","Indexed contracts and certificates"],
  ["Tasks","work","Queues, owners, due dates"],
  ["Site visits","work","Bookings, crews, close-out photos"],
  ["Approvals","work","What is waiting on a decision"],
  ["Invoices","money","Issued, paid, past due"],
  ["Quotes","money","Sent, won, still open"],
  ["Payments","money","Receipts and allocations"],
  ["Activity log","system","Every event, agent and human"],
  ["Modules","system","What this client has installed"],
  ["Insights","system","Saved metrics and trends"]
];
const CONTEXT_SOURCES = CONTEXT_DEFS.map(c => c[0]);
const SKILL_DEFS = [
  ["Search records","read"],["Summarise activity","read"],["Read invoices","read"],
  ["Read site visits","read"],["Check permissions","read"],
  ["Draft email","write"],["Create task","write"],["Update record","write"],
  ["Schedule visit","write"],["Raise approval","write"],
  ["Send email","external"],["Send WhatsApp","external"],["Post to Xero","external"],["Push to HubSpot","external"]
];
/* What the agent builder shows while it trains: [phase, what it read]. */
const TRAIN_PHASES = [
  ["Reading the whole ontology", "3,960 records"],
  ["Learning how this business words things", "task → job"],
  ["Researching trades and call-out work", "12 sources"],
  ["Writing its own system prompt", "1,240 tokens"]
];
/* The two questions the agent asks back once it knows the job. */
const BRIEF_QUESTIONS = [
  {title:"What should it cover?", sub:"Pick as many as you like. We can refine later.",
   options:[["Calendar","Meetings and what is coming up"],["Email","Unread and actionable inbox items"],
            ["Records","Customers and jobs that moved since yesterday"],["Money","Cash, overdue and anything at risk"],
            ["Something else","Tell me in the next message"]]},
  {title:"When should it land?", sub:"One is enough to start.",
   options:[["Every morning 07:30","Before the yard opens"],["Weekdays 08:00","Monday to Friday only"],
            ["Only when something changes","Event-driven, no noise"],["On demand","When you ask for it"]]}
];
/* The words under a name, keyed to the same state the face lights with. */
const STATE_LABELS = {working:"working", thinking:"thinking", waiting:"waiting on you",
  complete:"up to date", attention:"needs you", idle:"idle"};

/* Every agent is a ball with two eyes (components/AgentFace.tsx); this picks its eyes.
   The ids are the ones agents already store, from when they named an outline. */
const FACE_SHAPES = [
  ["crown-pebble","Steady eyes"],["executive-capsule","Round eyes"],["shield","Keen eyes"],
  ["glass-visor","Visor"],["control-cube","Square eyes"],["low-dome","Smiling eyes"],
  ["offset-pebble","Soft eyes"],["rim-capsule","Narrow eyes"],["wide-eyed","Wide eyes"],
  ["precision-brow","Lidded eyes"],["tall-unit","Small eyes"],["soft-asymmetric","One eye"]
];
/* Agent colours. Each pair is [deep, name, shell]: the shell is the bright body
   every theme shows, the deep tone draws the eyes. The first value is the id an
   agent stores. The badge on the shoulder keeps the state, cut out from the body. */
const FACE_TINTS = [
  ["#191c1f","Lemon","#ffd35c"],["#1b2430","Sky","#5eaefc"],["#241b2e","Violet","#a98bff"],
  ["#2a2118","Tangerine","#ff9f5a"],["#16241f","Mint","#4fdaa0"],["#2b1b1e","Coral","#ff7b8f"],
  ["#10282a","Teal","#38cfd0"],["#1f2a10","Lime","#b5e655"]
];

/* ---- ontology graph: generation, Dijkstra traversal, canvas render ---- */
const CLUSTERS = [
  ["Customers",     "#c8f04b", 0.00, 0.62, 46],
  ["People",        "#6ad0f0", 0.90, 0.70, 52],
  ["Files",         "#b06cf0", 1.75, 0.66, 58],
  ["Jobs",          "#f0c04b", 2.55, 0.72, 44],
  ["Invoices",      "#f0567f", 3.35, 0.60, 38],
  ["Site visits",   "#5fe0a8", 4.15, 0.70, 40],
  ["Sites",         "#f0803a", 4.95, 0.64, 30],
  ["Approvals",     "#5f7cf0", 5.65, 0.72, 34]
];

function mulberry(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Hub-and-spoke clusters around a dense phyllotaxis core, in unit space
   (-1..1 on both axes) so the layout is resolution independent. */
const _hexCache = {};
function hexRGB(hex){
  if (_hexCache[hex]) return _hexCache[hex];
  const h = hex.replace("#", "");
  const v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  _hexCache[hex] = v;
  return v;
}


function buildGraph(){
  const rnd = mulberry(20260902);
  const nodes = [], edges = [], adj = [];
  const add = (x, y, z, r, cluster, kind) => {
    nodes.push({x, y, z, r, cluster, kind}); adj.push([]); return nodes.length - 1;
  };
  const link = (a, b) => {
    const dx = nodes[a].x - nodes[b].x, dy = nodes[a].y - nodes[b].y, dz = nodes[a].z - nodes[b].z;
    const w = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.004;
    const id = edges.length;
    edges.push({a, b, w});
    adj[a].push([b, w, id]); adj[b].push([a, w, id]);
  };

  // the core is a filled sphere on a Fibonacci lattice, not a disc
  const CORE = 880, coreIds = [];
  for (let i = 0; i < CORE; i++){
    const t = (i + 0.5) / CORE;
    const phi = Math.acos(1 - 2 * t);
    const theta = i * 2.39996;
    const shell = 0.16 + 0.28 * Math.pow(rnd(), 0.5);
    const grade = rnd();
    coreIds.push(add(
      Math.sin(phi) * Math.cos(theta) * shell * 1.04,
      Math.cos(phi) * shell * 0.96,
      Math.sin(phi) * Math.sin(theta) * shell,
      grade < 0.06 ? 3.4 + rnd() * 1.4 : grade < 0.3 ? 2.1 + rnd() * 0.7 : 1.0 + rnd() * 0.8, 0, "core"));
  }
  // lattice neighbours plus a mesh of chords, so the sphere reads as a volume
  for (let i = 1; i < coreIds.length; i++){
    link(coreIds[i], coreIds[i - 1]);
    if (i >= 13) link(coreIds[i], coreIds[i - 13]);
    if (i >= 21 && i % 2 === 0) link(coreIds[i], coreIds[i - 21]);
    if (i >= 34 && i % 3 === 0) link(coreIds[i], coreIds[i - 34]);
    if (i >= 55 && i % 4 === 0) link(coreIds[i], coreIds[i - 55]);
    if (i >= 89 && i % 5 === 0) link(coreIds[i], coreIds[i - 89]);
    if (i % 6 === 0) link(coreIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // a mid shell between the nucleus and the lobes: the layer that makes it
  // read as a network rather than a ball with satellites
  const MID = 560, midIds = [];
  for (let i = 0; i < MID; i++){
    const t = (i + 0.5) / MID;
    const phi = Math.acos(1 - 2 * t), theta = i * 2.39996 + 0.7;
    const d = 0.52 + 0.16 * Math.pow(rnd(), 0.6);
    const g2 = rnd();
    midIds.push(add(
      Math.sin(phi) * Math.cos(theta) * d * 1.02,
      Math.cos(phi) * d * 0.96,
      Math.sin(phi) * Math.sin(theta) * d,
      g2 < 0.05 ? 2.6 + rnd() * 1.0 : g2 < 0.3 ? 1.6 + rnd() * 0.6 : 0.8 + rnd() * 0.7, 0, "core"));
  }
  for (let i = 0; i < midIds.length; i++){
    if (i >= 1) link(midIds[i], midIds[i - 1]);
    if (i >= 17) link(midIds[i], midIds[i - 17]);
    if (i >= 29 && i % 2 === 0) link(midIds[i], midIds[i - 29]);
    // radial spokes tying the shell to the nucleus
    if (i % 2 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
    if (i % 9 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // clusters ride a sphere: each hub gets its own latitude as well as longitude
  const hubs = [], clusterLeaves = [];
  const onSphere = (lon, lat, d0) => { const d = d0 * 1.22;
    return [Math.cos(lat) * Math.cos(lon) * d * 1.02, Math.sin(lat) * d * 0.96, Math.cos(lat) * Math.sin(lon) * d]; };
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist, leaves] = c;
    const lat = (ci % 2 ? 1 : -1) * (0.26 + rnd() * 0.5);
    const wob = 1.06 + rnd() * 0.16;
    const hp = onSphere(ang, lat, dist * wob);
    const hub = add(hp[0], hp[1], hp[2], 5.4, ci, "hub");
    hubs.push(hub);
    const mine = [];
    clusterLeaves.push(mine);
    for (let k = 0; k < 3; k++) link(hub, coreIds[Math.floor(rnd() * coreIds.length)]);
    for (let k = 0; k < 5; k++) link(hub, midIds[Math.floor(rnd() * midIds.length)]);

    const subs = 5 + Math.floor(rnd() * 4);
    const subIds = [];
    for (let s = 0; s < subs; s++){
      const sa = ang + (rnd() - 0.5) * 0.52, sl = lat + (rnd() - 0.5) * 0.3;
      const sd = dist + 0.08 + rnd() * 0.18;
      const sp = onSphere(sa, sl, sd);
      const sub = add(sp[0], sp[1], sp[2], 3.2, ci, "sub");
      subIds.push(sub);
      link(sub, hub);
      if (s > 0 && rnd() < 0.7) link(sub, subIds[s - 1]);
      const fan = Math.floor((leaves * 7.4) / subs);
      const spread = 0.17 + rnd() * 0.2;
      let prev = -1;
      for (let l = 0; l < fan; l++){
        const la = sa + (rnd() - 0.5) * spread * 2 + (rnd() - 0.5) * 0.06;
        const ll = sl + (rnd() - 0.5) * spread * 1.1;
        const ld = sd + 0.03 + Math.pow(rnd(), 0.8) * 0.17;
        const lp = onSphere(la, ll, ld);
        const lg = rnd();
        const leaf = add(lp[0], lp[1], lp[2],
          lg < 0.08 ? 2.8 + rnd() * 1.2 : lg < 0.34 ? 1.8 + rnd() * 0.6 : 1.0 + rnd() * 0.7, ci, "leaf");
        link(leaf, sub);
        mine.push(leaf);
        if (rnd() < 0.14) link(leaf, hub);
        if (prev >= 0 && rnd() < 0.34) link(leaf, prev);
        if (rnd() < 0.16) link(leaf, midIds[Math.floor(rnd() * midIds.length)]);
        prev = leaf;
      }
    }
  });
  // far satellites hanging off the outer leaves
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist] = c;
    for (let s = 0; s < 7; s++){
      const sa = ang + (rnd() - 0.5) * 1.5, sl = (rnd() - 0.5) * 1.3;
      const sd = dist + 0.42 + rnd() * 0.22;
      const ap = onSphere(sa, sl, sd);
      const anchor = add(ap[0], ap[1], ap[2], 2.4, ci, "sub");
      link(anchor, hubs[ci]);
      const n = 14 + Math.floor(rnd() * 18);
      for (let l = 0; l < n; l++){
        const la = sa + (rnd() - 0.5) * 0.9, ll = sl + (rnd() - 0.5) * 0.7;
        const ld = sd + 0.02 + Math.pow(rnd(), 0.8) * 0.18;
        const p = onSphere(la, ll, ld);
        const leaf = add(p[0], p[1], p[2], 0.8 + rnd() * 0.9, ci, "leaf");
        link(leaf, anchor);
        clusterLeaves[ci].push(leaf);
      }
    }
  });

  // two hub rings and long chords across the sphere
  hubs.forEach((h, i) => {
    link(h, hubs[(i + 1) % hubs.length]);
    link(h, hubs[(i + 2) % hubs.length]);
    if (i % 3 === 0) link(h, hubs[(i + 4) % hubs.length]);
  });
  // neighbouring clusters share records, so their leaves cross-link
  for (let ci = 0; ci < clusterLeaves.length; ci++){
    const a = clusterLeaves[ci], b = clusterLeaves[(ci + 1) % clusterLeaves.length];
    const n = 26 + Math.floor(rnd() * 16);
    for (let k = 0; k < n; k++){
      link(a[Math.floor(rnd() * a.length)], b[Math.floor(rnd() * b.length)]);
    }
    // and a good number reach right across to the far side
    for (let k = 0; k < 12; k++){
      const far = clusterLeaves[(ci + 3) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
    for (let k = 0; k < 8; k++){
      const far = clusterLeaves[(ci + 4) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
  }

  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const n of nodes){
    if (n.x < minX) minX = n.x; if (n.x > maxX) maxX = n.x;
    if (n.y < minY) minY = n.y; if (n.y > maxY) maxY = n.y;
    if (n.z < minZ) minZ = n.z; if (n.z > maxZ) maxZ = n.z;
  }
  const bounds = {minX, maxX, minY, maxY, cx:(minX + maxX) / 2, cy:(minY + maxY) / 2,
    cz:(minZ + maxZ) / 2, w:maxX - minX, h:maxY - minY, d:maxZ - minZ,
    radius: Math.max(maxX - minX, maxY - minY, maxZ - minZ) / 2,
    reach: nodes.reduce((m, n) => Math.max(m, Math.sqrt(n.x * n.x + n.y * n.y + n.z * n.z)), 0)};
  return {nodes, edges, adj, hubs, coreIds, bounds};
}

export {
  INK,
  BODY,
  DIM,
  FAINT,
  LIME,
  GREEN,
  AMBER,
  RED,
  NEUTRAL,
  MONO,
  ICONS,
  REC_SECTIONS,
  CONTACTS,
  FILE_TREE,
  ONTO_NODES,
  ONTO_EDGES,
  REC_TEMPLATES,
  REC_TEMPLATE_CATS,
  PEOPLE,
  ROLE_LEVELS,
  PERM_KEYS,
  GRANT_DEFS,
  ROLE_SCOPES,
  DEFAULT_PERMS,
  INTEGRATIONS,
  BG_DEFS,
  THEMES,
  ADMIN_ICONS,
  ADMIN_CARDS,
  ADMIN_GROUPS,
  ADMIN_CHOICES,
  SRC_TINT,
  SRC_ABBR,
  DATA_EVENTS,
  PEOPLE_EVENTS,
  AI_EVENTS,
  STREAM_DEFS,
  NAV,
  OWNER,
  NOTIFY,
  TEAM_TODAY,
  GEO,
  ITEMS,
  ORDER,
  ANSWERS,
  synthesizeCustomArea,
  pickAnswer,
  ORGS,
  TEAMS,
  LOCATIONS,
  AGENT_DEFS,
  KPI_DEFS,
  ASPECT_DEFS,
  ASPECT_ACTIVITY,
  FILTER_GROUPS,
  DASHBOARD_IDEAS,
  OPS_DEFS,
  OPS_FILTERS,
  WORK_SECTIONS,
  WORK_TASKS,
  WORKFLOWS,
  SCHEDULES,
  WIDGET_DEFS,
  WORK_WIDGETS,
  PERSONALITIES,
  ANSWER_STYLES,
  CONTEXT_DEFS,
  CONTEXT_SOURCES,
  SKILL_DEFS,
  TRAIN_PHASES,
  BRIEF_QUESTIONS,
  STATE_LABELS,
  FACE_SHAPES,
  FACE_TINTS,
  CLUSTERS,
  mulberry,
  _hexCache,
  hexRGB,
  buildGraph
};
