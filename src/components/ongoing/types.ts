import type {LatLng, Trade} from '../discover/types';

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

/** The worker's live (booked, today) assignment, with everything needed on site. */
export type LiveAssignment = {
  id: string;
  title: string;
  trade: Trade;
  /** e.g. "2BHK repaint · Sobha City, Thrissur" */
  summary: string;
  /** whole rupees */
  pay: number;
  payUnit: 'fixed' | 'per day' | 'per hour';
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
  bring: string[];
  rules: string[];
};
