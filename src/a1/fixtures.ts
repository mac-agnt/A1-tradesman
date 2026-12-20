import { T, dateOf, dublinBaseDate, hhmm } from "./format";
import type {
  Action, Call, CallIntent, Campaign, Cause, Channel, Contact, Event, ID, Intervention, Invoice, Job, JobStatus, Lead, Method,
  Notification, Project, Quote, Ref, Site, Staff, State, Task, Trade, Turn, Urgency, Visit, VisitStatus,
} from "./types";

/* The seed for the A1 Tradesmen demo. Every number any page shows is counted from these
   records; nothing is typed in as a total. All of it is illustrative: only Eugene Murphy and
   the company are real. Staffing, rates, volumes, customers and sites are invented. */

export const VERSION = 8;
/** The demo opens at 16:40 on its day 0. */
export const START_CLOCK = T(0, "16:40");

const DAY: [number, number] = [480, 1020];

export const STAFF: Staff[] = [
  { id: "eugene", name: "Eugene Murphy", role: "Managing director", dept: "projects", kind: "director", skills: [], shift: DAY, off: {} },
  { id: "sinead", name: "Sinéad Walsh", role: "Duty coordinator", dept: "intake", kind: "office", skills: [], shift: DAY, off: {} },
  { id: "conor", name: "Conor Daly", role: "Scheduler", dept: "dispatch", kind: "office", skills: [], shift: DAY, off: {} },
  { id: "orla", name: "Orla Keane", role: "Commercial lead", dept: "estimating", kind: "office", skills: [], shift: DAY, off: {} },
  { id: "declan", name: "Declan Farrell", role: "Contracts manager", dept: "projects", kind: "office", skills: [], shift: DAY, off: {} },
  { id: "marek", name: "Marek Nowak", role: "Accounts", dept: "billing", kind: "office", skills: [], shift: DAY, off: {} },
  { id: "aoife", name: "Aoife Byrne", role: "Plumber and gas boiler engineer", dept: "plumbing", kind: "engineer", skills: ["plumbing", "boiler"], shift: DAY, off: {} },
  { id: "tomasz", name: "Tomasz Kowalski", role: "Plumber and heating engineer", dept: "plumbing", kind: "engineer", skills: ["plumbing", "boiler"], shift: DAY, off: {} },
  { id: "niall", name: "Niall Sheridan", role: "Plumber", dept: "plumbing", kind: "engineer", skills: ["plumbing"], shift: DAY, off: { 1: "Annual leave" } },
  { id: "dara", name: "Dara Kelly", role: "Painter", dept: "painting", kind: "engineer", skills: ["painting"], shift: DAY, off: {} },
  { id: "ciara", name: "Ciara Flynn", role: "Painter", dept: "painting", kind: "engineer", skills: ["painting"], shift: DAY, off: {} },
  { id: "liam", name: "Liam O'Connor", role: "Roofer", dept: "roofing", kind: "engineer", skills: ["roofing"], shift: DAY, off: {} },
  { id: "sean", name: "Seán Brennan", role: "Carpenter and builder", dept: "construction", kind: "engineer", skills: ["construction"], shift: DAY, off: {} },
  { id: "kevin", name: "Kevin Doyle", role: "Hire driver and groundworker", dept: "hire", kind: "engineer", skills: ["hire", "construction"], shift: DAY, off: {} },
];

/* key, name, area, address, kind, organisation, access notes */
const NAMED: [string, string, string, string, "residential" | "commercial", string?, string?][] = [
  ["niamh", "Niamh Gallagher", "Terenure", "14 Fortfield Close, Terenure, Dublin 6W", "residential", undefined, "Side gate is open. Ring the bell; the dog stays in the back garden."],
  ["fiona", "Fiona Brady", "Rathmines", "211 Lower Rathmines Road, Rathmines, Dublin 6", "commercial", "The Corner Press", "Keys with Fiona. Rear loading bay is clear until 10:00."],
  ["paul", "Paul Hennessy", "Templeogue", "8 Cypress Lawn, Templeogue, Dublin 6W", "residential"],
  ["joan", "Joan Whelan", "Kimmage", "31 Poddle Green, Kimmage, Dublin 12", "residential", undefined, "Skip is on the driveway. Car will be moved on the day."],
  ["halpin", "Brian Halpin", "Rathfarnham", "Unit 4, Rathfarnham Gate, Dublin 14", "commercial", "Halpin Property Management", "Collect keys from the management office."],
  ["dental", "Dr Aideen Roe", "Dolphin's Barn", "62 Dolphin's Barn Street, Dublin 8", "commercial", "Dolphin's Barn Dental", "Practice closes 13:00 to 14:00."],
  ["centre", "Martina Coyle", "Greenhills", "Greenhills Community Centre, St Joseph's Road, Dublin 12", "commercial", "Greenhills Community Centre", "Caretaker on site from 08:00."],
  ["creche", "Louise Hand", "Crumlin", "St Agnes Road Crèche, Crumlin, Dublin 12", "commercial", "St Agnes Road Crèche", "Work in the corridor only while children are in rooms."],
  ["duffy", "Pat and Mary Duffy", "Drimnagh", "27 Galtymore Park, Drimnagh, Dublin 12", "residential"],
  ["colm", "Colm Reilly", "Walkinstown", "5 Bunting Road, Walkinstown, Dublin 12", "residential"],
  ["siobhan", "Siobhán Maher", "Tallaght", "112 Seskin View, Tallaght, Dublin 24", "residential"],
  ["gerry", "Gerry Nolan", "Perrystown", "19 Whitehall Gardens, Perrystown, Dublin 12", "residential", undefined, "Key with the neighbour at number 21 if nobody is home."],
  ["anna", "Anna Kowalczyk", "Inchicore", "3 Emmet Crescent, Inchicore, Dublin 8", "residential"],
  ["ronan", "Ronan Clarke", "Rathfarnham", "44 Butterfield Park, Rathfarnham, Dublin 14", "residential"],
  ["deirdre", "Deirdre Lynch", "Harold's Cross", "9 Mount Drummond Square, Harold's Cross, Dublin 6", "residential"],
];

const POOL = [
  "Margaret Tully|Crumlin", "Cathal Burke|Templeogue", "Sheila Moran|Knocklyon", "Eoin Farrelly|Kimmage", "Brendan Kavanagh|Greenhills",
  "Aisling Power|Rathfarnham", "Tony Regan|Ballyfermot", "Caroline Dowling|Clondalkin", "Michael Tierney|Firhouse", "Laura Breen|Terenure",
  "Padraig Hayes|Lucan", "Emma Quigley|Harold's Cross", "Noel Cullen|Drimnagh", "Grace O'Shea|Ranelagh", "Helen Corrigan|Perrystown",
  "Stephen Molloy|Tallaght", "Rita Fagan|Inchicore", "Barry Joyce|Walkinstown", "Yvonne Kiely|Dundrum", "Oisín Madden|Rathmines",
  "Marie Lawlor|Crumlin", "Fergal Donnelly|Templeogue", "Karen Mulhall|Kimmage", "Vincent Geraghty|Greenhills", "Joanne Heffernan|Tallaght",
  "Alan Costello|Clondalkin", "Bernie Mooney|Drimnagh", "Ciarán Hogan|Firhouse", "Tara Lennon|Rathfarnham", "Des Kinsella|Ballyfermot",
  "Lorraine Phelan|Lucan", "Gavin Roche|Knocklyon", "Nuala Dempsey|Terenure", "Shane Cassidy|Walkinstown", "Imelda Rafferty|Perrystown",
  "Jack Toner|Inchicore", "Orlaith Meehan|Dundrum", "Patrick Slevin|Harold's Cross", "Breda Looney|Crumlin", "Kieran Maguire|Tallaght",
  "Sarah Tighe|Rathmines", "Hugh Considine|Templeogue", "Mairead Scully|Kimmage", "Dónal Whyte|Greenhills",
];
const STREETS = ["Cherryfield Road", "St Peter's Road", "Limekiln Lane", "Whitehall Road", "Wellington Lane", "Kimmage Road West", "Cromwellsfort Road", "Greenhills Road", "Fortfield Road", "Templeville Road", "Rossmore Avenue", "Wainsfort Grove", "Glendown Park", "Orwell Gardens", "Ballymount Road"];
const FIRST = ["Aidan", "Brid", "Cormac", "Denise", "Enda", "Fionnuala", "Gerard", "Hannah", "Ivan", "Jacinta", "Keith", "Lisa", "Maurice", "Niamh", "Owen", "Paula", "Ray", "Sorcha", "Thomas", "Una", "Victor", "Wendy", "Zoe", "Colette", "Darragh", "Eimear"];
const LAST = ["Behan", "Carroll", "Devlin", "Egan", "Foley", "Griffin", "Hanley", "Igoe", "Keating", "Lacey", "Mangan", "Nugent", "O'Dowd", "Purcell", "Quirke", "Reddy", "Sweeney", "Treacy", "Vaughan", "Whelan", "Brophy", "Colgan", "Dunphy"];
const AREAS = ["Crumlin", "Drimnagh", "Walkinstown", "Kimmage", "Tallaght", "Templeogue", "Rathfarnham", "Terenure", "Harold's Cross", "Rathmines", "Inchicore", "Ballyfermot", "Clondalkin", "Lucan", "Greenhills", "Perrystown", "Firhouse", "Knocklyon", "Dundrum"];

const TITLES: Record<Trade, string[]> = {
  plumbing: ["Leaking kitchen mixer tap", "Burst pipe under the sink", "Toilet cistern replacement", "Outside tap install", "Shower valve replacement", "Radiator swap", "Blocked bath waste", "Hot press cylinder leak", "Bathroom tap set", "Attic tank ball valve"],
  boiler: ["Annual gas boiler service", "Boiler service and flue check", "Boiler service and controls check"],
  painting: ["Hall, stairs and landing repaint", "Two bedroom repaint", "Kitchen and dining room repaint", "Exterior sills and front door", "Sitting room ceiling stain block", "Shopfront repaint", "First floor office repaint", "Box room and landing repaint"],
  roofing: ["Slipped slates and ridge repoint", "Gutter and fascia repair", "Flat roof patch", "Chimney flashing repair", "Roof window reseal"],
  construction: ["Stud partition and door set", "Garden wall rebuild", "Bathroom strip-out", "Attic stairs install"],
  hire: ["6 yard skip delivery", "6 yard skip collection", "Portaloo delivery", "Portaloo service visit", "8 yard skip swap"],
};
const CHECKS: Record<Trade, string[]> = {
  plumbing: ["Isolate water and protect the floor", "Carry out the repair or fit", "Test under pressure, no leaks", "Leave the area clean"],
  boiler: ["Flue and seals checked", "Burner cleaned and pressure set", "Service record completed", "Customer shown the controls"],
  painting: ["Protect floors and furniture", "Prep, fill and sand", "Two coats applied", "Snag check with the customer"],
  roofing: ["Safe access set up", "Repair carried out", "Water test or visual check", "Debris cleared"],
  construction: ["Site protected", "Work completed to the drawing", "Waste removed", "Snag check with the customer"],
  hire: ["Placement agreed with the customer", "Item delivered or collected", "Docket signed"],
};

