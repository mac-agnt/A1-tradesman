/* Signatures (Work › Signatures): seed data for the e-sign tab.
   Re-skin per client like data.js: people, documents and wording all live here.
   Times are minutes before the page loads, so the demo always reads as recent. */

const D = 1440, H = 60;

/* Who is signed in. Envelopes with this email show "Your turn to sign". */
export const SIGN_ME = { name: "Eugene Murphy", email: "eugene@a1-demo.example" };

/* One colour per signer, in the order they are added. Muted enough to read on dark and light. */
export const SIGN_COLORS = ["#5b8def", "#d98a3a", "#a07ad6", "#2fa39a"];

/* Shown in the audit trail next to each signer's IP. */
export const SIGN_WHERE = "Dublin, IE";

/* Closing clauses every seeded document shares. */
export const SIGN_COMMON_CLAUSES = [
  ["Notices", "Notices under this agreement are given in writing to the addresses above, or by email to the named contacts, and take effect on the next working day."],
  ["Entire agreement", "This document is the whole agreement between the parties on its subject. It replaces any earlier understanding, written or spoken."],
  ["Governing law", "This agreement is governed by the laws of Ireland. The parties submit to the jurisdiction of the Irish courts."]
];

/* Documents render as real pages. `sides` label the two signature columns; `org`/`addr` set the letterhead. */
export const SIGN_DOCS = {
  "building-contract": {
    title: "Building Contract, Rathmines Shop Refurbishment", ref: "A1-P207-C01",
    intro: "This contract is made between A1 Tradesmen Ltd of Walkinstown, Dublin 12 (“A1 Tradesmen”) and The Corner Press Ltd of Rathmines, Dublin 6 (“the Client”) for the refurbishment of the Client's shop at Rathmines, known as project P-207.",
    sides: ["For A1 Tradesmen Ltd", "For The Corner Press Ltd"],
    clauses: [
      ["Scope", "Six jobs: strip-out, electrical first fix, carpentry and shopfront joinery, roof flashing and rear leak repair, plumbing fit-out, and painting. Each job is signed off by A1 Tradesmen and the Client before the next stage payment falls due."],
      ["Early works", "Strip-out, first fix and joinery began under the letter of intent of 2 November 2026 and are covered by this contract."],
      ["Price", "€84,500 plus VAT at 13.5%, paid in three stages: 30% on signing, 50% when the first fix and joinery are signed off, and 20% at practical completion."],
      ["Programme", "Eight weeks from 9 November 2026. Plumbing fit-out and painting finish in January 2027, subject to delivery of the sanitaryware."],
      ["Variations", "Changes to the scope are agreed in writing on a variation order before the work starts, with the price and any change to the programme stated."]
    ]
  },
  "variation": {
    title: "Variation Order VO-02, Alternative Sanitaryware", ref: "A1-P207-VO02",
    intro: "This order varies the building contract A1-P207-C01 between A1 Tradesmen Ltd and The Corner Press Ltd for the Rathmines shop refurbishment (project P-207).",
    sides: ["For A1 Tradesmen Ltd", "For The Corner Press Ltd"],
    clauses: [
      ["Reason", "The sanitaryware ordered from Liffey Plumbing Supplies is two days late. The Client has approved the alternative range in the same finish, supplied from Southside Trade Supplies stock."],
      ["Price", "A net addition of €640 plus VAT at 13.5%, shown as a separate line on the next stage invoice."],
      ["Programme", "Plumbing fit-out starts when the sanitaryware is on site. Painting follows the fit-out. Practical completion moves by two working days."],
      ["Approval", "Work on the alternative range starts once both parties have signed this order."]
    ]
  },
  "subcontract": {
    title: "Subcontractor Agreement, Electrical First Fix", ref: "A1-SC-2026-031", org: "A1 TRADESMEN", addr: "Walkinstown, Dublin 12",
    intro: "This agreement is made between A1 Tradesmen Ltd (“the Contractor”) and Crumlin Electrical Services Ltd of Crumlin, Dublin 12 (“the Subcontractor”) for the electrical first fix at the Rathmines shop refurbishment, project P-207.",
    sides: ["For A1 Tradesmen Ltd", "For Crumlin Electrical Services Ltd"],
    clauses: [
      ["Scope", "Electrical first fix to the shop floor, stockroom and rear office, as shown on drawing P207-E1."],
      ["Price", "€6,200 plus VAT at 13.5%, fixed for the scope above."],
      ["Payment", "Thirty days from the end of the month in which a valid invoice is received."],
      ["Insurance", "The Subcontractor holds public liability cover of at least €6.5 million and provides a certificate before starting on site."],
      ["Certificates", "The Subcontractor issues its electrical completion certificate to the Contractor when the first fix is signed off."]
    ]
  },
  "boiler-accept": {
    title: "Boiler Replacement Acceptance, J-1019", ref: "J-1019",
    intro: "Quote for J-1019 from A1 Tradesmen Ltd to Paul Hennessy of Templeogue, Dublin 6W, to replace the gas boiler at his home. Signing below accepts the quote.",
    sides: ["For A1 Tradesmen Ltd", "Accepted by the customer"],
    clauses: [
      ["Scope", "Remove the existing boiler and fit a 24kW gas combination boiler with new flue, magnetic filter and controls, then flush the heating system."],
      ["Price", "€1,850 including VAT at 13.5%, held for thirty days from the date of the quote."],
      ["Payment", "A deposit of €500 on acceptance and the balance on completion."],
      ["Warranty", "The manufacturer's warranty is registered by A1 Tradesmen. Labour is guaranteed for twelve months."]
    ]
  },
  "skip-hire": {
    title: "Skip Hire Agreement, J-1027", ref: "J-1027",
    intro: "This agreement is made between A1 Tradesmen Ltd (“the Owner”) and Joan Whelan of Kimmage, Dublin 6W (“the Hirer”) for the hire of one skip from the Walkinstown yard.",
    sides: ["For A1 Tradesmen Ltd", "Hirer"],
    clauses: [
      ["Skip", "One 8-yard skip, delivered to the Hirer's driveway in Kimmage and collected when the hire ends."],
      ["Hire period", "Seven days from delivery. Extra days are charged at €15 a day."],
      ["Charge", "€260 plus VAT at 13.5%, paid on collection."],
      ["Loading", "Waste is loaded level with the sides of the skip. A1 Tradesmen may refuse to collect an overfilled skip until it is reduced."],
      ["Permit", "If the skip has to stand on a public road, the Hirer applies for the local authority permit before delivery."]
    ]
  },
  "maintenance": {
    title: "Planned Maintenance Agreement 2027", ref: "A1-PM-2027-004", org: "HALPIN PROPERTY MANAGEMENT", addr: "Rathfarnham, Dublin 14",
    intro: "This agreement is made between Halpin Property Management Ltd of Rathfarnham, Dublin 14 (“the Manager”) and A1 Tradesmen Ltd of Walkinstown, Dublin 12 (“the Contractor”) for planned maintenance of the buildings listed in Schedule 1.",
    sides: ["For Halpin Property Management Ltd", "For A1 Tradesmen Ltd"],
    clauses: [
      ["Scope", "Two scheduled visits a year to each of the four buildings in Schedule 1: boiler and heating servicing, plumbing checks, and a gutter and roof check."],
      ["Fee", "€14,400 plus VAT at 13.5% a year, invoiced quarterly in advance."],
      ["Call-outs", "Reported faults are charged at the schedule of rates in Schedule 2. The Contractor aims to attend the same working day."],
      ["Reports", "A short report with photos follows each visit, sent to the Manager's property team."],
      ["Term", "Twelve months from 1 February 2027. Either party may end the agreement on sixty days' written notice."]
    ]
  },
  "portaloo": {
    title: "Portaloo Hire Agreement", ref: "A1-HR-2026-052",
    intro: "This agreement is made between A1 Tradesmen Ltd and Greenhills Community Centre, Greenhills, Dublin 12 (“the Hirer”) for portaloo hire at the centre's spring event.",
    sides: ["For A1 Tradesmen Ltd", "For Greenhills Community Centre"],
    clauses: [
      ["Units", "Four portaloos delivered to the centre car park the day before the event and collected the day after."],
      ["Charge", "€95 per unit for the weekend, plus VAT at 13.5%, and a delivery charge of €60."],
      ["Servicing", "One service visit during the hire is included. Further visits are charged at €45."]
    ]
  }
};

