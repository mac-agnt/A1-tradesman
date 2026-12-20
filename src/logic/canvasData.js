/* Seed data for Work › Canvas (pages, sheets, trackers, pipelines and files).
   Re-skin per client like data.js: names, folders, people and contents. */

/* People who own or edit things. "me" is whoever is signed in. */
export const CANVAS_PEOPLE = {
  me:       {name:"Eugene Murphy", short:"Me", initials:"EM", tint:"var(--accent)"},
  sinead:   {name:"Sinéad Walsh", short:"Sinéad Walsh", initials:"SW", tint:"#9fd6f0"},
  conor:    {name:"Conor Daly", short:"Conor Daly", initials:"CD", tint:"#e6c78a"},
  orla:     {name:"Orla Keane", short:"Orla Keane", initials:"OK", tint:"#c8b4f0"},
  declan:   {name:"Declan Farrell", short:"Declan Farrell", initials:"DF", tint:"#e2a08c"},
  marek:    {name:"Marek Nowak", short:"Marek Nowak", initials:"MN", tint:"#a8e0c0"},
  aoife:    {name:"Aoife Byrne", short:"Aoife Byrne", initials:"AB", tint:"#f0c48a"},
  tomasz:   {name:"Tomasz Kowalski", short:"Tomasz Kowalski", initials:"TK", tint:"#8fc7e8"},
  niall:    {name:"Niall Sheridan", short:"Niall Sheridan", initials:"NS", tint:"#d4b0e0"},
  dara:     {name:"Dara Kelly", short:"Dara Kelly", initials:"DK", tint:"#b6e0a0"},
  ciara:    {name:"Ciara Flynn", short:"Ciara Flynn", initials:"CF", tint:"#f0b4c0"},
  liam:     {name:"Liam O'Connor", short:"Liam O'Connor", initials:"LO", tint:"#e8d28a"},
  sean:     {name:"Seán Brennan", short:"Seán Brennan", initials:"SB", tint:"#a0c4f0"},
  kevin:    {name:"Kevin Doyle", short:"Kevin Doyle", initials:"KD", tint:"#c8d4a0"},
  uploaded: {name:"Uploaded", short:"Uploaded", initials:"", tint:""},
  signed:   {name:"Signatures", short:"Signatures", initials:"", tint:""}
};

export const CANVAS_FOLDERS = [
  {id:"clients", name:"Clients", parent:null},
  {id:"corner", name:"The Corner Press", parent:"clients"},
  {id:"halpin", name:"Halpin Property Management", parent:"clients"},
  {id:"greenhills", name:"Greenhills Community Centre", parent:"clients"},
  {id:"homes", name:"Home customers", parent:"clients"},
  {id:"projects", name:"Projects", parent:null},
  {id:"p207", name:"P-207 Rathmines", parent:"projects"},
  {id:"os", name:"Company OS", parent:null},
  {id:"sales", name:"Sales", parent:"os"},
  {id:"accounts", name:"Accounts and finance", parent:"os"},
  {id:"hr", name:"People and HR", parent:"os"},
  {id:"yard", name:"Walkinstown yard", parent:null},
  {id:"hire", name:"Skip and portaloo hire", parent:"yard"},
  {id:"compliance", name:"Compliance", parent:null},
  {id:"proposals", name:"Proposals", parent:null},
  {id:"signed", name:"Signed documents", parent:null},
  {id:"templates", name:"Templates", parent:null}
];

/* kind: page | sheet | tracker | pipeline | pdf | image | file
   access: me (only me) | people (n people) | company | public (link) | records
   ago: minutes since the last activity. live: who has it open right now. */