export const CAMPAIGNS: Campaign[] = [
  { id: "g-plumb", channel: "google", name: "Google Ads: plumbing", trade: "plumbing", spend: 1200 },
  { id: "g-boiler", channel: "google", name: "Google Ads: boiler servicing", trade: "boiler", spend: 600 },
  { id: "m-roof", channel: "meta", name: "Meta: roofing and gutters", trade: "roofing", spend: 800 },
  { id: "m-paint", channel: "meta", name: "Meta: painting", trade: "painting", spend: 450 },
  { id: "organic", channel: "organic", name: "Website and organic search", trade: "mixed", spend: 0 },
  { id: "referral", channel: "referral", name: "Referrals and repeat customers", trade: "mixed", spend: 0 },
  { id: "unknown", channel: "unknown", name: "Source not captured", trade: "mixed", spend: 0 },
];

/* Thirty days of leads per campaign. Wins are not listed here: they are the jobs tagged with
   the campaign below, so a win on the funnel is always a real job. */
const FUNNEL: Record<string, { leads: number; dups: number; qualified: number; lost: string[] }> = {
  "g-plumb": { leads: 40, dups: 3, qualified: 30, lost: ["Price", "Price", "Price", "Went elsewhere", "Went elsewhere", "No response"] },
  "g-boiler": { leads: 24, dups: 0, qualified: 19, lost: ["Price", "Timing", "No response"] },
  "m-roof": { leads: 18, dups: 2, qualified: 9, lost: ["Price", "Went elsewhere", "Out of scope"] },
  "m-paint": { leads: 15, dups: 0, qualified: 8, lost: ["Price", "Timing"] },
  organic: { leads: 26, dups: 0, qualified: 21, lost: ["Went elsewhere", "No response", "Price"] },
  referral: { leads: 17, dups: 0, qualified: 16, lost: [] },
  unknown: { leads: 11, dups: 1, qualified: 7, lost: ["No response", "Price"] },
};

/* Quotes still open: campaign, name|area, trade, title, value, sent day, last contact day. */
const OPEN_QUOTES: [string, string, Trade, string, number, number, number][] = [
  ["g-plumb", "Eoin Farrelly|Kimmage", "plumbing", "Bathroom tap and shower valve replacement", 1150, -2, -2],
  ["g-plumb", "Laura Breen|Terenure", "plumbing", "Downstairs WC install", 1680, -4, -4],
  ["g-plumb", "Tony Regan|Ballyfermot", "plumbing", "Kitchen sink and tap replacement", 420, -5, -3],
  ["g-plumb", "Helen Corrigan|Perrystown", "plumbing", "Hot press pipework and valves", 940, -9, -9],
  ["g-plumb", "Stephen Molloy|Tallaght", "plumbing", "Outside tap and garden line", 310, -12, -12],
  ["g-plumb", "Rita Fagan|Inchicore", "plumbing", "Shower pump replacement", 760, -3, -1],
  ["g-boiler", "Barry Joyce|Walkinstown", "boiler", "Boiler service and controls check", 135, -1, -1],
  ["g-boiler", "Yvonne Kiely|Dundrum", "boiler", "Gas boiler replacement", 2350, -6, -4],
  ["m-roof", "Oisín Madden|Rathmines", "roofing", "Flat roof replacement, rear extension", 4200, -10, -10],
  ["m-roof", "Marie Lawlor|Crumlin", "roofing", "Chimney repoint and flashing", 1480, -3, -3],
  ["m-paint", "Fergal Donnelly|Templeogue", "painting", "Whole house interior repaint", 3900, -5, -2],
  ["m-paint", "Karen Mulhall|Kimmage", "painting", "Exterior render repaint", 2100, -2, -2],
  ["organic", "Vincent Geraghty|Greenhills", "construction", "Bathroom renovation, strip-out and first fix", 6800, -6, -5],
  ["organic", "Joanne Heffernan|Tallaght", "construction", "Garden wall and gate piers", 2900, -4, -4],
  ["organic", "Alan Costello|Clondalkin", "hire", "8 yard skip, two weeks", 260, -1, -1],
  ["referral", "Bernie Mooney|Drimnagh", "plumbing", "Attic conversion first fix plumbing", 1750, -3, -1],
  ["unknown", "Ciarán Hogan|Firhouse", "roofing", "Gutter replacement, front and side", 1320, -7, -6],
];

/* Completed work in the last thirty days: trade, crew, day, value, direct cost, estimated
   hours, actual hours, source campaign ("" = repeat customer outside the cohort), and flags:
   i<n> invoiced n days after sign-off, e = closed without an after photo, c = the customer rang
   back with the same fault, l<cause> = the arrival window was missed. */
type H = [Trade, ID, number, number, number, number, number, string, string];
const HISTORY: H[] = [
  ["boiler", "aoife", -28, 120, 55, 1.5, 1.5, "g-boiler", "i1"],
  ["plumbing", "aoife", -26, 650, 390, 4, 4, "g-plumb", "i2"],
  ["boiler", "aoife", -23, 135, 60, 1.5, 1.5, "g-boiler", "i1"],
  ["plumbing", "aoife", -20, 480, 250, 3, 3.5, "organic", "i2 c"],
  ["boiler", "aoife", -19, 120, 55, 1.5, 1.5, "", "i3"],
  ["plumbing", "aoife", -17, 890, 520, 5, 5, "g-plumb", "i2"],
  ["boiler", "aoife", -13, 120, 55, 1.5, 1.5, "g-boiler", "i1"],
  ["plumbing", "aoife", -9, 340, 170, 2, 2, "referral", "i4"],
  ["boiler", "aoife", -6, 120, 55, 1.5, 2, "g-boiler", "i2"],
  ["plumbing", "aoife", -3, 620, 330, 4, 4, "referral", "i2"],
  ["plumbing", "tomasz", -27, 780, 455, 5, 5.5, "g-plumb", "i3"],
  ["boiler", "tomasz", -25, 120, 55, 1.5, 1.5, "g-boiler", "i2"],
  ["plumbing", "tomasz", -22, 760, 470, 5, 6.5, "organic", "i5 c"],
  ["boiler", "tomasz", -18, 135, 60, 1.5, 1.5, "g-boiler", "i2"],
  ["plumbing", "tomasz", -12, 1100, 640, 6, 7, "g-plumb", "i4"],
  ["boiler", "tomasz", -10, 120, 55, 1.5, 1.5, "g-boiler", "i6"],
  ["plumbing", "tomasz", -8, 540, 330, 3, 4.5, "unknown", "i5 c"],
  ["boiler", "tomasz", -5, 120, 55, 1.5, 1.5, "g-boiler", "i3"],
  ["plumbing", "niall", -24, 210, 95, 1.5, 1.5, "referral", "i1"],
  ["plumbing", "niall", -21, 980, 560, 6, 6, "g-plumb", "i2"],
  ["plumbing", "niall", -16, 950, 520, 6, 6.5, "organic", "i3"],
  ["plumbing", "niall", -14, 290, 140, 2, 2, "", "i2"],
  ["plumbing", "niall", -11, 890, 500, 5, 5, "referral", "i2"],
  ["plumbing", "niall", -6, 1250, 700, 7, 7.5, "g-plumb", "hParts"],
  ["plumbing", "niall", -2, 380, 190, 2.5, 2.5, "", "i1"],
  ["painting", "dara", -29, 420, 190, 6, 6, "", "i2"],
  ["painting", "dara", -27, 1350, 760, 16, 17, "m-paint", "i3 e"],
  ["painting", "dara", -25, 380, 170, 5, 5, "", "i2"],
  ["painting", "dara", -22, 640, 300, 8, 8, "referral", "i3"],
  ["painting", "dara", -20, 520, 240, 7, 7.5, "", "i2 e"],
  ["painting", "dara", -18, 1900, 1040, 24, 26, "m-paint", "i4"],
  ["painting", "dara", -15, 460, 210, 6, 6, "organic", "i2"],
  ["painting", "dara", -13, 340, 150, 4, 4, "", "i1 e"],
  ["painting", "dara", -11, 720, 340, 9, 10, "", "i3"],
  ["painting", "dara", -8, 560, 260, 7, 7, "referral", "i2"],
  ["painting", "dara", -5, 480, 220, 6, 6.5, "", "hPhoto e"],
  ["painting", "dara", -2, 610, 290, 8, 8, "organic", "i1"],
  ["painting", "ciara", -28, 560, 250, 7, 7, "", "i2"],
  ["painting", "ciara", -26, 390, 170, 5, 5, "", "i1"],
  ["painting", "ciara", -23, 880, 400, 11, 11, "organic", "i2"],
  ["painting", "ciara", -19, 450, 200, 6, 6, "", "i2"],
  ["painting", "ciara", -16, 1290, 600, 16, 16.5, "organic", "i3"],
  ["painting", "ciara", -12, 610, 280, 8, 8, "referral", "i2"],
  ["painting", "ciara", -9, 340, 150, 4, 4, "", "i1"],
  ["painting", "ciara", -6, 520, 240, 7, 7, "", "i2"],
  ["painting", "ciara", -3, 700, 320, 9, 9, "referral", "i2"],
  ["roofing", "liam", -27, 2400, 1380, 16, 16, "m-roof", "i3"],
  ["roofing", "liam", -22, 680, 320, 5, 5, "organic", "i2 lweather"],
  ["roofing", "liam", -17, 1650, 900, 12, 13, "m-roof", "i2"],
  ["roofing", "liam", -10, 990, 520, 7, 7, "unknown", "i4 laccess"],
  ["roofing", "liam", -4, 1120, 610, 8, 8, "referral", "i2"],
  ["construction", "sean", -26, 2200, 1300, 24, 25, "organic", "i5"],
  ["construction", "sean", -19, 4800, 3350, 48, 56, "referral", "i6"],
  ["construction", "sean", -9, 1500, 880, 14, 14, "referral", "i3"],
  ["construction", "sean", -3, 2750, 1700, 30, 31, "referral", "i2"],
  ["hire", "kevin", -28, 180, 70, 1, 1, "organic", "i1"],
  ["hire", "kevin", -25, 180, 70, 1, 1, "", "i1"],
  ["hire", "kevin", -21, 210, 80, 1, 1, "referral", "i2"],
  ["hire", "kevin", -18, 95, 35, 1, 1, "", "i1"],
  ["hire", "kevin", -14, 180, 70, 1, 1.5, "", "i2 ldispatch"],
  ["hire", "kevin", -9, 240, 95, 1, 1, "", "i1"],
  ["hire", "kevin", -5, 180, 70, 1, 1, "", "i2"],
  ["hire", "kevin", -1, 95, 35, 1, 1, "", "i1"],
];

/* Today and the days ahead. k = key other rows point at. via: N = booked by a call today,
   R = moved by a call today, H = hire booked by a call today, F = return visit booked by a call today.
   job = a second visit on a job already listed. */