/* What "From Canvas" offers. `doc` points at SIGN_DOCS. */
export const SIGN_CANVAS_PICKS = [
  { name: "The Corner Press Rathmines contract.pdf", where: "Clients / The Corner Press", meta: "2 pages", doc: "building-contract" },
  { name: "Boiler quote template.pdf", where: "Templates", meta: "2 pages", doc: "boiler-accept" },
  { name: "Skip hire agreement.pdf", where: "Walkinstown yard / Hire", meta: "2 pages", doc: "skip-hire" },
  { name: "Halpin maintenance agreement.pdf", where: "Clients / Halpin Property Management", meta: "2 pages", doc: "maintenance" }
];

/* Envelopes in the Sent list, newest work first. `party` is the signature column (0 left, 1 right). */
export const SIGN_ENVELOPES = [
  { id: "env-corner", title: "P-207 Rathmines refurbishment contract", doc: "building-contract", status: "waiting", sentAgo: 3 * D + 2 * H,
    message: "Hi Fiona, here is the contract for the Rathmines shop, covering the work already started under the letter of intent. Sign where marked. Eugene",
    signers: [
      { name: "Eugene Murphy", email: "eugene@a1-demo.example", party: 0, me: true, state: "signed", signedAgo: 3 * D + 2 * H - 4 },
      { name: "Fiona Brady", email: "fiona@example.ie", party: 1, state: "viewed", viewedAgo: D + 3 * H }
    ] },
  { id: "env-maint", title: "Halpin Property Management maintenance agreement 2027", doc: "maintenance", status: "waiting", sentAgo: D + 5 * H,
    message: "Rory, the 2027 maintenance agreement as discussed. Sign first and I'll countersign. Eugene",
    signers: [
      { name: "Rory Halpin", email: "rory@example.ie", party: 0, state: "signed", viewedAgo: D + 2 * H, signedAgo: 20 * H },
      { name: "Eugene Murphy", email: "eugene@a1-demo.example", party: 1, me: true, state: "waiting" }
    ] },
  { id: "env-skip", title: "Joan Whelan skip hire agreement", doc: "skip-hire", status: "draft", editedAgo: 2 * D + 4 * H, signers: [] },
  { id: "env-variation", title: "P-207 variation order, alternative sanitaryware", doc: "variation", status: "draft", editedAgo: 6 * H,
    message: "Fiona, the variation order for the alternative sanitaryware. Declan countersigns for us. Eugene",
    signers: [
      { name: "Declan Farrell", email: "declan@a1-demo.example", party: 0, state: "waiting" },
      { name: "Fiona Brady", email: "fiona@example.ie", party: 1, state: "waiting" }
    ] },
  { id: "env-boiler", title: "Paul Hennessy boiler replacement acceptance", doc: "boiler-accept", status: "signed", sentAgo: 9 * D,
    message: "Paul, the quote for the new boiler. Sign to accept and we will book the fit. Aoife",
    signers: [
      { name: "Aoife Byrne", email: "aoife@a1-demo.example", party: 0, state: "signed", signedAgo: 9 * D - 10 },
      { name: "Paul Hennessy", email: "paul@example.ie", party: 1, state: "signed", viewedAgo: 8 * D + 6 * H, signedAgo: 8 * D }
    ] },
  { id: "env-sub", title: "Crumlin Electrical subcontractor agreement", doc: "subcontract", status: "signed", sentAgo: 22 * D,
    message: "Brendan, the subcontract for the first fix at Rathmines. Declan countersigns first. Eugene",
    signers: [
      { name: "Declan Farrell", email: "declan@a1-demo.example", party: 0, state: "signed", signedAgo: 21 * D },
      { name: "Brendan Moran", email: "brendan@example.ie", party: 1, state: "signed", viewedAgo: 22 * D - 50, signedAgo: 21 * D + 3 * H }
    ] }
];
