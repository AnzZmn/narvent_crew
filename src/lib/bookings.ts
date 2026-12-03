import { supabase } from "./supabase";
import type { BookingStatus } from "@/components/discover";

/**
 * jobId → status for the signed-in worker's bookings (RLS: own rows only).
 * Pass to <BookedWorksProvider fetchStatuses>, which polls it while a booking waits for HR.
 */
export async function fetchMyBookingStatuses(): Promise<
  Record<string, BookingStatus>
> {
  const { data, error } = await supabase
    .from("bookings")
    .select("job_id, status")
    .in("status", ["pending", "approved", "rejected"]);
  if (error) throw error;
  const out: Record<string, BookingStatus> = {};
  for (const row of data ?? []) out[row.job_id] = row.status as BookingStatus;
  return out;
}