type V = {
  k: string; staff: ID | null; day: number; s: string; e: string; trade: Trade; title: string; who: string; value: number;
  st?: VisitStatus; job?: JobStatus; via?: "N" | "R" | "H" | "F"; say?: string; from?: string; of?: number; src?: string; late?: Cause | "?"; in?: string; out?: string; second?: string;
  hold?: string;
};
const BOARD: V[] = [
  // today
  { k: "a1", staff: "aoife", day: 0, s: "08:30", e: "10:00", trade: "boiler", title: "Annual gas boiler service", who: "colm", value: 120, st: "done", job: "signed_off", in: "08:34", out: "09:52" },
  { k: "a2", staff: "aoife", day: 0, s: "10:30", e: "12:30", trade: "plumbing", title: "Leak under the kitchen sink", who: "deirdre", value: 260, st: "done", job: "signed_off", in: "10:36", out: "12:10" },
  { k: "a3", staff: "aoife", day: 0, s: "13:30", e: "15:30", trade: "plumbing", title: "Bedroom radiator replacement", who: "gerry", value: 340, st: "done", job: "left_site", in: "13:28", out: "15:20" },
  { k: "a4", staff: "aoife", day: 0, s: "16:00", e: "17:00", trade: "boiler", title: "Boiler service and flue check", who: "anna", value: 135, st: "on_site", job: "in_progress", in: "16:04" },
  { k: "t1", staff: "tomasz", day: 0, s: "08:00", e: "10:30", trade: "plumbing", title: "Hot water cylinder valve replacement", who: "halpin", value: 420, st: "done", job: "signed_off", in: "08:02", out: "10:24" },
  { k: "t2", staff: "tomasz", day: 0, s: "11:00", e: "13:00", trade: "plumbing", title: "Shower mixer and riser replacement", who: "ronan", value: 380, st: "done", job: "signed_off", in: "10:58", out: "12:50" },
  { k: "t3", staff: "tomasz", day: 0, s: "13:10", e: "14:40", trade: "boiler", title: "Urgent call-out: boiler made safe and tested", who: "g4", value: 160, st: "done", job: "signed_off", in: "13:12", out: "14:38" },
  { k: "t4", staff: "tomasz", day: 0, s: "14:00", e: "16:00", trade: "plumbing", title: "Shower pump replacement", who: "siobhan", value: 560, st: "on_site", job: "in_progress", in: "16:12", late: "?" },
  { k: "n1", staff: "niall", day: 0, s: "08:00", e: "12:00", trade: "plumbing", title: "Bathroom first fix plumbing", who: "duffy", value: 780, st: "done", job: "signed_off", in: "08:05", out: "11:50" },
  { k: "n2", staff: "niall", day: 0, s: "13:00", e: "15:00", trade: "plumbing", title: "Surgery sink waste and trap replacement", who: "dental", value: 290, st: "done", job: "signed_off", in: "13:04", out: "14:40" },
  { k: "n3", staff: "niall", day: 0, s: "15:30", e: "17:00", trade: "plumbing", title: "Outside tap install", who: "g5", value: 180, st: "on_site", job: "in_progress", in: "15:33" },
  { k: "d1", staff: "dara", day: 0, s: "08:00", e: "16:30", trade: "painting", title: "Corridor and reception repaint", who: "creche", value: 1480, st: "done", job: "in_progress", in: "08:02", out: "16:20" },
  { k: "c1", staff: "ciara", day: 0, s: "08:00", e: "16:00", trade: "painting", title: "Exterior windows and front door", who: "g6", value: 690, st: "done", job: "signed_off", in: "08:10", out: "15:50" },
  { k: "l1", staff: "liam", day: 0, s: "09:00", e: "12:00", trade: "roofing", title: "Gutter and downpipe repair", who: "centre", value: 420, st: "done", job: "signed_off", in: "09:02", out: "11:45" },
  { k: "l2", staff: "liam", day: 0, s: "13:30", e: "16:30", trade: "roofing", title: "Flat roof patch over the kitchen", who: "g7", value: 540, st: "planned", job: "scheduled", late: "weather" },
  { k: "s1", staff: "sean", day: 0, s: "08:00", e: "16:30", trade: "construction", title: "Stud partition and door set", who: "halpin", value: 2400, st: "done", job: "in_progress", in: "08:00", out: "16:25" },
  { k: "k1", staff: "kevin", day: 0, s: "08:00", e: "09:00", trade: "hire", title: "6 yard skip delivery", who: "g8", value: 180, st: "done", job: "signed_off", in: "08:06", out: "08:40" },
  { k: "k2", staff: "kevin", day: 0, s: "09:30", e: "10:30", trade: "hire", title: "Portaloo delivery", who: "halpin", value: 140, st: "done", job: "signed_off", in: "09:35", out: "10:10" },
  { k: "k3", staff: "kevin", day: 0, s: "11:00", e: "12:00", trade: "hire", title: "8 yard skip swap", who: "g9", value: 240, st: "done", job: "signed_off", in: "11:02", out: "11:40" },
  { k: "k4", staff: "kevin", day: 0, s: "14:00", e: "15:00", trade: "hire", title: "6 yard skip collection", who: "g10", value: 0, st: "done", job: "signed_off", in: "14:05", out: "14:35" },
  { k: "k5", staff: "kevin", day: 0, s: "15:45", e: "16:15", trade: "hire", title: "Skip moved clear of the neighbour's driveway", who: "g11", value: 0, st: "done", job: "signed_off", in: "15:48", out: "16:05" },
  // tomorrow
  { k: "a5", staff: "aoife", day: 1, s: "08:00", e: "10:00", trade: "boiler", title: "Annual gas boiler service", who: "g0", value: 120, src: "g-boiler" },
  { k: "a6", staff: "aoife", day: 1, s: "10:30", e: "13:00", trade: "plumbing", title: "Basin and waste replacement", who: "halpin", value: 390, via: "N", say: "One of the basins in our Rathfarnham unit is cracked and the waste is leaking" },
  { k: "t5", staff: "tomasz", day: 1, s: "13:00", e: "17:00", trade: "plumbing", title: "Kitchen first fix plumbing", who: "duffy", value: 880 },
  { k: "d2", staff: "dara", day: 1, s: "08:00", e: "16:30", trade: "painting", title: "", who: "creche", value: 0, second: "d1" },
  { k: "c2", staff: "ciara", day: 1, s: "08:00", e: "16:00", trade: "painting", title: "Sitting room and hall repaint", who: "deirdre", value: 720, via: "N", say: "I'd like the sitting room and hall painted before the weekend if you can manage it" },
  { k: "l3", staff: "liam", day: 1, s: "08:30", e: "12:30", trade: "roofing", title: "Chimney flashing repair", who: "g12", value: 680 },
  { k: "l4", staff: "liam", day: 1, s: "13:30", e: "16:30", trade: "roofing", title: "Slipped slates over the porch", who: "g13", value: 320, via: "N", say: "A couple of slates have slipped over the porch after the wind" },
  { k: "s2", staff: "sean", day: 1, s: "08:00", e: "16:30", trade: "construction", title: "", who: "halpin", value: 0, second: "s1" },
  { k: "k6", staff: "kevin", day: 1, s: "10:30", e: "11:30", trade: "hire", title: "Portaloo service visit", who: "centre", value: 95 },
  { k: "k7", staff: "kevin", day: 1, s: "13:00", e: "14:00", trade: "hire", title: "6 yard skip delivery", who: "g14", value: 180, via: "H", say: "I'm clearing out a garage and need a six yard skip tomorrow afternoon" },
  // the day after
  { k: "a7", staff: "aoife", day: 2, s: "08:00", e: "12:00", trade: "plumbing", title: "Bathroom refit, second fix plumbing", who: "g1", value: 1450, src: "g-plumb" },
  { k: "a8", staff: "aoife", day: 2, s: "13:00", e: "17:00", trade: "plumbing", title: "Kitchen sink, dishwasher and washing machine plumbing", who: "anna", value: 520, via: "N", say: "The new kitchen is going in and I need the sink, dishwasher and washing machine plumbed" },
  { k: "t6", staff: "tomasz", day: 2, s: "13:00", e: "17:00", trade: "plumbing", title: "Three radiators replaced", who: "ronan", value: 760, via: "N", say: "Three of the radiators upstairs are rusted through and need replacing" },
  { k: "n4", staff: "niall", day: 2, s: "08:00", e: "12:00", trade: "plumbing", title: "Two toilets and cisterns replaced", who: "dental", value: 640, via: "N", say: "Both patient toilets keep running and we'd like them replaced" },
  { k: "n5", staff: "niall", day: 2, s: "13:00", e: "16:30", trade: "plumbing", title: "Garden pipework and second outside tap", who: "colm", value: 310, via: "R", from: "Tomorrow 13:00 to 16:30" },
  { k: "c3", staff: "ciara", day: 2, s: "08:00", e: "16:00", trade: "painting", title: "Shop ceiling repaint", who: "g15", value: 890 },
  { k: "l5", staff: "liam", day: 2, s: "08:30", e: "15:30", trade: "roofing", title: "Flat roof section re-felt", who: "creche", value: 1900 },
  { k: "s3", staff: "sean", day: 2, s: "08:00", e: "16:30", trade: "construction", title: "Garden wall rebuild", who: "g16", value: 1650, via: "N", say: "A section of the back garden wall came down and needs rebuilding" },
  { k: "k8", staff: "kevin", day: 2, s: "09:00", e: "10:00", trade: "hire", title: "6 yard skip delivery", who: "g17", value: 180, via: "H", say: "We're stripping a bathroom on Wednesday and need a skip there first thing" },
  { k: "k9", staff: "kevin", day: 2, s: "11:00", e: "12:00", trade: "hire", title: "Portaloo delivery", who: "g18", value: 140, via: "H", say: "We've builders starting and need a portaloo on site for three weeks" },
  // day three
  { k: "a9", staff: "aoife", day: 3, s: "08:00", e: "10:00", trade: "boiler", title: "Boiler service and controls check", who: "centre", value: 135, via: "N", say: "The centre's boiler is due its yearly service" },
  { k: "a10", staff: "aoife", day: 3, s: "10:30", e: "12:30", trade: "plumbing", title: "Return visit: kitchen tap dripping again", who: "@3", value: 0, via: "F", of: 3 },
  { k: "a11", staff: "aoife", day: 3, s: "14:00", e: "16:00", trade: "boiler", title: "Annual gas boiler service", who: "g19", value: 120, via: "R", from: "Tomorrow 14:00 to 16:00" },
  { k: "t7", staff: "tomasz", day: 3, s: "08:00", e: "13:00", trade: "plumbing", title: "Hot water cylinder and pump replacement", who: "g2", value: 1300, src: "g-plumb" },
  { k: "t8", staff: "tomasz", day: 3, s: "14:00", e: "16:00", trade: "plumbing", title: "Return visit: shower valve dripping", who: "@12", value: 0, via: "F", of: 12 },
  { k: "n6", staff: "niall", day: 3, s: "08:00", e: "11:00", trade: "plumbing", title: "Leak under the bath", who: "siobhan", value: 260, via: "N", say: "There's water coming through the ceiling under the bath" },
  { k: "n7", staff: "niall", day: 3, s: "12:00", e: "16:00", trade: "plumbing", title: "Return visit: low pressure after pump fit", who: "@16", value: 0, via: "F", of: 16 },
  { k: "c4", staff: "ciara", day: 3, s: "08:00", e: "12:00", trade: "painting", title: "Bedroom repaint", who: "g20", value: 380, via: "N", say: "I've one bedroom that needs repainting, walls and ceiling" },
  { k: "c5", staff: "ciara", day: 3, s: "13:00", e: "16:00", trade: "painting", title: "Stain block and ceiling repaint", who: "g21", value: 240, via: "R", from: "Day after tomorrow 13:00 to 16:00" },
  { k: "l6", staff: "liam", day: 3, s: "09:00", e: "12:00", trade: "roofing", title: "Gutter clean and repair", who: "g22", value: 280, via: "N", say: "The gutter at the back is overflowing every time it rains" },
  { k: "l7", staff: "liam", day: 3, s: "13:00", e: "16:00", trade: "roofing", title: "Roof window reseal", who: "g23", value: 360, via: "R", from: "Tomorrow 13:30 to 16:30" },
  { k: "s4", staff: "sean", day: 3, s: "08:00", e: "16:30", trade: "construction", title: "Bathroom strip-out", who: "g27", value: 900, via: "N", say: "We're redoing the bathroom and need the old one stripped out first" },
  { k: "k10", staff: "kevin", day: 3, s: "09:00", e: "10:00", trade: "hire", title: "6 yard skip collection", who: "g8", value: 0, via: "R", from: "Day after tomorrow 09:00 to 10:00" },
  { k: "k11", staff: "kevin", day: 3, s: "14:00", e: "15:00", trade: "hire", title: "8 yard skip swap", who: "g9", value: 240, via: "R", from: "Day after tomorrow 14:00 to 15:00" },
  // day four
  { k: "t9", staff: "tomasz", day: 4, s: "08:00", e: "10:00", trade: "boiler", title: "Annual gas boiler service", who: "g24", value: 120, via: "N", say: "The boiler hasn't been serviced in two years and I'd like it done" },
  { k: "n8", staff: "niall", day: 4, s: "09:00", e: "11:00", trade: "plumbing", title: "Bathroom basin tap replacement", who: "g25", value: 180, via: "N", say: "The hot tap in the bathroom won't turn off fully" },
  { k: "n9", staff: "niall", day: 4, s: "11:30", e: "12:30", trade: "plumbing", title: "Damp patch inspection, ceiling below the bathroom", who: "g26", value: 90 },
];

