/* A1 Tradesmen demo: the one typed store every A1 page reads.
   All of it is illustrative demo data. Only Eugene Murphy and the company are real. */

export type ID = string;
/** Minutes from 00:00 on demo day 0. Tomorrow 14:00 is 1440 + 840. */
export type At = number;

export type Role = "eugene" | "duty" | "engineer";
export type Trade = "plumbing" | "boiler" | "construction" | "roofing" | "painting" | "hire";
export type Dept = "intake" | "estimating" | "dispatch" | "plumbing" | "roofing" | "painting" | "construction" | "hire" | "projects" | "billing";
/** Why a commitment was missed. Only `individual` counts against a person. */
export type Cause = "supplier" | "dispatch" | "access" | "individual" | "weather";

export type Staff = {
  id: ID;
  name: string;
  role: string;
  dept: Dept;
  kind: "director" | "office" | "engineer";
  skills: Trade[];
  /** shift in minutes of the day */
  shift: [number, number];
  /** days (offsets) this person is not available, with the reason */
  off: Record<number, string>;
};

export type Contact = {
  id: ID;
  name: string;
  phone: string;
  kind: "residential" | "commercial";
  org?: string;
};

export type Site = {
  id: ID;
  contactId: ID;
  address: string;
  area: string;
  access: string;
};

/* ── calls ─────────────────────────────────────────────────────────────── */

export type CallIntent = "new_work" | "eta" | "reschedule" | "repeat_fault" | "complaint" | "quote" | "hire" | "other";
export type Urgency = "routine" | "soon" | "urgent";
export type CallHandler = "auto" | "duty" | "eugene";
/** resolved = nothing left to do. pending = a person still owes the caller something. */
export type CallStatus = "resolved" | "pending";
export type Turn = { who: "caller" | "reception" | "duty"; text: string; note?: string };

export type Call = {
  id: ID;
  at: At;
  durationSec: number;
  callerName: string;
  phone: string;
  contactId?: ID;
  siteId?: ID;
  /** identity confirmed against the record (number plus address). Unverified callers get no job details. */
  verified: boolean;
  /** false = rang out or hung up before anyone answered. Never counted as handled. */
  answered: boolean;
  intent: CallIntent;
  urgency: Urgency;
  handler: CallHandler;
  /** routed to a person (the duty team) at any point */
  escalated: boolean;
  status: CallStatus;
  outcome: string;
  routingReason: string;
  summary: string;
  transcript: Turn[];
  extracted: [string, string][];
  jobIds: ID[];
  leadId?: ID;
  notificationId?: ID;
  /** staff member who owns it once a person is involved */
  ownerId?: ID;
  /** when the fallback timer hands it to the next person */
  fallbackAt?: At;
  resolvedBy?: ID;
  resolution?: string;
  simulated?: boolean;
  /** a scripted call being played: which script, how far it has got, and what it has worked out so far */
  sim?: { id: string; step: number; done: boolean; waiting?: boolean; ctx: Record<string, string | number | undefined> };
};

/* ── jobs, visits, evidence ────────────────────────────────────────────── */

/** left_site is deliberately not complete: a job is complete only when it is signed off. */
export type JobStatus = "unscheduled" | "scheduled" | "in_progress" | "left_site" | "signed_off" | "reopened" | "cancelled";
export type Commercial = "not_ready" | "draft" | "review" | "invoiced" | "paid";

export type Evidence = { id: ID; kind: "before" | "after"; label: string; at: At; by: ID };
export type Part = { name: string; qty: number; cost: number };
export type CheckItem = { id: ID; label: string; done: boolean };
export type Blocker = { reason: string; cause: Cause; since: At; deliveryId?: ID; dependsOn?: ID };

export type Job = {
  id: ID;
  title: string;
  trade: Trade;
  contactId: ID;
  siteId: ID;
  scope: string;
  status: JobStatus;
  createdAt: At;
  /** job value ex VAT */
  value: number;
  estimateHours: number;
  actualHours: number;
  /** labour and parts spent so far */
  directCost: number;
  deadline?: At;
  projectId?: ID;
  phase?: string;
  required?: boolean;
  dependsOn?: ID[];
  blocker?: Blocker;
  checklist: CheckItem[];
  parts: Part[];
  evidence: Evidence[];
  signoff?: { by: string; at: At; method: string };
  invoiceId?: ID;
  /** where the work came from */
  callId?: ID;
  quoteId?: ID;
  /** a return visit for a fault that came back: the job it follows */
  returnOf?: ID;
  /** the customer rang back with the same fault after sign-off */
  callback?: boolean;
  reopenedAt?: At;
  notes?: string;
  /** made during the demo by a person or a simulated call: the clock never completes it by itself */
  demo?: boolean;
  /** a manager's finding on why this job missed a measure. Anything but `individual` takes it off the person's score. */
  reviews?: { metric: MetricKey; cause: Cause; note: string; by: ID }[];
};

export type VisitStatus = "planned" | "on_site" | "done" | "missed" | "cancelled";
export type Visit = {
  id: ID;
  jobId: ID;
  staffId: ID | null;
  day: number;
  start: number;
  end: number;
  status: VisitStatus;
  /** provisional: waiting on a delivery, access or a customer answer */
  hold?: string;
  checkIn?: At;
  checkOut?: At;
  /** the arrival window was missed */
  late?: boolean;
  cause?: Cause;
  causeNote?: string;
  /** a manager changed or confirmed the cause */
  annotatedBy?: ID;
};

export type Invoice = {
  id: ID;
  jobId: ID;
  amount: number;
  directCost: number;
  status: "draft" | "review" | "issued" | "paid";
  createdAt: At;
  issuedAt?: At;
  /** why it has not gone out yet. A draft with no hold issues on the 17:00 billing run. */
  hold?: string;
  /** set when the job behind it is reopened */
  flag?: string;
};

