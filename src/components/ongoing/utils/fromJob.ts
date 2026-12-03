import type { Booking, Job } from "../../discover/types";
import type { Checkpoint, LiveAssignment } from "../types";
import { fromDayKey, toDayKey } from "../../discover/utils/slots";
import { sampleOwnAttendance, sampleTeam } from "../sampleTeam";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** "Wed 2 Dec" (no Intl dependency) */
export function shortDate(d: Date): string {
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** "7:05 AM" (no Intl dependency) */
export function clockTime(d: Date): string {
  const h = d.getHours();
  const m = d.getMinutes();
  return `${h % 12 || 12}:${m < 10 ? "0" + m : m} ${h < 12 ? "AM" : "PM"}`;
}

/** First clock time in a string: "1:45 PM at the flat" → "1:45 PM" */
const clock = (s?: string) => s?.match(/\d{1,2}(:\d{2})?\s?[AP]M/i)?.[0];

/** "2:00 PM – 6:00 PM" → ["2:00 PM", "6:00 PM"] */
function hoursRange(hours?: string): [string?, string?] {
  const parts = hours?.split(/\s*[–-]\s*/) ?? [];
  return [clock(parts[0]), clock(parts[1])];
}

/**
 * A booked Discover job as the Ongoing tab's live assignment, used once the worker
 * taps Start work. Replace with the API's assignment when the backend has one.
 */
export function liveFromJob(
  job: Job,
  booking: Booking,
  bookedAt: Date,
  /** the sign-in selfie taken on Start work, for works that need it first */
  signIn?: Checkpoint,
): LiveAssignment {
  const [start, end] = hoursRange(job.timing?.hours);
  const place = job.area + (job.city ? ", " + job.city : "");
  const hr = job.hr;
  const qr = !!job.qrAttendance && job.procedure !== "coordinator";
  // QR-attendance crews deal with their field coordinator on site, not HR
  const fc = qr ? job.fieldCoordinator : undefined;
  return {
    id: booking.id ?? `booked-${job.id}`,
    title: job.title,
    trade: job.trade,
    summary: `${job.duration} · ${place}`,
    pay: job.pay,
    payUnit: job.payUnit,
    dateLabel: booking.label || job.when,
    bookedLabel: shortDate(bookedAt),
    reportingTime: clock(job.timing?.reportBy) ?? start ?? job.when,
    expectedFinish: end ?? "—",
    duration: job.duration,
    location: {
      line1: job.area,
      line2: job.city ?? "",
      coordinate: job.coordinate,
      entryNote: job.timing?.reportBy
        ? `Report by ${job.timing.reportBy}. HR shares the exact address on WhatsApp.`
        : "HR shares the exact address on WhatsApp.",
    },
    poc: fc
      ? {
          name: fc.name,
          role: "Field coordinator",
          phone: fc.phone,
          status: "On site",
          note: "Show them your QR when you arrive so they can mark you present. Call if you can't find the team or you're running late.",
        }
      : {
          name: hr?.name.replace(/\s*\(.*\)$/, "") ?? "Narvent HR",
          role: "Narvent HR",
          phone: hr ? "+" + hr.whatsapp.replace(/\D/g, "") : "",
          note: "Call when you reach the site and again when the work is done. HR verifies your sign-in and sign-off selfies.",
        },
    signInAtStart: job.procedure === "coordinator" || !!job.qrAttendance,
    // TODO: visits and HR's batch reviews so far come from the API
    audit:
      job.procedure === "audit" && job.audit
        ? { ...job.audit, visits: {}, reviews: {} }
        : undefined,
    signIn: signIn ?? { status: "todo" },
    signOff: { status: "todo" },
    steps: [],
    instructions: job.todo ?? [],
    bring: [...(job.documents ?? []), ...(job.dressCode ?? [])],
    rules: [...(job.dos ?? []), ...(job.donts ?? [])],
    procedure: job.procedure ?? "standard",
    days: job.days?.map((key) => ({ key, label: shortDate(fromDayKey(key)) })),
    // TODO: the roster and attendance so far come from the API
    team:
      job.procedure === "coordinator" && job.team
        ? sampleTeam(
            job.team.name,
            job.days ?? [toDayKey(new Date())],
            toDayKey(new Date()),
          )
        : undefined,
    // TODO: the worker's own marks come from the API (and update when the coordinator scans them)
    attendance:
      job.procedure === "coordinator" || !job.qrAttendance
        ? undefined
        : sampleOwnAttendance(
            job.days ?? [toDayKey(new Date())],
            toDayKey(new Date()),
          ),
  };
}
