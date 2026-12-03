import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState } from "react-native";
import type { Booking, BookingStatus, Job } from "../discover/types";
import type {
  AuditReview,
  AuditVisit,
  Checkpoint,
  LiveAssignment,
} from "./types";
import type { LocalAudits } from "./utils/audit";
import { clockTime, liveFromJob } from "./utils/fromJob";

/** A job the worker booked in Discover and hasn't started yet. */
export type BookedWork = {
  /** jobId */
  id: string;
  job: Job;
  booking: Booking;
  bookedAt: Date;
};

/** A started work whose sign-off selfie was verified. Newest first in `completed`. */
export type CompletedBookedWork = BookedWork & {
  completedAt: Date;
  signIn: Checkpoint;
  signOff: Checkpoint;
};

export type BookedWorksState = {
  /** booked, not started; oldest first. booking.status says where HR approval stands. */
  works: BookedWork[];
  /** the work the worker started on this device (shown as the live assignment) */
  started: LiveAssignment | null;
  /** the same work as booked (job + booking), e.g. for the Home "Next job" alert */
  startedWork: BookedWork | null;
  /** jobId → booking, for Discover's card / pin colours */
  bookingsByJob: Record<string, Booking>;
  addBooking: (job: Job, booking: Booking) => void;
  /** HR's decision arrived (polling, push, or the dev buttons) */
  setBookingStatus: (jobId: string, status: BookingStatus) => void;
  /** remove a declined booking from the list */
  dismissWork: (jobId: string) => void;
  /** moves an approved booked work into the Ongoing tab's live assignment */
  startWork: (id: string) => void;
  /**
   * Works finished on this device: the started work moves here once the sign-off selfie of its
   * last day is verified (recordSelfie with signOff "verified"). Newest first.
   */
  completed: CompletedBookedWork[];
  /**
   * Sign-in / sign-off selfies sent from this device (and, in dev builds, simulated verdicts), by
   * assignment id and work day. Shown until the assignment from the server carries its own.
   * Apply with `withLocalSelfies`.
   */
  selfies: LocalSelfies;
  /**
   * Audit works: store visits recorded on this device and (dev) HR batch reviews. The started
   * audit moves to Completed once every store is signed off. Apply with `withLocalAudit`.
   */
  audits: LocalAudits;
  recordAuditVisit: (assignmentId: string, storeId: string, visit: AuditVisit) => void;
  setAuditReview: (assignmentId: string, batch: number, review: AuditReview) => void;
  recordSelfie: (
    assignmentId: string,
    kind: SelfieKind,
    cp: Checkpoint,
    /** the work day (assignment.currentDay) */
    day: string,
  ) => void;
};

export type SelfieKind = "signIn" | "signOff";
/** assignment id → work day → checkpoints */
export type LocalSelfies = Record<
  string,
  Record<string, Partial<Record<SelfieKind, Checkpoint>>>
>;

/**
 * Which day of the work is on: today when the job runs today, the first day before it starts,
 * the last day after it ends (a late sign-off), else the next day it runs.
 */
export function workDayOf(a: LiveAssignment, todayKey: string): string {
  const keys = a.days?.map((d) => d.key) ?? [];
  if (!keys.length) return todayKey;
  if (todayKey <= keys[0]) return keys[0];
  if (todayKey >= keys[keys.length - 1]) return keys[keys.length - 1];
  return keys.find((k) => k >= todayKey) ?? keys[keys.length - 1];
}

/** true when `day` is the work's last day (single-day works: always) */
export const isLastDay = (a: LiveAssignment, day?: string) =>
  !a.days?.length || day === a.days[a.days.length - 1].key;

/**
 * The assignment for its current work day (from `todayKey`), with this device's selfies for that
 * day wherever the server still says todo / rejected.
 */
export function withLocalSelfies<T extends LiveAssignment | null>(
  a: T,
  selfies: LocalSelfies,
  todayKey: string,
): T {
  if (!a) return a;
  const day = workDayOf(a, todayKey);
  const local = selfies[a.id]?.[day];
  if (!local) return { ...a, currentDay: day };
  const pick = (server: Checkpoint, mine?: Checkpoint) =>
    mine && (server.status === "todo" || server.status === "rejected")
      ? mine
      : server;
  return {
    ...a,
    currentDay: day,
    signIn: pick(a.signIn, local.signIn),
    signOff: pick(a.signOff, local.signOff),
  };
}

const Ctx = createContext<BookedWorksState | null>(null);

/** How often to ask the server for HR's decision while a booking is pending. */
const POLL_MS = 30_000;

/**
 * Booked works shared by Discover (adds them) and the Ongoing tab (lists them and starts one).
 * Render it in (tabs)/_layout.tsx around <Tabs>.
 *
 * A new booking is "pending" until HR approves it; approval also sends the worker a WhatsApp
 * message (booking-status-notify edge function). Pass `fetchStatuses` to poll the server for
 * decisions while anything is pending (every 30 s and when the app comes back to the front).
 *
 * Held in memory for now, so an app restart clears it. Load `works` from the `bookings`
 * table (and the started work from the assignments API) once those exist.
 */