/* ── projects ──────────────────────────────────────────────────────────── */

export type Delivery = {
  id: ID;
  item: string;
  supplier: string;
  /** original promise */
  dueDay: number;
  /** when it will actually arrive */
  etaDay: number;
  etaMin: number;
  status: "on_time" | "delayed" | "alternative_approved" | "delivered";
  blocksJobId: ID;
  alternative?: { supplier: string; day: number; min: number; extraCost: number };
  /** The supplier first ordered from, kept once an alternative is approved. */
  firstSupplier?: string;
};

export type Project = {
  id: ID;
  name: string;
  contactId: ID;
  siteId: ID;
  managerId: ID;
  phases: string[];
  jobIds: ID[];
  deliveries: Delivery[];
  /** agreed finish, as a day offset */
  baselineFinish: number;
  value: number;
};

/* ── sales and marketing ───────────────────────────────────────────────── */

export type Channel = "google" | "meta" | "organic" | "referral" | "unknown";
/** How the enquiry arrived, which is not where the customer came from. */
export type Method = "phone" | "web_form" | "email" | "whatsapp";

export type Campaign = { id: ID; channel: Channel; name: string; trade: Trade | "mixed"; spend: number };

export type Lead = {
  id: ID;
  campaignId: ID;
  channel: Channel;
  method: Method;
  name: string;
  area: string;
  trade: Trade;
  day: number;
  /** a repeat enquiry from someone already counted */
  duplicateOf?: ID;
  qualified: boolean;
  /** minutes to first response */
  responseMins: number;
  quoteId?: ID;
  callId?: ID;
};

export type QuoteStatus = "sent" | "accepted" | "lost";
export type Quote = {
  id: ID;
  leadId: ID;
  campaignId: ID;
  name: string;
  area: string;
  trade: Trade;
  title: string;
  value: number;
  status: QuoteStatus;
  sentDay: number;
  lastContactDay: number;
  lostReason?: string;
  jobId?: ID;
  followUpTaskId?: ID;
};

/* ── actions, tasks, messages, events ──────────────────────────────────── */

export type ActionKind = "delivery" | "invoice" | "collection" | "evidence" | "capacity" | "stale_quotes" | "rebook";
export type ActionStatus = "open" | "assigned" | "snoozed" | "resolved" | "dismissed";
export type ApprovalLevel = "duty" | "manager" | "director";

export type Action = {
  id: ID;
  /** also the key the top-bar island, the brief and Home use for the same decision */
  key: string;
  kind: ActionKind;
  dept: Dept;
  title: string;
  evidence: string[];
  refs: Ref[];
  impact: string;
  assumptions: string;
  proposed: string;
  /** the button that does it */
  doLabel: string;
  ownerId: ID;
  due: At;
  level: ApprovalLevel;
  /** higher is more urgent */
  rank: number;
  status: ActionStatus;
  assignedTo?: ID;
  snoozedUntil?: At;
  history: { at: At; by: ID; text: string }[];
};

export type Task = {
  id: ID;
  title: string;
  kind: "duty" | "follow_up" | "review" | "process" | "coaching" | "billing";
  assigneeId: ID;
  due: At;
  status: "open" | "done";
  createdAt: At;
  refs: Ref[];
  note?: string;
};

export type Notification = {
  id: ID;
  to: string;
  channel: "SMS" | "WhatsApp" | "Email";
  body: string;
  at: At;
  /** every message in the demo is simulated; nothing leaves the browser */
  status: "preview" | "simulated";
  jobId?: ID;
  /** the earlier message this one replaces */
  revises?: ID;
};

export type Ref = { type: "call" | "job" | "visit" | "quote" | "lead" | "project" | "invoice" | "action" | "task" | "staff" | "campaign"; id: ID };

export type Event = {
  id: ID;
  at: At;
  /** "reception" and "system" are automated; anything else is a staff id or "customer" */
  actor: string;
  /** a person had to do this by hand */
  manual: boolean;
  text: string;
  refs: Ref[];
};

export type InterventionKind = "manual_booking" | "copying_details" | "chasing_crew" | "relaying_update";
export type Intervention = { id: ID; at: At; kind: InterventionKind; staffId: ID; text: string; reason: string; refs: Ref[] };

/* ── performance ───────────────────────────────────────────────────────── */

export type MetricKey = "auto_handled" | "response_time" | "quote_win" | "commitments" | "first_fix" | "evidence" | "hours" | "margin" | "invoice_delay" | "milestones";
export type Targets = Record<MetricKey, number>;
export type PerfNote = { id: ID; at: At; by: ID; staffId?: ID; dept: Dept; metric: MetricKey; text: string; follow?: "coaching" | "process"; taskId?: ID };

/* ── the store ─────────────────────────────────────────────────────────── */

export type State = {
  version: number;
  /** the Dublin date demo day 0 stands for, YYYY-MM-DD */
  baseDate: string;
  clock: At;
  role: Role;
  /** who the crew view is signed in as */
  engineerId: ID;
  staff: Staff[];
  contacts: Contact[];
  sites: Site[];
  calls: Call[];
  jobs: Job[];
  visits: Visit[];
  invoices: Invoice[];
  projects: Project[];
  campaigns: Campaign[];
  leads: Lead[];
  quotes: Quote[];
  actions: Action[];
  tasks: Task[];
  notifications: Notification[];
  events: Event[];
  interventions: Intervention[];
  targets: Targets;
  perfNotes: PerfNote[];
  /** scripted calls that have been run: scenario id to the call it made */
  ran: Record<string, ID>;
  seq: Record<string, number>;
};