/* The order the 48 calls came in. N R H F point at BOARD rows in order; E at the visit keyed. */
const DAYBOOK: [string, string, string?][] = [
  ["07:42", "N"], ["07:55", "E", "k1"], ["08:03", "H"], ["08:11", "N"], ["08:20", "O"], ["08:34", "N"], ["08:47", "R"], ["08:58", "E", "a2"],
  ["09:05", "N"], ["09:12", "D", "complaint"], ["09:26", "Q"], ["09:33", "N"], ["09:41", "F"], ["09:52", "E", "t2"], ["10:04", "N"], ["10:15", "R"],
  ["10:27", "H"], ["10:36", "N"], ["10:48", "D", "gas"], ["10:59", "E", "n2"], ["11:08", "Q"], ["11:17", "N"], ["11:30", "D", "damp"], ["11:44", "R"],
  ["11:56", "N"], ["12:09", "E", "a3"], ["12:21", "F"], ["12:38", "O"], ["12:52", "N"], ["13:07", "H"], ["13:19", "R"], ["13:31", "E", "l2"],
  ["13:42", "N"], ["13:55", "D", "identity"], ["14:06", "Q"], ["14:14", "N"], ["14:25", "E", "t4"], ["14:39", "R"], ["14:51", "F"], ["15:02", "N"],
  ["15:11", "E", "n3"], ["15:20", "D", "skip"], ["15:34", "H"], ["15:46", "Q"], ["15:57", "R"], ["16:08", "N"], ["16:19", "O"], ["16:31", "E", "a5"],
];

/* History rows other records talk about by name. */
const HISTORY_TITLES: Record<number, string> = { 3: "Leaking kitchen mixer tap", 12: "Shower valve replacement", 16: "Shower pump replacement", 35: "Hall, stairs and landing repaint" };

const first = (name: string) => name.split(" ")[0];