export function BookedWorksProvider({
  children,
  fetchStatuses,
}: {
  children: React.ReactNode;
  /** jobId → status for the signed-in worker's bookings. Keep it stable (module-level). */
  fetchStatuses?: () => Promise<Record<string, BookingStatus>>;
}) {
  const [works, setWorks] = useState<BookedWork[]>([]);
  const [startedWork, setStartedWork] = useState<BookedWork | null>(null);
  const started = useMemo(
    () =>
      startedWork
        ? liveFromJob(
            startedWork.job,
            startedWork.booking,
            startedWork.bookedAt,
          )
        : null,
    [startedWork],
  );

  const addBooking = useCallback((job: Job, booking: Booking) => {
    setWorks((prev) =>
      prev.some((w) => w.id === job.id)
        ? prev.map((w) => (w.id === job.id ? { ...w, job, booking } : w))
        : [...prev, { id: job.id, job, booking, bookedAt: new Date() }],
    );
  }, []);

  const setBookingStatus = useCallback(
    (jobId: string, status: BookingStatus) => {
      setWorks((prev) =>
        prev.map((w) =>
          w.id === jobId && w.booking.status !== status
            ? { ...w, booking: { ...w.booking, status } }
            : w,
        ),
      );
    },
    [],
  );

  const [selfies, setSelfies] = useState<LocalSelfies>({});
  const [completed, setCompleted] = useState<CompletedBookedWork[]>([]);
  const recordSelfie = useCallback(
    (id: string, kind: SelfieKind, cp: Checkpoint, day: string) => {
      // The last day's sign-off is verified on the started work: it's done, so move it to
      // Completed. Earlier days just close that day.
      if (
        kind === "signOff" &&
        cp.status === "verified" &&
        startedWork &&
        started?.id === id &&
        isLastDay(started, day)
      ) {
        const done: CompletedBookedWork = {
          ...startedWork,
          completedAt: new Date(),
          signIn: selfies[id]?.[day]?.signIn ?? started.signIn,
          signOff: cp,
        };
        setCompleted((prev) => [done, ...prev]);
        setStartedWork(null);
        setSelfies(({ [id]: _done, ...rest }) => rest);
        return;
      }
      setSelfies((prev) => ({
        ...prev,
        [id]: { ...prev[id], [day]: { ...prev[id]?.[day], [kind]: cp } },
      }));
    },
    [started, startedWork, selfies],
  );

  const [audits, setAudits] = useState<LocalAudits>({});
  const recordAuditVisit = useCallback(
    (id: string, storeId: string, visit: AuditVisit) => {
      const run = started?.id === id ? started.audit : undefined;
      if (run && startedWork && visit.signOff) {
        const visits = { ...run.visits, ...audits[id]?.visits, [storeId]: visit };
        if (run.stores.every((s) => visits[s.id]?.signOff)) {
          // last store signed off: the route is done
          const first = Object.values(visits)
            .map((x) => x.signIn?.at)
            .filter((t): t is string => !!t)
            .sort()[0];
          setCompleted((prev) => [
            {
              ...startedWork,
              completedAt: new Date(),
              signIn: {
                status: "verified",
                at: first ? clockTime(new Date(first)) : undefined,
              },
              signOff: {
                status: "verified",
                at: clockTime(new Date(visit.signOff!.at)),
              },
            },
            ...prev,
          ]);
          setStartedWork(null);
          setAudits(({ [id]: _done, ...rest }) => rest);
          return;
        }
      }
      setAudits((prev) => ({
        ...prev,
        [id]: {
          visits: { ...prev[id]?.visits, [storeId]: visit },
          reviews: prev[id]?.reviews ?? {},
        },
      }));
    },
    [started, startedWork, audits],
  );
  const setAuditReview = useCallback(
    (id: string, batch: number, review: AuditReview) => {
      setAudits((prev) => ({
        ...prev,
        [id]: {
          visits: prev[id]?.visits ?? {},
          reviews: { ...prev[id]?.reviews, [batch]: review },
        },
      }));
    },
    [],
  );

  const dismissWork = useCallback((jobId: string) => {
    setWorks((prev) => prev.filter((w) => w.id !== jobId));
  }, []);

  const startWork = useCallback(
    (id: string) => {
      const w = works.find((x) => x.id === id);
      if (!w || w.booking.status !== "approved") return;
      setStartedWork(w);
      setWorks((prev) => prev.filter((x) => x.id !== id));
    },
    [works],
  );

  // Poll for HR's decision while any booking is pending.
  const anyPending = works.some((w) => w.booking.status === "pending");
  const fetchRef = useRef(fetchStatuses);
  useEffect(() => {
    fetchRef.current = fetchStatuses;
  }, [fetchStatuses]);
  useEffect(() => {
    if (!anyPending || !fetchRef.current) return;
    let alive = true;
    const check = async () => {
      try {
        const statuses = await fetchRef.current?.();
        if (!alive || !statuses) return;
        Object.entries(statuses).forEach(([jobId, st]) =>
          setBookingStatus(jobId, st),
        );
      } catch {
        // offline or signed out: try again on the next tick
      }
    };
    check();
    const t = setInterval(check, POLL_MS);
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") check();
    });
    return () => {
      alive = false;
      clearInterval(t);
      sub.remove();
    };
  }, [anyPending, setBookingStatus]);

  const bookingsByJob = useMemo(() => {
    const m: Record<string, Booking> = {};
    works.forEach((w) => (m[w.id] = w.booking));
    if (startedWork) m[startedWork.id] = startedWork.booking;
    return m;
  }, [works, startedWork]);

  const value = useMemo(
    () => ({
      works,
      started,
      startedWork,
      bookingsByJob,
      addBooking,
      setBookingStatus,
      dismissWork,
      startWork,
      selfies,
      recordSelfie,
      completed,
      audits,
      recordAuditVisit,
      setAuditReview,
    }),
    [
      works,
      started,
      startedWork,
      bookingsByJob,
      addBooking,
      setBookingStatus,
      dismissWork,
      startWork,
      selfies,
      recordSelfie,
      completed,
      audits,
      recordAuditVisit,
      setAuditReview,
    ],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBookedWorks(): BookedWorksState {
  const v = useContext(Ctx);
  if (!v)
    throw new Error("useBookedWorks must be used inside <BookedWorksProvider>");
  return v;
}
