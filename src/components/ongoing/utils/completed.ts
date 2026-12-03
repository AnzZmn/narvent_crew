import type { Job } from "../../discover/types";
import { formatINR } from "../../discover/utils/format";
import type { CompletedWork } from "../../worker-home/types";
import type { CompletedBookedWork } from "../BookedWorksContext";
import { shortDate } from "./fromJob";

/**
 * What the worker earned for the job, from its pay: per day × days worked, fixed as is.
 * Per-hour jobs show the rate until the backend sends the logged hours.
 */
export function earnedFor(job: Job): { amount: string; note: string } {
  const days = job.days?.length ?? 1;
  if (job.payUnit === "per day")
    return {
      amount: formatINR(job.pay * days),
      note: days > 1 ? `${days} days × ${formatINR(job.pay)}` : "1 day",
    };
  if (job.payUnit === "per store") {
    const stores = job.audit?.stores.length ?? 1;
    return {
      amount: formatINR(job.pay * stores),
      note: `${stores} stores × ${formatINR(job.pay)}`,
    };
  }
  if (job.payUnit === "per hour")
    return { amount: `${formatINR(job.pay)}/hr`, note: "per hour" };
  return { amount: formatINR(job.pay), note: "fixed" };
}

/** A work finished in the app, in the Completed works list's shape. */
export function toCompletedWork(c: CompletedBookedWork): CompletedWork {
  const job = c.job;
  return {
    id: `${c.id}-${c.completedAt.getTime()}`,
    title: job.title,
    amount: earnedFor(job).amount,
    date: shortDate(c.completedAt),
    location: job.area + (job.city ? ", " + job.city : ""),
    hours: job.duration,
    // known once the payout is processed
    incentive: "—",
    travel: "—",
  };
}