export const CANVAS_DOCS = [
  {id:"d-p207", title:"P-207 Rathmines programme", kind:"tracker", folder:"p207", owner:"declan", access:"people", people:4, ago:45, shared:true, starred:true, live:["declan","conor"]},
  {id:"d-halpin-plan", title:"Halpin Property Management maintenance plan", kind:"page", folder:"halpin", owner:"orla", access:"people", people:3, ago:130, shared:true, live:["orla"]},
  {id:"d-ops-notes", title:"Ops meeting notes", kind:"page", folder:"os", owner:"me", access:"company", ago:240, shared:true},
  {id:"d-pipeline", title:"Quote pipeline", kind:"pipeline", folder:"sales", owner:"orla", access:"company", ago:60 * 20, starred:true},
  {id:"d-closeout", title:"P-207 close-out evidence checklist", kind:"page", folder:"p207", owner:"declan", access:"people", people:3, ago:60 * 26, shared:true},
  {id:"d-monthend", title:"Month-end close checklist", kind:"tracker", folder:"accounts", owner:"marek", access:"company", ago:60 * 28, shared:true, starred:true},
  {id:"d-prop-greenhills", title:"Greenhills Community Centre roof and hall proposal", kind:"page", folder:"proposals", owner:"me", access:"people", people:2, ago:60 * 30},
  {id:"d-quote", title:"Quote calculator", kind:"sheet", folder:"sales", owner:"orla", access:"company", ago:60 * 72, starred:true, live:["aoife"]},
  {id:"d-prices", title:"Boiler servicing price sheet", kind:"sheet", folder:"sales", owner:"me", access:"company", ago:60 * 24 * 8},
  {id:"d-rota", title:"Crew rota", kind:"sheet", folder:"os", owner:"conor", access:"company", ago:60 * 24 * 2, shared:true, starred:true, live:["conor"]},
  {id:"d-hire", title:"Skip and portaloo hire register", kind:"sheet", folder:"hire", owner:"kevin", access:"company", ago:60 * 24 * 3, shared:true},
  {id:"d-stock", title:"Weekly stock check", kind:"sheet", folder:"yard", owner:"kevin", access:"company", ago:60 * 24 * 4, shared:true},
  {id:"d-playbook", title:"Overdue invoice playbook", kind:"page", folder:"accounts", owner:"marek", access:"company", ago:60 * 24 * 5, shared:true},
  {id:"d-vans", title:"Van fleet costs 2026", kind:"sheet", folder:"accounts", owner:"conor", access:"people", people:2, ago:60 * 24 * 6, shared:true},
  {id:"f-corner-contract", title:"The Corner Press Rathmines contract.pdf", kind:"pdf", folder:"corner", owner:"uploaded", access:"records", ago:60 * 24 * 7, size:"640 KB", pages:6,
   body:["Contract for the refurbishment of The Corner Press shop at Rathmines, project P-207. Six jobs: strip-out, electrical first fix, carpentry and joinery, roof flashing, plumbing fit-out and painting.",
     "Paid in three stages: 30% on signing, 50% when first fix and joinery are signed off, 20% at practical completion.",
     "Variations are agreed in writing before the work starts. VO-02 covers the alternative sanitaryware."]},
  {id:"f-halpin-sites", title:"Halpin Property Management building schedule.pdf", kind:"pdf", folder:"halpin", owner:"uploaded", access:"records", ago:60 * 24 * 12, size:"412 KB", pages:4,
   body:["Schedule 1 to the maintenance agreement: the four commercial buildings in Rathfarnham, Terenure and Rathmines covered by the plan, with boiler make and age for each.",
     "Two scheduled visits a year per building, with a short report and photos after each one."]},
  {id:"f-greenhills-survey", title:"Greenhills Community Centre roof survey.pdf", kind:"pdf", folder:"greenhills", owner:"uploaded", access:"records", ago:60 * 24 * 19, size:"1.2 MB", pages:4,
   body:["Survey of the flat roof over the main hall, carried out with the centre manager. The flashing along the north wall needs replacing and two gutter sections have come away.",
     "The hall walls have not been painted since 2019. Colours to be agreed with the centre committee."]},
  {id:"f-waste-permit", title:"Waste collection permit 2026.pdf", kind:"pdf", folder:"hire", owner:"uploaded", access:"records", ago:60 * 24 * 40, size:"220 KB", pages:3,
   body:["Waste collection permit covering skip hire from the Walkinstown yard. Renewal is due in the new year and is on Declan's list.",
     "Permit conditions apply to every skip leaving the yard, including loads for J-1027."]},
  {id:"f-reg", title:"RGII registration certificates 2026.pdf", kind:"pdf", folder:"compliance", owner:"uploaded", access:"records", ago:60 * 24 * 55, size:"2.4 MB", pages:9,
   body:["Current registration certificates for the gas engineers. Aoife Byrne's renewal is due in February and has been booked.",
     "Each certificate lists the categories the engineer is registered for."]},
  {id:"f-signed-boiler", title:"Paul Hennessy boiler replacement acceptance (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 8, size:"318 KB", pages:2,
   body:["Acceptance of quote J-1019 for a 24kW gas combination boiler at Templeogue, €1,850 including VAT at 13.5%. Signed by Paul Hennessy and Aoife Byrne."]},
  {id:"f-signed-sub", title:"Crumlin Electrical subcontractor agreement (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 21, size:"204 KB", pages:2,
   body:["Subcontract for the electrical first fix at P-207 Rathmines, fixed at €6,200 plus VAT. Signed by Declan Farrell and Brendan Moran."]},
  {id:"d-onboarding", title:"Tradesperson onboarding", kind:"page", folder:"hr", owner:"conor", access:"company", ago:60 * 24 * 13, shared:true},
  {id:"d-tpl-proposal", title:"Proposal template", kind:"page", folder:"templates", owner:"me", access:"company", ago:60 * 24 * 34},
  {id:"d-tpl-survey", title:"Site survey form", kind:"page", folder:"templates", owner:"declan", access:"company", ago:60 * 24 * 41, shared:true},
  {id:"d-tpl-costing", title:"Job costing sheet", kind:"sheet", folder:"templates", owner:"me", access:"company", ago:60 * 24 * 48},
  {id:"b-prices-25", title:"Boiler servicing prices 2025", kind:"sheet", folder:"sales", owner:"me", access:"company", ago:60 * 24 * 9, binned:true},
  {id:"b-xmas", title:"Christmas opening hours, draft", kind:"page", folder:"", owner:"sinead", access:"company", ago:60 * 24 * 3, binned:true, shared:true}
];

