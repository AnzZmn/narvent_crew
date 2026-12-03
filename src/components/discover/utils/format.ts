import type { Job } from "../types";

/** ₹ with Indian digit grouping (2,400 · 1,25,000). No Intl dependency. */
export function formatINR(n: number): string {
  const s = Math.round(n).toString();
  if (s.length <= 3) return "₹" + s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return "₹" + rest + "," + last3;
}

/** "Anitha Menon" → "AM", "St. Mary’s Parish" → "SM" */
export function initials(name: string): string {
  return name
    .replace(/[^A-Za-z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** The slot a booking reserves: "Today, 2:00 PM – 6:00 PM", else the card's schedule line. */
export function slotLabel(job: Job): string {
  return job.timing ? `${job.timing.date}, ${job.timing.hours}` : job.when;
}

/** Short start of the slot for tight spaces: "Today, 2 PM" (else the card's schedule line). */
export function slotStart(job: Job): string {
  const start = job.timing?.hours.match(/\d{1,2}(:\d{2})?\s?[AP]M/i)?.[0];
  if (!job.timing || !start) return job.when;
  return `${job.timing.date}, ${start.replace(":00", "").toUpperCase()}`;
}

/** Filled / vacant counts, clamped to 0…total (total at least 1). */
export function slotCounts(job: Job): {
  total: number;
  filled: number;
  vacant: number;
} {
  const total = Math.max(1, Math.round(job.slots.total));
  const filled = Math.min(total, Math.max(0, Math.round(job.slots.filled)));
  return { total, filled, vacant: total - filled };
}

/** Card chip: "18 of 50 slots open" / "All slots filled". */
export function slotsNoteOf(job: Job): string {
  const c = slotCounts(job);
  return c.vacant === 0
    ? "All slots filled"
    : `${c.vacant} of ${c.total} ${c.total === 1 ? "slot" : "slots"} open`;
}