export function seed(): State {
  const baseDate = dublinBaseDate();
  const seq: Record<string, number> = { call: 2180, visit: 4400, lead: 5100, quote: 2040, invoice: 3300, task: 610, note: 900, event: 0, act: 0, perf: 0, ix: 0 };
  const next = (k: string, prefix: string) => prefix + ++seq[k];

  const contacts: Contact[] = [];
  const sites: Site[] = [];
  const phone = (i: number) => (i % 3 === 0 ? "01 555 01" : "085 555 01") + String(10 + ((i * 7) % 89)).padStart(2, "0");
  NAMED.forEach(([k, name, area, address, kind, org, access], i) => {
    contacts.push({ id: "CT-" + k, name, phone: phone(i + 3), kind, org });
    sites.push({ id: "ST-" + k, contactId: "CT-" + k, address, area, access: access || "No access notes. Ring on arrival." });
  });
  const who = (key: string) => {
    if (!contacts.find((c) => c.id === "CT-" + key)) {
      const i = Number(key.slice(1));
      const [name, area] = POOL[i % POOL.length].split("|");
      contacts.push({ id: "CT-" + key, name, phone: phone(i + 31), kind: "residential" });
      sites.push({ id: "ST-" + key, contactId: "CT-" + key, address: `${12 + ((i * 13) % 140)} ${STREETS[(i * 5) % STREETS.length]}, ${area}`, area, access: "No access notes. Ring on arrival." });
    }
    return { contactId: "CT-" + key, siteId: "ST-" + key };
  };
  const nameOf = (contactId: ID) => contacts.find((c) => c.id === contactId)!.name;

  const jobs: Job[] = [];
  const visits: Visit[] = [];
  const invoices: Invoice[] = [];
  const events: Event[] = [];
  const notifications: Notification[] = [];
  const tasks: Task[] = [];
  const srcOf: Record<ID, string> = {};
  let tmp = 0;
  const ev = (at: number, actor: string, text: string, refs: Ref[], manual = false) => events.push({ id: next("event", "E-"), at, actor, manual, text, refs });

  const mkJob = (p: Partial<Job> & { title: string; trade: Trade; contactId: ID; siteId: ID; createdAt: number }): Job => {
    const j: Job = {
      id: "J#" + tmp++, scope: p.title + ".", status: "scheduled", value: 0, estimateHours: 2, actualHours: 0, directCost: 0,
      checklist: CHECKS[p.trade].map((label, i) => ({ id: "c" + i, label, done: false })), parts: [], evidence: [], ...p,
    };
    jobs.push(j);
    return j;
  };
  const finish = (j: Job, staff: ID, at: number, cost: number, hours: number, photos: "both" | "before" | "none" = "both") => {
    j.checklist.forEach((c) => (c.done = true));
    j.actualHours = hours;
    j.directCost = cost;
    const material = Math.round((cost * 0.35) / 5) * 5;
    if (material) j.parts = [{ name: j.trade === "painting" ? "Paint and sundries" : j.trade === "hire" ? "Tipping and fuel" : "Fittings and materials", qty: 1, cost: material }];
    if (photos !== "none") j.evidence.push({ id: j.id + "-b", kind: "before", label: "Before: " + j.title.toLowerCase(), at: at - Math.round(hours * 60), by: staff });
    if (photos === "both") j.evidence.push({ id: j.id + "-a", kind: "after", label: "After: " + j.title.toLowerCase(), at, by: staff });
  };
  const sign = (j: Job, at: number) => {
    j.status = "signed_off";
    j.signoff = { by: nameOf(j.contactId), at, method: j.trade === "hire" ? "Docket signed on delivery" : "Signed on the engineer's phone" };
  };
  const bill = (j: Job, at: number, status: Invoice["status"], extra: Partial<Invoice> = {}) => {
    if (!j.value) return;
    const inv: Invoice = { id: next("invoice", "INV-"), jobId: j.id, amount: j.value, directCost: j.directCost, status, createdAt: at, ...extra };
    invoices.push(inv);
    j.invoiceId = inv.id;
  };

  /* ── thirty days of completed work ── */
  const hist: Job[] = HISTORY.map(([trade, staff, day, value, cost, est, act, src, flags], i) => {
    const c = who("g" + ((30 + i) % POOL.length));
    const titles = TITLES[trade];
    const j = mkJob({ title: HISTORY_TITLES[i] || titles[(i * 3 + day * -1) % titles.length], trade, ...c, createdAt: T(day - 3, "10:00"), value, estimateHours: est });
    srcOf[j.id] = src;
    const end = Math.min(1020, 480 + Math.round(Math.min(act, 8.5) * 60));
    const late = /l(\w+)/.exec(flags)?.[1] as Cause | undefined;
    const v: Visit = { id: next("visit", "V-"), jobId: j.id, staffId: staff, day, start: 480, end, status: "done", checkIn: T(day, late ? "08:55" : "08:04"), checkOut: day * 1440 + end - 10 };
    if (late) Object.assign(v, { late: true, cause: late, causeNote: late === "weather" ? "Rain stopped work on the roof until mid-morning." : late === "access" ? "Customer was not home at the agreed time." : "Sent to the wrong address: the booking had the old site." });
    visits.push(v);
    finish(j, staff, v.checkOut!, cost, act, /\be\b/.test(flags) ? "before" : "both");
    sign(j, v.checkOut! + 5);
    if (/\bc\b/.test(flags)) j.callback = true;
    const inv = /i(\d)/.exec(flags);
    if (inv) bill(j, j.signoff!.at, day + Number(inv[1]) <= -10 ? "paid" : "issued", { issuedAt: T(day + Number(inv[1]), "17:00") });
    else if (/hParts/.test(flags)) bill(j, j.signoff!.at, "draft", { hold: "Two parts on the job sheet have no cost against them." });
    else if (/hPhoto/.test(flags)) bill(j, j.signoff!.at, "draft", { hold: "No after photo on file, so the invoice is held." });
    return j;
  });

  /* ── J-1019: the boiler replacement waiting on billing review ── */
  const boiler = mkJob({ title: "Gas boiler replacement", trade: "boiler", ...{ contactId: "CT-paul", siteId: "ST-paul" }, createdAt: T(-9, "11:10"), value: 1850, estimateHours: 7,
    scope: "Remove the old boiler, fit a new condensing gas boiler with flue, flush the system and commission." });
  srcOf[boiler.id] = "referral";
  visits.push({ id: next("visit", "V-"), jobId: boiler.id, staffId: "aoife", day: -4, start: 480, end: 960, status: "done", checkIn: T(-4, "08:02"), checkOut: T(-4, "15:40") });
  finish(boiler, "aoife", T(-4, "15:40"), 1120, 7.5);
  boiler.parts = [{ name: "Condensing gas boiler, 24 kW", qty: 1, cost: 780 }, { name: "Flue kit and fittings", qty: 1, cost: 95 }];
  sign(boiler, T(-4, "15:48"));
  bill(boiler, T(-4, "15:48"), "review", { hold: "Over €1,500, so it waits for a billing review before it goes out." });

  /* ── J-1027: the skip nobody has been sent for ── */
  const skip = mkJob({ title: "6 yard skip collection", trade: "hire", contactId: "CT-joan", siteId: "ST-joan", createdAt: T(-2, "09:15"), value: 0, estimateHours: 1, status: "unscheduled", deadline: T(-1, "17:00"),
    scope: "Collect the 6 yard skip delivered eight days ago. Requested through the website form.", notes: "Collection was asked for by web form two days ago and never given to a driver." });

  /* ── P-207: the Rathmines shop refurbishment ── */
  const P = (title: string, trade: Trade, phase: string, value: number, est: number, created: number) =>
    mkJob({ title, trade, contactId: "CT-fiona", siteId: "ST-fiona", createdAt: T(created, "09:00"), value, estimateHours: est, projectId: "P-207", phase, required: true });
  const pDone = (j: Job, staff: ID, day: number, hours: number, cost: number) => {
    visits.push({ id: next("visit", "V-"), jobId: j.id, staffId: staff, day, start: 480, end: 990, status: "done", checkIn: T(day, "08:03"), checkOut: T(day, "16:20") });
    finish(j, staff, T(day, "16:20"), cost, hours);
    sign(j, T(day, "16:30"));
    j.signoff!.by = "Fiona Brady";
  };
  const p1 = P("Skip and site set-up", "hire", "Site set-up", 420, 2, -14);
  const p2 = P("Strip-out and new partition", "construction", "Strip-out and structure", 3800, 32, -14);
  const p3 = P("Roof flashing repair", "roofing", "Weathering", 1250, 8, -14);
  const p4 = P("First fix plumbing", "plumbing", "First fix", 1900, 12, -14);
  const p5 = P("Plumbing fit-out", "plumbing", "Second fix", 2600, 4, -14);
  const p6 = P("Painting and finish", "painting", "Finishes", 2950, 8, -14);
  pDone(p1, "kevin", -12, 2, 160);
  pDone(p2, "sean", -8, 33, 2300);
  pDone(p3, "liam", -7, 8, 690);
  pDone(p4, "tomasz", -5, 12.5, 1090);
  p2.dependsOn = [p1.id]; p3.dependsOn = [p2.id]; p4.dependsOn = [p2.id]; p5.dependsOn = [p4.id]; p6.dependsOn = [p5.id];
  p5.scope = "Fit two WCs, two basins and taps, connect and test. Needs the sanitaryware on site first.";
  p5.blocker = { reason: "Sanitaryware delivery from Liffey Plumbing Supplies is two days late.", cause: "supplier", since: T(0, "11:20"), deliveryId: "DL-1" };
  p6.blocker = { reason: "Follows the plumbing fit-out, which is waiting on the delivery.", cause: "supplier", since: T(0, "11:20"), dependsOn: p5.id };
  p5.deadline = T(1, "17:00");
  p6.deadline = T(2, "17:00");
  visits.push({ id: next("visit", "V-"), jobId: p5.id, staffId: "tomasz", day: 1, start: 480, end: 720, status: "planned", hold: "Waiting on the sanitaryware delivery" });
  visits.push({ id: next("visit", "V-"), jobId: p6.id, staffId: "dara", day: 2, start: 480, end: 960, status: "planned", hold: "Follows the plumbing fit-out" });
  const project: Project = {
    id: "P-207", name: "Rathmines shop refurbishment", contactId: "CT-fiona", siteId: "ST-fiona", managerId: "declan",
    phases: ["Site set-up", "Strip-out and structure", "Weathering", "First fix", "Second fix", "Finishes"],
    jobIds: [p1, p2, p3, p4, p5, p6].map((j) => j.id), baselineFinish: 2, value: 12920,
    deliveries: [{ id: "DL-1", item: "Sanitaryware and brassware: two WCs, two basins, taps", supplier: "Liffey Plumbing Supplies", dueDay: 0, etaDay: 2, etaMin: 840, status: "delayed", blocksJobId: p5.id,
      alternative: { supplier: "Southside Trade Supplies", day: 1, min: 780, extraCost: 85 } }],
  };
  ev(T(0, "11:20"), "system", "Liffey Plumbing Supplies moved the sanitaryware delivery from today to the day after tomorrow, 14:00.", [{ type: "project", id: "P-207" }, { type: "job", id: p5.id }]);
  ev(T(0, "11:21"), "system", "Plumbing fit-out and painting put on hold. Forecast finish moved out by two days.", [{ type: "project", id: "P-207" }, { type: "job", id: p5.id }, { type: "job", id: p6.id }]);
  ev(T(0, "11:34"), "system", "Southside Trade Supplies has the same order in stock: tomorrow 13:00 for €85 more. Sent to Eugene to approve.", [{ type: "project", id: "P-207" }]);

  /* ── today's board and the days ahead ── */
  const byKey: Record<string, { job: Job; visit: Visit; v: V }> = {};
  for (const v of BOARD) {
    let job: Job;
    if (v.second) job = byKey[v.second].job;
    else {
      const c = v.who[0] === "@" ? { contactId: hist[Number(v.who.slice(1))].contactId, siteId: hist[Number(v.who.slice(1))].siteId } : v.who[0] === "g" && /^g\d+$/.test(v.who) ? who(v.who) : { contactId: "CT-" + v.who, siteId: "ST-" + v.who };
      const [sh, sm] = v.s.split(":").map(Number);
      const [eh, em] = v.e.split(":").map(Number);
      job = mkJob({ title: v.title, trade: v.trade, ...c, createdAt: v.via && v.via !== "R" ? 0 : T(Math.min(v.day - 4, -1), "11:30"), value: v.value, estimateHours: (eh * 60 + em - sh * 60 - sm) / 60, status: v.job || "scheduled" });
      if (v.src) srcOf[job.id] = v.src;
      if (v.of !== undefined) {
        job.returnOf = hist[v.of].id;
        job.scope = "Return visit under workmanship cover for " + hist[v.of].title.toLowerCase() + ". No charge to the customer.";
      }
    }
    const [sh, sm] = v.s.split(":").map(Number);
    const [eh, em] = v.e.split(":").map(Number);
    const visit: Visit = { id: next("visit", "V-"), jobId: job.id, staffId: v.staff, day: v.day, start: sh * 60 + sm, end: eh * 60 + em, status: v.st || "planned" };
    if (v.in) visit.checkIn = T(v.day, v.in);
    if (v.out) visit.checkOut = T(v.day, v.out);
    if (v.hold) visit.hold = v.hold;
    if (v.late) {
      visit.late = true;
      if (v.late !== "?") {
        visit.cause = v.late;
        visit.causeNote = "Rain since midday. Liam cannot open the roof until it is dry.";
      }
    }
    visits.push(visit);
    byKey[v.k] = { job, visit, v };
    if (!v.second && v.job === "signed_off") {
      const hours = (visit.checkOut! - visit.checkIn!) / 60;
      finish(job, v.staff!, visit.checkOut!, Math.round(v.value * 0.52), Math.round(hours * 2) / 2);
      sign(job, visit.checkOut! + 4);
      bill(job, visit.checkOut! + 4, "draft");
    } else if (!v.second && v.job === "left_site") {
      const hours = (visit.checkOut! - visit.checkIn!) / 60;
      finish(job, v.staff!, visit.checkOut!, Math.round(v.value * 0.5), Math.round(hours * 2) / 2);
      job.status = "left_site";
      job.notes = "Customer was out when the work finished. Sign-off link sent by text.";
    } else if (!v.second && v.job === "in_progress") {
      job.evidence.push({ id: job.id + "-b", kind: "before", label: "Before: " + job.title.toLowerCase(), at: visit.checkIn!, by: v.staff! });
      job.checklist[0].done = true;
    }
  }
  byKey.d1.job.estimateHours = 16;
  byKey.s1.job.estimateHours = 17;

  /* ── leads and quotes for the thirty days to yesterday ── */
  const leads: Lead[] = [];
  const quotes: Quote[] = [];
  const methodsFor: Record<Channel, Method[]> = { google: ["phone", "web_form", "phone", "web_form", "phone"], meta: ["web_form", "whatsapp", "web_form"], organic: ["web_form", "phone", "email", "web_form"], referral: ["phone", "whatsapp", "phone"], unknown: ["phone", "email", "phone"] };
  const respond = (m: Method, i: number) => (m === "phone" ? 0 : m === "whatsapp" ? 2 + ((i * 7) % 22) : m === "web_form" ? 3 + ((i * 11) % 38) : i % 5 === 0 ? 640 + i * 9 : 20 + ((i * 17) % 160));
  const VALUES: Record<Trade, number[]> = { plumbing: [380, 620, 940, 1280, 540], boiler: [120, 135, 2200], roofing: [680, 1450, 3200], painting: [520, 1400, 2600], construction: [1800, 3600, 5200], hire: [180, 240, 140] };
  const MIX: Trade[] = ["plumbing", "painting", "roofing", "construction", "boiler", "hire", "plumbing"];
  let n = 0;
  for (const c of CAMPAIGNS) {
    const f = FUNNEL[c.id];
    const wins = jobs.filter((j) => srcOf[j.id] === c.id);
    const open = OPEN_QUOTES.filter((q) => q[0] === c.id);
    const methods = methodsFor[c.channel];
    const mk = (i: number, day: number, p: Partial<Lead>): Lead => {
      n++;
      const method = methods[i % methods.length];
      const l: Lead = { id: next("lead", "L-"), campaignId: c.id, channel: c.channel, method, name: FIRST[(n * 7) % FIRST.length] + " " + LAST[(n * 11) % LAST.length], area: AREAS[(n * 5) % AREAS.length],
        trade: c.trade === "mixed" ? MIX[n % MIX.length] : c.trade, day, qualified: true, responseMins: respond(method, n), ...p };
      leads.push(l);
      return l;
    };
    const quote = (l: Lead, p: Partial<Quote> & { title: string; value: number; status: Quote["status"] }): Quote => {
      const q: Quote = { id: next("quote", "Q-"), leadId: l.id, campaignId: c.id, name: l.name, area: l.area, trade: l.trade, sentDay: Math.min(-1, l.day + 1), lastContactDay: Math.min(-1, l.day + 1), ...p };
      quotes.push(q);
      l.quoteId = q.id;
      return q;
    };
    wins.forEach((j, i) => {
      const done = visits.find((v) => v.jobId === j.id)!;
      const day = Math.max(-30, Math.min(-3, done.day - 2 - (i % 5)));
      const l = mk(i, day, { name: nameOf(j.contactId), area: sites.find((s) => s.id === j.siteId)!.area, trade: j.trade });
      const q = quote(l, { title: j.title, value: j.value, status: "accepted", jobId: j.id, sentDay: Math.min(-2, day + 1), lastContactDay: Math.min(-2, day + 1) });
      j.quoteId = q.id;
      j.createdAt = Math.min(j.createdAt, T(q.sentDay + 1, "10:00"));
    });
    f.lost.forEach((reason, i) => {
      const l = mk(i + 3, -28 + ((i * 5) % 24), {});
      quote(l, { title: TITLES[l.trade][(i * 2) % TITLES[l.trade].length], value: VALUES[l.trade][i % VALUES[l.trade].length], status: "lost", lostReason: reason });
    });
    open.forEach(([, person, trade, title, value, sent, last], i) => {
      const [name, area] = person.split("|");
      const l = mk(i + 1, sent - 1, { name, area, trade });
      quote(l, { title, value, status: "sent", sentDay: sent, lastContactDay: last });
    });
    const quoted = wins.length + f.lost.length + open.length;
    for (let i = 0; i < f.qualified - quoted; i++) mk(i + 2, -29 + ((i * 7) % 28), {});
    for (let i = 0; i < f.leads - f.qualified; i++) mk(i, -30 + ((i * 3) % 29), { qualified: false });
    const mine = leads.filter((l) => l.campaignId === c.id);
    for (let i = 0; i < f.dups; i++) {
      const orig = mine[(i * 9 + 4) % mine.length];
      mk(i, Math.min(-1, orig.day + 1), { name: orig.name, area: orig.area, trade: orig.trade, duplicateOf: orig.id, qualified: orig.qualified });
    }
  }

  /* ── today's calls ── */
  const calls: Call[] = [];
  const staffName = (id: ID | null) => STAFF.find((p) => p.id === id)?.name || "the crew";
  const weekday = new Intl.DateTimeFormat("en-IE", { timeZone: "UTC", weekday: "long" });
  const dayWord = (d: number) => (d === 0 ? "today" : d === 1 ? "tomorrow" : d === -1 ? "yesterday" : weekday.format(dateOf(baseDate, d)));
  const win = (v: Visit) => `${dayWord(v.day)} ${hhmm(v.start)} to ${hhmm(v.end)}`;
  const queue = { N: BOARD.filter((v) => v.via === "N"), R: BOARD.filter((v) => v.via === "R"), H: BOARD.filter((v) => v.via === "H"), F: BOARD.filter((v) => v.via === "F") };
  const QUOTED = ["Rita Fagan|Inchicore", "Yvonne Kiely|Dundrum", "Fergal Donnelly|Templeogue", "Bernie Mooney|Drimnagh"].map((p) => quotes.find((q) => q.name === p.split("|")[0] && q.status === "sent")!);
  const OTHER: [string, string, string, string][] = [
    ["Caroline Dowling", "What time is the yard open until today", "Opening hours given", "The yard and office are open until 17:00 today and from 08:00 tomorrow."],
    ["Michael Tierney", "Can I get a copy of my invoice from last month", "Invoice copy re-sent", "I have re-sent that invoice to the email address on your account."],
    ["Padraig Hayes", "Do you cover Lucan for skip hire", "Service area confirmed", "Yes, Lucan is inside our skip hire area. I can book one whenever you are ready."],
  ];
  const mkCall = (time: string, p: Partial<Call> & { callerName: string; intent: CallIntent; outcome: string; summary: string; routingReason: string; transcript: Turn[] }): Call => {
    const c: Call = { id: next("call", "C-"), at: T(0, time), durationSec: 70 + ((calls.length * 37) % 150), phone: "", verified: true, answered: true, urgency: "routine", handler: "auto", escalated: false, status: "resolved", extracted: [], jobIds: [], ...p };
    if (!c.phone) c.phone = (c.contactId && contacts.find((x) => x.id === c.contactId)?.phone) || phone(calls.length + 60);
    calls.push(c);
    ev(c.at, "reception", "Call answered by the receptionist in 2 seconds.", [{ type: "call", id: c.id }]);
    return c;
  };
  const confirm = (c: Call, job: Job, body: string, revises?: ID) => {
    const note: Notification = { id: next("note", "N-"), to: c.callerName, channel: "SMS", body, at: c.at + 3, status: "simulated", jobId: job.id, revises };
    notifications.push(note);
    c.notificationId = note.id;
    ev(c.at + 3, "system", `Text sent to ${first(c.callerName)} (simulated).`, [{ type: "call", id: c.id }, { type: "job", id: job.id }]);
    return note;
  };
  const fields = (c: Call, address: string, description: string, more: [string, string][] = []) => {
    c.extracted = [["Name", c.callerName], ["Phone", c.phone], ["Job address", address], ["Description", description], ["Attachments", "None"], ...more];
  };

  let other = 0;
  let quoted = 0;
  for (const [time, kind, ref] of DAYBOOK) {
    if (kind === "H" && !queue.H.length) {
      // The fourth hire call is a question about a booking already made.
      const kq = byKey.k6;
      const c = mkCall(time, {
        callerName: "Martina Coyle", contactId: "CT-centre", siteId: "ST-centre", intent: "hire", jobIds: [kq.job.id], outcome: "Service visit confirmed",
        summary: `Asked when the portaloo would be serviced. Booked ${win(kq.visit)} with Kevin Doyle, read from the schedule.`,
        routingReason: "Verified customer asking about their own hire: answered from the live schedule.",
        transcript: [
          { who: "caller", text: "Hi, Martina at Greenhills Community Centre. When is the portaloo due its service?" },
          { who: "reception", text: `Hi Martina. Kevin is booked to service it ${win(kq.visit)}.`, note: "Read from the schedule. Nothing new created." },
          { who: "caller", text: "Perfect, thank you." },
        ],
      });
      fields(c, "Greenhills Community Centre", "Asking when a hired unit will be serviced", [["Booking", kq.job.id]]);
    } else if (kind === "N" || kind === "H") {
      const v = queue[kind].shift()!;
      const { job, visit } = byKey[v.k];
      const name = nameOf(job.contactId);
      const site = sites.find((s) => s.id === job.siteId)!;
      const eng = first(staffName(visit.staffId));
      const hire = kind === "H";
      const c = mkCall(time, {
        callerName: name, contactId: job.contactId, siteId: job.siteId, intent: hire ? "hire" : "new_work", jobIds: [job.id],
        outcome: hire ? "Hire booked" : "Job booked", summary: `${job.title}, ${site.area}. Booked with ${staffName(visit.staffId)}, ${win(visit)}.`,
        routingReason: hire ? "Standard hire item inside the service area: booked without a person." : `Routine ${v.trade === "boiler" ? "boiler servicing" : v.trade} on the approved list: booked without a person.`,
        transcript: [
          { who: "caller", text: `Hi, it's ${first(name)} in ${site.area}. ${v.say}.` },
          { who: "reception", text: `I can sort that for you, ${first(name)}. Is the address still ${site.address}?`, note: "Caller matched on number" },
          { who: "caller", text: "That's the one." },
          { who: "reception", text: `I have ${eng} free ${win(visit)}. Will that suit?`, note: "Earliest eligible crew" },
          { who: "caller", text: "Yes, that works." },
          { who: "reception", text: `That's booked. You'll get a text with the details now and another when ${eng} is on the way.` },
        ],
      });
      job.callId = c.id;
      job.createdAt = c.at + 2;
      job.scope = v.say + ".";
      fields(c, site.address, v.say!, [["Preferred time", hire ? "As soon as possible" : "Next free slot"], ["Trade", v.trade], ["Urgency", "Routine"]]);
      n++;
      const tracked = calls.length % 3 === 0 ? "referral" : calls.length % 3 === 1 ? "organic" : v.trade === "plumbing" ? "g-plumb" : v.trade === "boiler" ? "g-boiler" : v.trade === "roofing" ? "m-roof" : v.trade === "painting" ? "m-paint" : "organic";
      const l: Lead = { id: next("lead", "L-"), campaignId: tracked, channel: CAMPAIGNS.find((x) => x.id === tracked)!.channel, method: "phone", name, area: site.area, trade: v.trade, day: 0, qualified: true, responseMins: 0, callId: c.id };
      leads.push(l);
      c.leadId = l.id;
      ev(c.at + 1, "reception", `Customer matched, no open request for this address. ${job.title} identified as routine work.`, [{ type: "call", id: c.id }]);
      ev(c.at + 2, "reception", `Booked with ${staffName(visit.staffId)}, ${win(visit)}.`, [{ type: "call", id: c.id }, { type: "job", id: job.id }, { type: "visit", id: visit.id }]);
      confirm(c, job, `A1 Tradesmen: ${eng} is booked for ${job.title.toLowerCase()} ${win(visit)}. We will text when ${eng} is on the way.`);
    } else if (kind === "R") {
      const v = queue.R.shift()!;
      const { job, visit } = byKey[v.k];
      const name = nameOf(job.contactId);
      const eng = first(staffName(visit.staffId));
      const c = mkCall(time, {
        callerName: name, contactId: job.contactId, siteId: job.siteId, intent: "reschedule", jobIds: [job.id],
        outcome: "Visit moved", summary: `${job.title} moved from ${v.from!.toLowerCase()} to ${win(visit)}. Old slot released.`,
        routingReason: "Verified customer moving their own booking to a free slot: no person needed.",
        transcript: [
          { who: "caller", text: `Hi, ${first(name)} here. I have someone booked with you and that time doesn't suit any more.` },
          { who: "reception", text: "No problem. Can you confirm the address so I can find the booking?" },
          { who: "caller", text: sites.find((s) => s.id === job.siteId)!.address + "." },
          { who: "reception", text: `Thanks, ${first(name)}. I can move it to ${win(visit)} with ${eng}. Will I do that?`, note: "Identity verified" },
          { who: "caller", text: "Please do." },
          { who: "reception", text: "Done. The old slot is released and an updated text is on its way to you." },
        ],
      });
      fields(c, sites.find((s) => s.id === job.siteId)!.address, "Move an existing booking", [["Old time", v.from!], ["New time", win(visit)]]);
      ev(c.at + 2, "reception", `Visit moved to ${win(visit)}. ${v.from} released.`, [{ type: "call", id: c.id }, { type: "job", id: job.id }, { type: "visit", id: visit.id }]);
      confirm(c, job, `A1 Tradesmen: your ${job.title.toLowerCase()} has moved to ${win(visit)} with ${eng}. This replaces the earlier time.`);
    } else if (kind === "F") {
      const v = queue.F.shift()!;
      const { job, visit } = byKey[v.k];
      const orig = hist[v.of!];
      const name = nameOf(job.contactId);
      const eng = first(staffName(visit.staffId));
      const c = mkCall(time, {
        callerName: name, contactId: job.contactId, siteId: job.siteId, intent: "repeat_fault", urgency: "soon", jobIds: [job.id, orig.id],
        outcome: "Return visit booked", summary: `Same fault as ${orig.title.toLowerCase()}. Return visit booked with ${staffName(visit.staffId)}, ${win(visit)}, no charge.`,
        routingReason: "Repeat fault inside the workmanship cover period: a return visit is approved without a person.",
        transcript: [
          { who: "caller", text: `Hi, this is ${first(name)}. You were out to me a few weeks ago and the same problem is back.` },
          { who: "reception", text: "I'm sorry to hear that. Can you confirm the address for me?" },
          { who: "caller", text: sites.find((s) => s.id === job.siteId)!.address + "." },
          { who: "reception", text: `Thanks. I can see that job, and it is covered, so there is no call-out charge. I have ${eng} ${win(visit)}.`, note: "Linked to the original job" },
          { who: "caller", text: "That's fine, thanks." },
          { who: "reception", text: "Booked. You'll get a text now, and the engineer will have the notes from the first visit." },
        ],
      });
      job.callId = c.id;
      job.createdAt = c.at + 2;
      fields(c, sites.find((s) => s.id === job.siteId)!.address, "The earlier fault has come back", [["Original job", orig.id], ["Trade", v.trade], ["Urgency", "Soon"]]);
      ev(c.at + 2, "reception", `Return visit opened and linked to ${orig.id}. First-time fix for that job now counts as missed.`, [{ type: "call", id: c.id }, { type: "job", id: job.id }, { type: "job", id: orig.id }]);
      confirm(c, job, `A1 Tradesmen: ${eng} will be back ${win(visit)} to put this right. There is no charge for this visit.`);
    } else if (kind === "E") {
      const { job, visit, v } = byKey[ref!];
      const name = nameOf(job.contactId);
      const eng = first(staffName(visit.staffId));
      const status = v.late === "weather" ? `${eng} is held up by the rain and has not started. We will text you a new time as soon as the roof is dry enough to open`
        : v.late === "?" ? `${eng} was sent to an urgent call first and is running behind. The office will ring you with a time` : `${eng} is booked for ${win(visit)}`;
      const c = mkCall(time, {
        callerName: name, contactId: job.contactId, siteId: job.siteId, intent: "eta", jobIds: [job.id],
        outcome: "Arrival time given", summary: `Asked when ${eng} would arrive for ${job.title.toLowerCase()}. ${status}.`,
        routingReason: "Verified customer asking about their own booking: answered from the live schedule.",
        transcript: [
          { who: "caller", text: `Hi, I have ${eng} coming out to me ${dayWord(visit.day)} and I'm wondering what time to expect.` },
          { who: "reception", text: "I can check that. What's the address?" },
          { who: "caller", text: sites.find((s) => s.id === job.siteId)!.address + "." },
          { who: "reception", text: `Thanks, ${first(name)}. ${status}. You'll get a text when ${eng} sets off.`, note: "Read from the schedule. Nothing new created." },
          { who: "caller", text: "Great, thanks." },
        ],
      });
      fields(c, sites.find((s) => s.id === job.siteId)!.address, "Asking for an arrival time", [["Booking", job.id]]);
      ev(c.at + 1, "reception", `Arrival time read from ${job.id}. No new enquiry or visit created.`, [{ type: "call", id: c.id }, { type: "job", id: job.id }]);
    } else if (kind === "Q") {
      const q = QUOTED[quoted++];
      const c = mkCall(time, {
        callerName: q.name, intent: "quote", outcome: "Quote details given",
        summary: `Asked about the quote for ${q.title.toLowerCase()}. Value and what it covers read back, quote re-sent by email.`,
        routingReason: "Verified customer asking about their own quote: answered from the quote on file. No price was made up.",
        transcript: [
          { who: "caller", text: `Hi, it's ${first(q.name)} in ${q.area}. I got a quote from you and wanted to check what it includes.` },
          { who: "reception", text: "Of course. Can you confirm the email address or the address the quote was for?" },
          { who: "caller", text: "It's the house in " + q.area + "." },
          { who: "reception", text: `Thanks. Your quote for ${q.title.toLowerCase()} is on file. I've re-sent it to your email with the full breakdown. If you'd like changes, Orla Keane looks after quotes and I can ask her to ring you.`, note: "Read from the quote. No new figure given." },
          { who: "caller", text: "No, that's all I needed." },
        ],
      });
      c.leadId = q.leadId;
      q.lastContactDay = 0;
      fields(c, q.area, "Question about an open quote", [["Quote", q.id]]);
      ev(c.at + 1, "reception", `Quote ${q.id} read back and re-sent by email (simulated).`, [{ type: "call", id: c.id }, { type: "quote", id: q.id }]);
    } else if (kind === "O") {
      const [name, ask, outcome, answer] = OTHER[other++];
      const c = mkCall(time, {
        callerName: name, intent: "other", outcome, summary: `${ask}. ${answer}`, verified: other === 2,
        routingReason: "General question with an approved answer: no person needed.",
        transcript: [{ who: "caller", text: `Hi, ${ask.toLowerCase()}?` }, { who: "reception", text: answer }, { who: "caller", text: "Lovely, thanks." }],
      });
      fields(c, "Not given", ask);
    }
  }
  /* ── the five calls a person handled ── */
  const complaintJob = hist[35];
  const dCall = (time: string, p: Parameters<typeof mkCall>[1], owner: ID, resolution: string, pickup: string) => {
    const c = mkCall(time, { ...p, handler: "duty", escalated: true, ownerId: owner, resolvedBy: owner, resolution });
    ev(c.at + 1, "reception", `Passed to ${staffName(owner)} with the caller's details and a summary. ${pickup}`, [{ type: "call", id: c.id }, { type: "staff", id: owner }]);
    ev(c.at + 9, owner, resolution, [{ type: "call", id: c.id }], true);
    return c;
  };
  const c1 = dCall("09:12", {
    callerName: nameOf(complaintJob.contactId), contactId: complaintJob.contactId, siteId: complaintJob.siteId, intent: "complaint", urgency: "soon", jobIds: [complaintJob.id],
    outcome: "Complaint logged, snag visit agreed", summary: "Unhappy with the finish on a repaint from last week: says the hall is patchy in daylight.",
    routingReason: "Complaints always go to a person. Passed to the duty coordinator with the job and its photos.",
    transcript: [
      { who: "caller", text: "Hi, I had painting done last week and I'm not happy with it. The hall is patchy when the light hits it." },
      { who: "reception", text: "I'm sorry about that. I'm going to put you through to Sinéad, our duty coordinator, who can look at the job with you. One moment.", note: "Complaint: handed to a person" },
      { who: "duty", text: "Hi, Sinéad here. I have the job in front of me. I'd like our supervisor to call out and look at it with you. Would Thursday morning suit?" },
      { who: "caller", text: "Thursday is fine." },
    ],
  }, "sinead", "Complaint logged against the job. Snag visit agreed for Thursday morning; no after photo on file to compare against.", "Picked up in 6 seconds.");
  fields(c1, sites.find((s) => s.id === complaintJob.siteId)!.address, "Patchy finish on the hall repaint", [["Original job", complaintJob.id], ["Urgency", "Soon"]]);

  const gas = byKey.t3;
  const c2 = dCall("10:48", {
    callerName: nameOf(gas.job.contactId), contactId: gas.job.contactId, siteId: gas.job.siteId, intent: "new_work", urgency: "urgent", jobIds: [gas.job.id],
    outcome: "Urgent visit sent", summary: "Reported a smell of gas near the boiler. Treated as a possible hazard and passed straight to a person.",
    routingReason: "Possible hazard. The receptionist gives no safety advice and books nothing: straight to the duty coordinator.",
    transcript: [
      { who: "caller", text: "Hi, there's a smell of gas in the utility room near the boiler. Can someone come out?" },
      { who: "reception", text: "I'm putting you straight through to our duty coordinator now. Please stay on the line.", note: "Urgent hazard: no advice given, handed over at once" },
      { who: "duty", text: "Sinéad here. I have your address. I'll stay with you while we get this looked after and I'm sending an engineer as a priority." },
    ],
  }, "sinead", "Sinéad took the call, followed the emergency procedure with the caller and sent Tomasz Kowalski as a priority at 13:10.", "Picked up in 4 seconds.");
  fields(c2, sites.find((s) => s.id === gas.job.siteId)!.address, "Smell of gas near the boiler", [["Urgency", "Urgent"], ["Trade", "boiler"]]);
  gas.job.callId = c2.id;
  gas.job.createdAt = c2.at + 6;

  const damp = byKey.n9;
  const c3 = mkCall("11:30", {
    callerName: nameOf(damp.job.contactId), contactId: damp.job.contactId, siteId: damp.job.siteId, intent: "new_work", urgency: "soon", jobIds: [damp.job.id], handler: "duty", escalated: true,
    ownerId: "conor", resolvedBy: "conor", resolution: "Conor booked a short inspection with Niall Sheridan so the right trade is sent for the repair.",
    outcome: "Inspection booked", summary: "Damp patch on a ceiling below a bathroom and near the roofline. Not clear whether it is plumbing or roofing.",
    routingReason: "Scope is unclear, so the receptionist does not guess the trade. Passed to the duty team.",
    transcript: [
      { who: "caller", text: "There's a damp patch on the ceiling. It's under the bathroom but it's also right at the edge of the roof, so I don't know who I need." },
      { who: "reception", text: "I don't want to send you the wrong trade, so I'm passing you to someone who can decide that with you. One moment.", note: "Ambiguous scope: handed to a person" },
      { who: "duty", text: "Hi, Conor here. I've read the notes. I'll book a short inspection first and we'll take it from there." },
    ],
  });
  fields(c3, sites.find((s) => s.id === damp.job.siteId)!.address, "Damp patch on the ceiling, cause unclear", [["Urgency", "Soon"], ["Trade", "Not known"]]);
  ev(c3.at + 1, "reception", "Passed to Sinéad Walsh with the caller's details and a summary. 60 second fallback timer started.", [{ type: "call", id: c3.id }, { type: "staff", id: "sinead" }]);
  ev(c3.at + 2, "system", "Handoff not picked up: Sinéad was on another call. After 60 seconds the call went to Conor Daly with the same summary.", [{ type: "call", id: c3.id }, { type: "staff", id: "conor" }]);
  ev(c3.at + 3, "conor", "Conor picked up in 9 seconds and booked the inspection.", [{ type: "call", id: c3.id }, { type: "job", id: damp.job.id }], true);
  damp.job.callId = c3.id;
  damp.job.createdAt = c3.at + 5;

  const c4 = dCall("13:55", {
    callerName: "Caller not verified", verified: false, intent: "eta", urgency: "routine", jobIds: [byKey.n3.job.id],
    outcome: "No details given, checked with the customer", summary: "Said he was the landlord and asked when the plumber was due at a tenant's address, and for the tenant's number.",
    routingReason: "Identity could not be confirmed against the booking, so no job details were given. Passed to the duty coordinator.",
    transcript: [
      { who: "caller", text: "I'm the landlord for a house you're at today. What time is your plumber there, and can you give me the tenant's mobile?" },
      { who: "reception", text: "I'm not able to share details of a booking unless I can confirm you're on it. I'll pass you to our duty coordinator.", note: "Unverified: no job details given" },
      { who: "duty", text: "Sinéad speaking. I'll check with the person who made the booking and come back to you." },
    ],
  }, "sinead", "Sinéad rang the customer on the booking, who confirmed the landlord. Arrival window shared; no phone number given out.", "Picked up in 11 seconds.");
  fields(c4, "Withheld until verified", "Third party asking about someone else's booking");

  const moved = byKey.k5;
  const c5 = dCall("15:20", {
    callerName: nameOf(moved.job.contactId), contactId: moved.job.contactId, siteId: moved.job.siteId, intent: "complaint", urgency: "soon", jobIds: [moved.job.id],
    outcome: "Complaint logged, skip moved", summary: "Neighbour's driveway partly blocked by a skip delivered this week.",
    routingReason: "Complaints always go to a person. Passed to the duty team with the hire record.",
    transcript: [
      { who: "caller", text: "The skip you dropped is sticking out across next door's driveway and they can't get the car out." },
      { who: "reception", text: "I'm sorry about that. I'm passing you to the duty team so it can be moved today. One moment.", note: "Complaint: handed to a person" },
      { who: "duty", text: "Conor here. Kevin is finished nearby at three. I'll have him with you by quarter to four to move it." },
    ],
  }, "conor", "Conor sent Kevin Doyle, who moved the skip clear at 15:48.", "Picked up in 7 seconds.");
  fields(c5, sites.find((s) => s.id === moved.job.siteId)!.address, "Skip blocking a neighbour's driveway", [["Urgency", "Soon"], ["Trade", "hire"]]);
  moved.job.callId = c5.id;
  moved.job.createdAt = c5.at + 5;
  calls.sort((a, b) => a.at - b.at);

  /* ── things the office still did by hand today ── */
  const interventions: Intervention[] = [];
  const ix = (time: string, kind: Intervention["kind"], staffId: ID, text: string, reason: string, refs: Ref[]) => interventions.push({ id: next("ix", "IX-"), at: T(0, time), kind, staffId, text, reason, refs });
  ix("09:24", "manual_booking", "sinead", "Booked the snag visit for the hall repaint complaint.", "A complaint needs a person to agree the next step with the customer.", [{ type: "call", id: c1.id }, { type: "job", id: complaintJob.id }]);
  ix("11:36", "manual_booking", "conor", "Booked the damp patch inspection with Niall Sheridan.", "The trade could not be told from the call, so a person chose it.", [{ type: "call", id: c3.id }, { type: "job", id: damp.job.id }]);
  ix("10:05", "copying_details", "orla", "Typed a site survey from an emailed PDF into the quote for Halpin Property Management.", "The survey arrived as a scanned PDF, not through the enquiry form.", [{ type: "staff", id: "orla" }]);
  ix("13:40", "chasing_crew", "conor", "Rang Liam O'Connor about the flat roof patch.", "Rain stopped the job and the visit had no update on it.", [{ type: "job", id: byKey.l2.job.id }]);
  ix("14:20", "chasing_crew", "conor", "Rang Tomasz Kowalski for an arrival time on the shower pump job.", "Tomasz was moved to the urgent call and had not checked in at the next job.", [{ type: "job", id: byKey.t4.job.id }]);
  ix("11:50", "relaying_update", "sinead", "Rang Fiona Brady about the sanitaryware delay on P-207.", "No new dates could be offered until the alternative delivery is approved.", [{ type: "project", id: "P-207" }]);
  ix("15:05", "relaying_update", "sinead", "Rang the crèche to confirm Dara's start time tomorrow.", "The manager asked for a call, not a text.", [{ type: "job", id: byKey.d1.job.id }]);

  /* ── the management queue ── */
  const stale = quotes.filter((q) => q.status === "sent" && q.lastContactDay <= -7);
  const daraMissing = hist.filter((j, i) => HISTORY[i][1] === "dara" && !j.evidence.some((e) => e.kind === "after"));
  const act = (p: Omit<Action, "id" | "status" | "history">): Action => ({ id: next("act", "ACT-"), status: "open", history: [{ at: T(0, "07:00"), by: "system", text: "Raised." }], ...p });
  const actions: Action[] = [
    act({ key: "delivery", kind: "delivery", dept: "projects", rank: 100, level: "director", ownerId: "declan", due: T(0, "17:30"), title: "Approve the alternative delivery for P-207",
      evidence: ["Liffey Plumbing Supplies moved the sanitaryware from today to the day after tomorrow, 14:00.", "Southside Trade Supplies has the same order in stock for tomorrow, 13:00.", "The plumbing fit-out and the painting both wait on it."],
      refs: [{ type: "project", id: "P-207" }, { type: "job", id: p5.id }, { type: "job", id: p6.id }],
      impact: "Handover slips two days as things stand. The alternative cuts that to one day.", assumptions: "Tomasz and Dara keep their next free days. Southside's cut-off for tomorrow is 17:30 today.",
      proposed: "Switch the order to Southside Trade Supplies for €85 more, then move the fit-out and the painting in sequence and tell the customer.", doLabel: "Approve delivery" }),
    act({ key: "invoice", kind: "invoice", dept: "billing", rank: 80, level: "manager", ownerId: "marek", due: T(1, "12:00"), title: "Release the invoice for " + boiler.id,
      evidence: ["Gas boiler replacement for Paul Hennessy, Templeogue, signed off four days ago.", "Before and after photos, parts and hours are all on the job.", "Held only because it is over the €1,500 review line."],
      refs: [{ type: "job", id: boiler.id }, { type: "invoice", id: boiler.invoiceId! }],
      impact: "€1,850 of finished work has not been invoiced. Each day adds a day to when it is paid.", assumptions: "Payment terms are 14 days from the invoice date.",
      proposed: "Approve the draft as it stands and issue it.", doLabel: "Release invoice" }),
    act({ key: "collection", kind: "collection", dept: "hire", rank: 75, level: "duty", ownerId: "conor", due: T(0, "17:00"), title: "Allocate the Kimmage skip collection",
      evidence: ["Joan Whelan asked for collection by web form two days ago.", "It was due yesterday and has no driver.", "Kevin Doyle is free tomorrow from 08:00."],
      refs: [{ type: "job", id: skip.id }],
      impact: "The skip is on a driveway a day past its date and cannot go out on another hire.", assumptions: "Kevin's first booking tomorrow is 10:30 in Greenhills.",
      proposed: "Give the collection to Kevin Doyle tomorrow 08:00 to 09:00 and text the customer.", doLabel: "Allocate Kevin" }),
    act({ key: "evidence", kind: "evidence", dept: "painting", rank: 60, level: "manager", ownerId: "declan", due: T(2, "17:00"), title: "Dara Kelly: after photos missing on 4 of 12 visits",
      evidence: ["12 comparable painting visits in the last 30 days, 8 closed with before and after photos.", "Ciara Flynn, same work type: 9 of 9.", "One of the four is the hall repaint a customer complained about this morning."],
      refs: [{ type: "staff", id: "dara" }, ...daraMissing.map((j) => ({ type: "job" as const, id: j.id }))],
      impact: "Without an after photo a complaint cannot be checked against the finished work, and one invoice is held.", assumptions: "The cause of each miss has not been reviewed yet. Some may be access, not omission.",
      proposed: "Ask a supervisor to go through the four jobs with Dara and record the cause of each. This is a review, not a disciplinary step.", doLabel: "Assign review" }),
    act({ key: "capacity", kind: "capacity", dept: "estimating", rank: 55, level: "director", ownerId: "orla", due: T(1, "17:00"), title: "Hold plumbing ad spend until the backlog clears",
      evidence: ["Google Ads plumbing is returning seven times its spend in booked work.", "Plumbing crews are more than 80% booked for the next three days, travel included.", "Six plumbing quotes are still open."],
      refs: [{ type: "campaign", id: "g-plumb" }],
      impact: "More spend now would bring in work that cannot be started this week, and slow answers lose quotes.", assumptions: "Three plumbing crews, with Niall Sheridan on leave tomorrow.",
      proposed: "Keep the plumbing budget where it is this week and review it once the backlog is under three days.", doLabel: "Hold the budget" }),
    act({ key: "stale", kind: "stale_quotes", dept: "estimating", rank: 50, level: "manager", ownerId: "orla", due: T(1, "12:00"), title: `Follow up ${stale.length} quotes with no contact in a week`,
      evidence: stale.map((q) => `${q.name}, ${q.area}: ${q.title.toLowerCase()}, sent ${-q.sentDay} days ago.`),
      refs: stale.map((q) => ({ type: "quote" as const, id: q.id })),
      impact: "Quotes that go a week without contact are usually lost.", assumptions: "Based on the lost reasons recorded in the last 30 days.",
      proposed: "Create one follow-up call for each quote, due tomorrow, with Orla Keane.", doLabel: "Create follow-ups" }),
    act({ key: "rebook", kind: "rebook", dept: "roofing", rank: 40, level: "duty", ownerId: "conor", due: T(0, "17:00"), title: "Rebook the flat roof patch held by rain",
      evidence: ["Liam O'Connor could not open the roof today: rain since midday.", "The customer was told at 13:31 that a new time would follow."],
      refs: [{ type: "job", id: byKey.l2.job.id }],
      impact: "The customer is waiting on a time and the visit is still sitting on today.", assumptions: "The next dry slot is taken from Liam's free time, not the forecast.",
      proposed: "Move the visit to Liam's next free slot and send one updated text.", doLabel: "Rebook" }),
  ];

  /* ── ids: jobs run up to J-1047, so the next one made is J-1048 ── */
  const RESERVED: [Job, number][] = [[boiler, 1019], [skip, 1027]];
  const ordered = jobs.slice().sort((a, b) => a.createdAt - b.createdAt);
  const free: number[] = [];
  for (let i = 1047; free.length < jobs.length - RESERVED.length; i--) if (!RESERVED.some((r) => r[1] === i)) free.unshift(i);
  const idMap: Record<string, string> = {};
  let f = 0;
  for (const j of ordered) {
    const fixed = RESERVED.find((r) => r[0] === j);
    idMap[j.id] = "J-" + (fixed ? fixed[1] : free[f++]);
  }
  const fix = (x: unknown): unknown => {
    if (typeof x === "string") return x.replace(/J#\d+/g, (m) => idMap[m] || m);
    if (Array.isArray(x)) return x.map(fix);
    if (x && typeof x === "object") {
      const o: Record<string, unknown> = {};
      for (const k of Object.keys(x)) o[k] = fix((x as Record<string, unknown>)[k]);
      return o;
    }
    return x;
  };
  seq.job = 1047;

  const state: State = {
    version: VERSION, baseDate, clock: START_CLOCK, role: "eugene", engineerId: "aoife",
    staff: STAFF, contacts, sites, calls, jobs, visits, invoices, projects: [project], campaigns: CAMPAIGNS, leads, quotes, actions, tasks, notifications, events, interventions,
    targets: { auto_handled: 0.85, response_time: 30, quote_win: 0.4, commitments: 0.92, first_fix: 0.9, evidence: 0.95, hours: 1.1, margin: 0.4, invoice_delay: 3, milestones: 0.9 },
    perfNotes: [], ran: {}, seq,
  };
  return fix(state) as State;
}