/* Page contents. Each block: [type, text, checked]. Types: h1 h2 h3 p bullet number todo quote callout divider */
export const CANVAS_PAGES = {
  "d-halpin-plan": [
    ["callout","Halpin's 2027 maintenance agreement is signed on their side. It needs Eugene's countersignature in Signatures."],
    ["h2","Where the account stands"],
    ["p","Halpin Property Management look after four commercial buildings in south Dublin. We service the boilers and heating at each one and take their reactive plumbing call-outs. Invoices are paid on time."],
    ["h2","Goals for 2027"],
    ["todo","Countersign the planned maintenance agreement in Signatures", false],
    ["todo","Book the first round of visits for February", false],
    ["todo","Send Rory the visit report template for approval", true],
    ["h2","Contacts"],
    ["bullet","Rory Halpin, property manager. Prefers email, with photos attached to every report."],
    ["bullet","Invoices go to accounts@example.ie, not to Rory."],
    ["quote","If the reports come back with photos and a clear next step, we will move the other two buildings across too. Rory, call on 11 Dec."]
  ],
  "d-ops-notes": [
    ["p","Monday ops meeting. Eugene, Sinéad, Conor, Orla, Declan and Marek."],
    ["h2","Decisions"],
    ["bullet","P-207: the sanitaryware from Liffey Plumbing Supplies is two days late. Plumbing fit-out waits for it, and painting waits for the fit-out. Fiona Brady has been told."],
    ["bullet","VO-02 for the alternative sanitaryware goes to Fiona for signature once Declan has checked the price."],
    ["bullet","Halpin agreement: Eugene countersigns this week."],
    ["h2","Actions"],
    ["todo","Declan to chase Liffey Plumbing Supplies for a delivery time", true],
    ["todo","Conor to move Tomasz onto the Templeogue boiler job until the sanitaryware lands", false],
    ["todo","Orla to price the Greenhills portaloo hire and roof repair", false],
    ["todo","Marek to send the December statements by Friday", false]
  ],
  "d-closeout": [
    ["callout","Four of six jobs are signed off. Plumbing fit-out and painting are still to do, so the last items stay open until both are done."],
    ["h2","Evidence we hold"],
    ["todo","Strip-out photos, before and after", true],
    ["todo","Electrical completion certificate from Crumlin Electrical", true],
    ["todo","Shopfront joinery sign-off signed by Fiona Brady", true],
    ["todo","Roof flashing photos and leak check note", true],
    ["h2","Still to collect"],
    ["todo","Plumbing completion note and photos (Tomasz)", false],
    ["todo","Painting sign-off photos (Dara)", false],
    ["todo","Snag list walked and signed with Fiona", false],
    ["todo","Final account sent to Marek", false]
  ],
  "d-prop-greenhills": [
    ["h2","Scope"],
    ["p","Repairs to the flat roof over the main hall at Greenhills Community Centre, then a repaint of the hall interior."],
    ["bullet","Replace the flashing along the north wall"],
    ["bullet","Refix two gutter sections and clear the downpipes"],
    ["bullet","Prepare and paint the hall walls and ceiling in two coats"],
    ["h2","Price"],
    ["p","€18,900 plus VAT at 13.5%, in three stage payments: 30% on order, 50% when the roof is done, 20% on completion."],
    ["h2","Programme"],
    ["p","Three weeks on site from the middle of January, with the hall kept free for the Tuesday and Thursday classes. Contact on site: the centre manager."]
  ],
  "d-playbook": [
    ["p","How we chase, in order. Helios runs the first three steps on its own and stops at the fourth for a person."],
    ["h2","The ladder"],
    ["number","Day 1 past due: a friendly reminder with the invoice attached."],
    ["number","Day 7: a second reminder, copying the account owner."],
    ["number","Day 14: a phone call, logged against the account."],
    ["number","Day 30: new work is paused until the balance is cleared. Marek or Eugene approves."],
    ["h2","Accounts on watch"],
    ["p","Two commercial accounts are past 45 days and Marek is speaking to both. Home customers pay on completion, so they rarely reach the ladder."],
    ["divider"],
    ["p","Last reviewed by Marek Nowak, December 2026."]
  ],
  "d-onboarding": [
    ["p","What a new tradesperson needs in their first week, in the order they need it."],
    ["h2","Day one"],
    ["todo","Van keys, fuel card and the jobs app on their phone", false],
    ["todo","Registration certificate copied into Compliance", false],
    ["todo","Shadow Aoife on two boiler services", false],
    ["h2","By Friday"],
    ["todo","First solo call-out, checked by a senior tradesperson", false],
    ["todo","Timesheet and mileage set up with Marek", false]
  ],
  "d-tpl-proposal": [
    ["h2","Scope"],
    ["p","What we will do, room by room or trade by trade."],
    ["h2","Price"],
    ["p","The fixed price, VAT rate and stage payments."],
    ["h2","Programme"],
    ["p","Start date, time on site and what we need from the client."],
    ["h2","Terms"],
    ["p","Valid for 30 days. Stage payments as set out above."]
  ],
  "d-tpl-survey": [
    ["p","Fill this in on site. Photos go in the job folder."],
    ["h2","Property"],
    ["bullet","Address and access notes"],
    ["bullet","Existing system and age"],
    ["h2","Readings"],
    ["bullet","Boiler make, model and age"],
    ["bullet","Roof and gutter condition from the ground and the ladder"],
    ["h2","Recommendation"],
    ["p","What we would fit, and why."]
  ],
  "b-xmas": [
    ["p","The office closes at 13:00 on 24 Dec and reopens on 29 Dec. Emergency call-outs ring the duty line on 085 555 0120. The yard stays closed until 2 Jan."]
  ],
  "t-meeting": [
    ["p","Date, time and who was there."],
    ["h2","Decisions"],
    ["bullet",""],
    ["h2","Actions"],
    ["todo","", false]
  ]
};

