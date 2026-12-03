import type {AuditStore, JobProcedure, LatLng, PayUnit, Trade} from '../discover/types';

export type StageState = 'done' | 'now' | 'next';

export type GeoPoint = {latitude: number; longitude: number; accuracy?: number | null};

/** A photo captured or picked in the app, with where it was taken. Send it to the backend as-is. */
export type ProofPhoto = {
  uri: string;
  /** ISO time the photo was captured or picked */
  takenAt: string;
  /** device GPS fix at capture time (null when no fix) */
  location: GeoPoint | null;
  /** GPS stored in the photo's own EXIF, if any (gallery uploads) */
  photoLocation: GeoPoint | null;
  source: 'camera' | 'library';
};

/**
 * Sign-in / sign-off selfie. The worker submits it (pending); the coordinator verifies it on the
 * backend (verified), which also moves the status to Checked in + Working, or Signed off.
 */
export type CheckpointStatus = 'todo' | 'pending' | 'verified' | 'rejected';
export type Checkpoint = {
  status: CheckpointStatus;
  /** submitted selfie, for the thumbnail */
  photoUri?: string;
  /** verified time, e.g. "6:52 AM" */
  at?: string;
  /** why it was rejected, e.g. "Face not visible" */
  note?: string;
};

/** Optional job-specific step; each needs one or more geotagged proof photos. */
export type JobStep = {
  id: string;
  title: string;
  detail?: string;
  /** proof photos already submitted for this step */
  photos: {uri: string}[];
};

/** A sign-in or sign-off at one audit store: recorded at once, reviewed by HR later in a batch. */
export type AuditCheck = {
  /** ISO time */
  at: string;
  photoUri?: string;
  /** GPS fix when there was one; never required for audits */
  location: GeoPoint | null;
};

/** One store's visit on an audit route. Done = signed off. */
export type AuditVisit = {
  signIn?: AuditCheck;
  proofs: {uri: string; at: string; location: GeoPoint | null}[];
  signOff?: AuditCheck;
};

export type AuditReview = {status: 'approved' | 'flagged'; note?: string};

/** The audit route as the worker sees it: stores, their visits, and HR's batch reviews. */
export type AuditRun = {
  stores: AuditStore[];
  /** storeId → visit */
  visits: Record<string, AuditVisit>;
  /** HR reviews every this many finished stores */
  reviewEvery: number;
  proofRequired: boolean;
  proofHint?: string;
  /** batch index (0 = the first `reviewEvery` stores finished) → HR's decision */
  reviews: Record<number, AuditReview>;
};

/** One day of a (possibly multi-day) assignment. */
export type AssignmentDay = {
  /** YYYY-MM-DD, local */
  key: string;
  /** "Wed 2 Dec" */
  label: string;
};

/** Someone on the crew a field coordinator manages. */
export type TeamMember = {
  /** Narvent Id, what their Profile QR holds */
  nuId: string;
  name: string;
  /** shown on the scan result so the coordinator can match the face */
  photoUri?: string;
  phone?: string;
};

export type AttendanceMark = {
  /** ISO time the coordinator marked them present */
  at: string;
  method: 'qr';
};

/** day key → Narvent Id → mark. No mark = not marked (absent once the day is over). */
export type AttendanceLog = Record<string, Record<string, AttendanceMark>>;

/** A crew member's sign-in selfie, taken on Start work when they reach the site. */
export type Arrival = {
  /** ISO time of the selfie */
  at: string;
  photoUri?: string;
};

/** day key → Narvent Id → arrival */
export type ArrivalLog = Record<string, Record<string, Arrival>>;

export type TeamRoster = {
  /** e.g. "Supporting staff" */
  name: string;
  members: TeamMember[];
  attendance: AttendanceLog;
  /** sign-in selfies the crew took on site; shown first until the coordinator scans them */
  arrivals?: ArrivalLog;
};

/** The worker's live (booked, today) assignment, with everything needed on site. */
export type LiveAssignment = {
  id: string;
  title: string;
  trade: Trade;
  /** e.g. "2BHK repaint · Sobha City, Thrissur" */
  summary: string;
  /** whole rupees */
  pay: number;
  payUnit: PayUnit;
  /** e.g. "Today, Sun 29 Nov" */
  dateLabel: string;
  /** when it was booked, e.g. "Fri 27 Nov" (first stage of the progress strip) */
  bookedLabel: string;
  reportingTime: string;
  expectedFinish: string;
  duration: string;
  location: {
    line1: string;
    line2: string;
    coordinate: LatLng;
    /** e.g. "3.2 km away"; omit when unknown */
    distance?: string;
    /** how to get in: gate, desk, lift */
    entryNote?: string;
  };
  /** Narvent point of contact on site */
  poc: {
    name: string;
    role: string;
    /** E.164, used for Call / Message */
    phone: string;
    /** e.g. "On site" */
    status?: string;
    /** what they handle for the worker */
    note?: string;
  };
  /** geotagged selfie when the worker arrives; verified by the coordinator */
  signIn: Checkpoint;
  /** geotagged selfie when the work is done; verified by the coordinator */
  signOff: Checkpoint;
  /** job-specific steps between sign-in and sign-off; usually empty */
  steps: JobStep[];
  /** What to do on site, in order ("How to do this job"). No proof photos needed. */
  instructions?: string[];
  bring: string[];
  rules: string[];
  /**
   * Sign-in selfie is taken on Start work / Continue work, before this screen opens
   * (QR-attendance works: field coordinators and their crew).
   */
  signInAtStart?: boolean;
  /** "coordinator": the Ongoing tab shows the coordinator portal (QR attendance). Default "standard". */
  procedure?: JobProcedure;
  /** every day the job runs; more than one = multi-day (attendance per day) */
  days?: AssignmentDay[];
  /**
   * The work day signIn / signOff belong to (YYYY-MM-DD). Multi-day works sign in and off every
   * day; only the last day's verified sign-off completes the work. Set by withLocalSelfies.
   */
  currentDay?: string;
  /** audit works: the store route (replaces the single sign-in / sign-off) */
  audit?: AuditRun;
  /** coordinator only: the crew and their attendance so far */
  team?: TeamRoster;
  /**
   * Jobs with a field coordinator: this worker's own marks, day key → mark (set when the coordinator
   * scans them). Leave undefined when nobody takes attendance; the card is hidden then.
   */
  attendance?: Record<string, AttendanceMark>;
};
