export type Trade =
  | "Electrical"
  | "Plumbing"
  | "Carpentry"
  | "Painting"
  | "Helper";

export type LatLng = { latitude: number; longitude: number };

export type PayUnit = "fixed" | "per day" | "per hour" | "per store";

export type Job = {
  id: string;
  trade: Trade;
  title: string;
  /** Neighbourhood shown on the card, e.g. "Kadavanthra" */
  area: string;
  /** Shown after the area in the sheet, e.g. "Kochi" */
  city?: string;
  /** Approximate pin. The exact address is shared only after the client confirms. */
  coordinate: LatLng;
  /** Rupees, whole number */
  pay: number;
  payUnit: PayUnit;
  /** Short schedule line for the card, e.g. "Today · 2–6 PM" */
  when: string;
  urgent?: boolean;
  /** Vacancies for this job (every job has them). Vacant = total − filled. */
  slots: JobSlots;
  duration: string;
  description: string;
  requirements: string[];
  client: { name: string; rating: number; jobsPosted: number };
  /** Step-by-step list of what the worker will do on site */
  todo?: string[];
  timing?: JobTiming;
  /** Leave out (or empty) when there is no dress code */
  dressCode?: string[];
  dos?: string[];
  donts?: string[];
  /** Expected payment date, e.g. "Within 2 days of completion" */
  payoutDate?: string;
  /** Where the money goes, e.g. "Bank account on file" */
  payoutMethod?: string;
  /** Documents to carry or share before starting */
  documents?: string[];
  /** HR contact for this job. "Chat with HR" opens WhatsApp to this number. */
  hr?: JobHR;
  /**
   * How the job runs on site. "standard" (default): sign in, do the work, sign off.
   * "coordinator": a field coordinator who signs in with a selfie, then scans the team's
   * Profile QRs to mark attendance in the Ongoing tab's coordinator portal.
   */
  procedure?: JobProcedure;
  /** Every date the job runs, YYYY-MM-DD (local). More than one = a multi-day job. */
  days?: string[];
  /**
   * A field coordinator takes attendance on site by scanning workers' Profile QRs. Workers on
   * this job see "Your attendance" (per day) on their Ongoing screen.
   */
  qrAttendance?: boolean;
  /** QR-attendance jobs: the on-site field coordinator, the worker's contact once work starts (not HR) */
  fieldCoordinator?: { name: string; /** E.164 */ phone: string };
  /** audit jobs: the stores to visit, and how often HR reviews the visits */
  audit?: AuditPlan;
  /** coordinator jobs: the crew whose attendance they mark */
  team?: { jobId: string; name: string };
};

/**
 * standard: sign in, do the work, sign off (300 m site checks, selfies verified live).
 * coordinator: field coordinator portal with QR attendance.
 * audit: a route of stores (e.g. mystery audits). Per store: sign-in selfie, proof of audit,
 * sign-off selfie. No location requirement and nothing waits for verification; HR reviews the
 * visits in batches (e.g. every 50 stores).
 */
export type JobProcedure = "standard" | "coordinator" | "audit";

export type AuditStore = {
  id: string;
  name: string;
  address: string;
  /** for Directions; optional */
  coordinate?: LatLng;
};

export type AuditPlan = {
  stores: AuditStore[];
  /** HR reviews every this many finished stores, e.g. 50 */
  reviewEvery: number;
  /** proof photos needed before signing off a store */
  proofRequired: boolean;
  /** what the proof should show, e.g. "Shelf photos and the bill" */
  proofHint?: string;
};

export type JobSlots = {
  /** e.g. 50 vacancies */
  total: number;
  /** already booked by workers */
  filled: number;
};

export type JobTiming = {
  /** e.g. "Today, 2 Dec" or "Mon–Tue" */
  date: string;
  /** e.g. "2:00 PM – 6:00 PM" */
  hours: string;
  /** e.g. "1:45 PM at the site gate" */
  reportBy?: string;
  /** e.g. "15 min tea break" */
  breaks?: string;
};

export type JobHR = {
  name: string;
  /** International format, digits only, no "+": e.g. "919876543210" */
  whatsapp: string;
};

/** One selectable day in the slot picker */
export type Day = {
  date: Date;
  /** YYYY-MM-DD, local time. Send this to your API. */
  key: string;
  /** "Today", "Tmrw", "Mon"… */
  short: string;
  dayNum: number;
  /** "Sat, 3 Oct" */
  long: string;
};

export type TimeSlot = {
  /** Display + API value, e.g. "10:00 AM" */
  time: string;
  full: boolean;
};

/** pending: waiting for HR approval · approved: HR confirmed (WhatsApp sent) · rejected: HR declined */
export type BookingStatus = "pending" | "approved" | "rejected";

export type Booking = {
  /** Server id once the slot is confirmed */
  id?: string;
  jobId: string;
  status: BookingStatus;
  /** Human label used on the card chip and confirmation, e.g. "Today, 2:00 PM – 6:00 PM" */
  label: string;
  /** YYYY-MM-DD, when the slot has a fixed date */
  date?: string;
  time?: string;
};