/* Sheets. rows: first row first; strings starting with = are formulas.
   fmt: per-column number format (eur | pct). bold: 1-based rows drawn bold. */
export const CANVAS_SHEETS = {
  "d-quote": [
    {name:"Quote", widths:{A:210, E:170}, fmt:{C:"eur", D:"eur"}, bold:[1, 11],
     rows:[
       ["Item","Qty","Unit","Total","Notes"],
       ["Combi boiler 24kW","1","940","=B2*C2","Includes flue kit"],
       ["Radiator 600 x 1200","4","96.5","=B3*C3",""],
       ["Copper pipe 15mm, 3m","12","11.8","=B4*C4",""],
       ["Fittings pack","3","22","=B5*C5",""],
       ["Labour, hours","10","55","=B6*C6","Two engineers"],
       [],
       ["Subtotal","","","=SUM(D2:D6)",""],
       ["Commercial account discount 5%","","","=-D8*0.05","Maintenance clients"],
       ["VAT 13.5%","","","=(D8+D9)*0.135",""],
       ["Total","","","=D8+D9+D10",""]
     ]},
    {name:"Margins", widths:{A:210}, fmt:{B:"eur", C:"eur", D:"pct"}, bold:[1],
     rows:[
       ["Item","Cost","Sell","Margin"],
       ["Combi boiler 24kW","760","940","=1-B2/C2"],
       ["Radiator 600 x 1200","71","96.5","=1-B3/C3"],
       ["Copper pipe 15mm, 3m","8.4","11.8","=1-B4/C4"],
       ["Fittings pack","14.5","22","=1-B5/C5"],
       [],
       ["Average","","","=AVERAGE(D2:D5)"]
     ]}
  ],
  "d-prices": [
    {name:"Q1 2027", widths:{A:240}, fmt:{B:"eur", C:"eur", D:"pct"}, bold:[1],
     rows:[
       ["Service","Home","Commercial","Difference"],
       ["Annual boiler service, gas","95","140","=C2/B2-1"],
       ["Annual boiler service, oil","110","155","=C3/B3-1"],
       ["Service with system check","145","210","=C4/B4-1"],
       ["Powerflush, up to 10 radiators","380","520","=C5/B5-1"],
       ["Call-out charge, weekday","65","85","=C6/B6-1"]
     ]}
  ],
  "d-rota": [
    {name:"This week", widths:{A:180, B:150, C:150, D:150, E:150, F:150}, fmt:{}, bold:[1],
     rows:[
       ["Name","Mon","Tue","Wed","Thu","Fri"],
       ["Aoife Byrne","Boiler services","Boiler services","Templeogue fit","Templeogue fit","Call-outs"],
       ["Tomasz Kowalski","P-207 plumbing","P-207 plumbing","P-207 plumbing","Call-outs","Call-outs"],
       ["Niall Sheridan","Call-outs","Halpin visits","Halpin visits","Call-outs","Call-outs"],
       ["Dara Kelly","P-207 painting","P-207 painting","P-207 painting","Greenhills prep","Greenhills prep"],
       ["Ciara Flynn","Greenhills prep","Greenhills prep","Painting","Painting","Painting"],
       ["Liam O'Connor","Roof repairs","Roof repairs","Roof repairs","Gutters","Gutters"],
       ["Seán Brennan","Carpentry","Carpentry","Shopfront joinery","Shopfront joinery","Carpentry"],
       ["Kevin Doyle","Skip deliveries","Hire collections","Skip deliveries","Hire collections","Yard"]
     ]}
  ],
  "d-hire": [
    {name:"Out now", widths:{A:130, B:190, C:150, D:90, E:100, F:110}, fmt:{F:"eur"}, bold:[1, 8],
     rows:[
       ["Unit","Customer","Site","Out","Due back","Weekly rate"],
       ["Skip, 8 yard","Joan Whelan","Kimmage","16 Dec","23 Dec","260"],
       ["Skip, 6 yard","Colm Reilly","Walkinstown","17 Dec","24 Dec","220"],
       ["Skip, 8 yard","Gerry Nolan","Perrystown","18 Dec","28 Dec","260"],
       ["Portaloo x2","Greenhills Community Centre","Greenhills","19 Dec","2 Jan","190"],
       ["Portaloo","Ronan Clarke","Rathfarnham","14 Dec","4 Jan","95"],
       [],
       ["All units","","","","","=SUM(F2:F6)"]
     ]}
  ],
  "d-vans": [
    {name:"2026", widths:{A:150}, fmt:{B:"eur", C:"eur", D:"eur", E:"eur"}, bold:[1, 9],
     rows:[
       ["Van","Fuel","Tolls","Repairs","Total"],
       ["Van 01","4120","310","860","=SUM(B2:D2)"],
       ["Van 02","3890","295","240","=SUM(B3:D3)"],
       ["Van 03","4410","402","1980","=SUM(B4:D4)"],
       ["Van 04","3760","188","3120","=SUM(B5:D5)"],
       ["Van 05","4025","330","410","=SUM(B6:D6)"],
       ["Van 06","2980","120","95","=SUM(B7:D7)"],
       [],
       ["All vans","=SUM(B2:B7)","=SUM(C2:C7)","=SUM(D2:D7)","=SUM(E2:E7)"]
     ]}
  ],
  "d-stock": [
    {name:"Walkinstown yard", widths:{A:220}, bold:[1], fmt:{},
     rows:[
       ["Item","Bin","Counted","System","Variance"],
       ["Copper pipe 15mm, 3m","A-04","212","220","=C2-D2"],
       ["Copper pipe 22mm, 3m","A-05","148","148","=C3-D3"],
       ["Push-fit elbow 15mm","B-11","640","655","=C4-D4"],
       ["Radiator valve pair","B-14","96","90","=C5-D5"],
       ["Expansion vessel 18L","C-02","14","15","=C6-D6"],
       ["Pressure relief valve","C-07","41","41","=C7-D7"]
     ]}
  ],
  "d-tpl-costing": [
    {name:"Costing", widths:{A:210}, fmt:{B:"eur", D:"eur"}, bold:[1, 7],
     rows:[
       ["Line","Unit cost","Qty","Total"],
       ["Materials","0","1","=B2*C2"],
       ["Labour, hours","55","0","=B3*C3"],
       ["Hire","0","1","=B4*C4"],
       ["Waste","0","1","=B5*C5"],
       [],
       ["Job total","","","=SUM(D2:D5)"]
     ]}
  ],
  "b-prices-25": [
    {name:"2025", widths:{A:220}, fmt:{B:"eur"}, bold:[1],
     rows:[["Service","Home"],["Annual boiler service, gas","90"],["Annual boiler service, oil","105"]]}
  ]
};

