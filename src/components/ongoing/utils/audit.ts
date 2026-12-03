import type { AuditStore } from "../../discover/types";
import type { AuditReview, AuditRun, AuditVisit, LiveAssignment } from "../types";

export type BatchStatus =
  | "upcoming" // no store of this batch finished yet
  | "collecting" // some finished, not all
  | "pending" // all finished, waiting for HR
  | "approved"
  | "flagged";

export type AuditBatch = {
  index: number;
  /** 1-based store counts, e.g. 1 and 50 */
  from: number;
  to: number;
  size: number;
  /** finished stores counted in this batch */
  done: number;
  status: BatchStatus;
  note?: string;
};

/**
 * Where an audit route stands. Stores count towards review batches in the order they were
 * signed off: the first `reviewEvery` finished stores are batch 1, and so on.
 */
export function auditSummary(run: AuditRun) {
  const v = run.visits;
  const done = run.stores
    .filter((s) => v[s.id]?.signOff)
    .sort((a, b) => v[a.id]!.signOff!.at.localeCompare(v[b.id]!.signOff!.at));
  const current: AuditStore | null =
    run.stores.find((s) => v[s.id]?.signIn && !v[s.id]?.signOff) ?? null;
  const next: AuditStore | null = current
    ? null
    : (run.stores.find((s) => !v[s.id]?.signIn) ?? null);
  const total = run.stores.length;
  const n = Math.max(1, run.reviewEvery);
  const batches: AuditBatch[] = Array.from(
    { length: Math.ceil(total / n) },
    (_, i) => {
      const from = i * n;
      const to = Math.min(total, from + n);
      const size = to - from;
      const doneIn = Math.max(0, Math.min(done.length - from, size));
      const review = run.reviews[i];
      return {
        index: i,
        from: from + 1,
        to,
        size,
        done: doneIn,
        status:
          doneIn === 0
            ? "upcoming"
            : doneIn < size
              ? "collecting"
              : (review?.status ?? "pending"),
        note: review?.note,
      };
    },
  );
  const collecting = batches.find(
    (b) => b.status === "collecting" || b.status === "upcoming",
  );
  return {
    done,
    current,
    next,
    total,
    batches,
    /** stores left until the next batch goes to HR; null when every batch is full */
    nextReviewIn: collecting ? collecting.size - collecting.done : null,
  };
}

/** assignment id → this device's visits and (dev) reviews, over the server's */
export type LocalAudits = Record<
  string,
  { visits: Record<string, AuditVisit>; reviews: Record<number, AuditReview> }
>;

export function withLocalAudit<T extends LiveAssignment | null>(
  a: T,
  local: LocalAudits,
): T {
  if (!a?.audit) return a;
  const mine = local[a.id];
  if (!mine) return a;
  return {
    ...a,
    audit: {
      ...a.audit,
      visits: { ...a.audit.visits, ...mine.visits },
      reviews: { ...a.audit.reviews, ...mine.reviews },
    },
  };
}