/* Trackers and pipelines. who: a key of CANVAS_PEOPLE. value: euro, pipelines only. */
export const CANVAS_BOARDS = {
  "d-p207": {view:"board",
    columns:[{id:"todo", name:"Not started"},{id:"doing", name:"In progress"},{id:"done", name:"Signed off"}],
    cards:[
      {id:"c1", title:"Strip-out and clearance", col:"done", who:"sean", due:"Done", tag:"Medium"},
      {id:"c2", title:"Electrical first fix", col:"done", who:"declan", due:"Done", tag:"High"},
      {id:"c3", title:"Shopfront joinery and carpentry", col:"done", who:"sean", due:"Done", tag:"Medium"},
      {id:"c4", title:"Roof flashing and rear leak repair", col:"done", who:"liam", due:"Done", tag:"High"},
      {id:"c5", title:"Plumbing fit-out, waiting on sanitaryware", col:"doing", who:"tomasz", due:"Delivery 2 days late", tag:"High"},
      {id:"c6", title:"Painting, after the fit-out", col:"todo", who:"dara", due:"Follows c5", tag:"Medium"}
    ]},
  "d-monthend": {view:"table",
    columns:[{id:"todo", name:"Not started"},{id:"doing", name:"In progress"},{id:"done", name:"Done"}],
    cards:[
      {id:"m1", title:"Bank reconciliation, all accounts", col:"done", who:"marek", due:"28 Dec", tag:"High"},
      {id:"m2", title:"Accruals for December", col:"doing", who:"marek", due:"30 Dec", tag:"Medium"},
      {id:"m3", title:"Stock valuation from the yard count", col:"doing", who:"kevin", due:"30 Dec", tag:"Medium"},
      {id:"m4", title:"Xero postings matched to the ledger", col:"todo", who:"marek", due:"31 Dec", tag:"High"},
      {id:"m5", title:"Management pack to Eugene", col:"todo", who:"marek", due:"5 Jan", tag:"Medium"}
    ]},
  "d-pipeline": {view:"board",
    columns:[{id:"new", name:"New"},{id:"quoted", name:"Quoted"},{id:"talks", name:"Negotiating"},{id:"won", name:"Won"}],
    cards:[
      {id:"p1", title:"Niamh Gallagher, Terenure bathroom", col:"new", who:"orla", due:"Survey Fri", value:7400},
      {id:"p2", title:"St Agnes Road Crèche, Crumlin", col:"new", who:"declan", due:"Waiting on plans", value:11800},
      {id:"p3", title:"Pat and Mary Duffy, Drimnagh roof", col:"quoted", who:"orla", due:"Quote sent 15 Dec", value:6250},
      {id:"p4", title:"Dolphin's Barn Dental, boiler and pipework", col:"quoted", who:"orla", due:"Quote sent 17 Dec", value:9900},
      {id:"p5", title:"Greenhills Community Centre, roof and hall", col:"talks", who:"me", due:"Pricing call Mon", value:18900},
      {id:"p6", title:"Halpin Property Management, 2027 plan", col:"won", who:"orla", due:"Awaiting our signature", value:14400}
    ]}
};

/* The template gallery. from: a seeded doc whose contents the template copies. */
export const CANVAS_TEMPLATES = [
  {id:"t-page", kind:"page", title:"Blank page", sub:"Write anything. Type / for blocks", blank:true},
  {id:"t-sheet", kind:"sheet", title:"Blank sheet", sub:"Formulas, totals, tabs", blank:true},
  {id:"t-tracker", kind:"tracker", title:"Blank tracker", sub:"Table and board views", blank:true},
  {id:"t-pipeline", kind:"pipeline", title:"Blank pipeline", sub:"Stages you drag cards through", blank:true},
  {id:"t-meeting", kind:"page", title:"Meeting notes", sub:"Who was there, decisions, actions", from:"t-meeting"},
  {id:"t-proposal", kind:"page", title:"Client proposal", sub:"Scope, price, programme, terms", from:"d-tpl-proposal"},
  {id:"t-survey", kind:"page", title:"Site survey", sub:"Property, readings, recommendation", from:"d-tpl-survey"},
  {id:"t-costing", kind:"sheet", title:"Job costing", sub:"Materials, labour and a job total", from:"d-tpl-costing"},
  {id:"t-stock", kind:"sheet", title:"Stock count", sub:"Counted against the system", from:"d-stock"},
  {id:"t-checklist", kind:"tracker", title:"Month-end checklist", sub:"Owners, due dates, status", from:"d-monthend"},
  {id:"t-sales", kind:"pipeline", title:"Sales pipeline", sub:"New to won, with values", from:"d-pipeline"},
  {id:"t-onboard", kind:"page", title:"Staff onboarding", sub:"The first week, step by step", from:"d-onboarding"}
];
