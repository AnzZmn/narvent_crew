import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import type { Booking, Job } from "@/components/discover";
import { slotLabel } from "@/components/discover";

export type BookingOtpSent = { maskedPhone?: string; resendIn?: number };

/** Edge function error codes → what the worker sees. */
const MESSAGES: Record<string, string> = {
  unauthorized: "Please sign in again to book a slot.",
  no_phone: "Add your phone number to your profile first.",
  already_booked: "You’ve already booked this slot.",
  resend_too_soon: "Please wait a few seconds before asking for a new code.",
  too_many_requests: "Too many codes requested. Try again in an hour.",
  send_failed: "Couldn’t send the code on WhatsApp. Try again.",
  no_code: "Ask for a code first.",
  expired: "This code has expired. Tap Resend code.",
  too_many_attempts: "Too many wrong tries. Ask for a new code.",
  invalid_code: "That code isn’t right.",
};

async function call<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke("booking-otp", {
    body,
  });
  if (!error) return data as T;
  let info: { error?: string; attemptsLeft?: number } = {};
  if (error instanceof FunctionsHttpError) {
    info = await error.context.json().catch(() => ({}));
  }
  let message =
    (info.error && MESSAGES[info.error]) ||
    "Something went wrong. Check your connection and try again.";
  if (info.error === "invalid_code" && info.attemptsLeft != null) {
    message += ` ${info.attemptsLeft} ${info.attemptsLeft === 1 ? "try" : "tries"} left.`;
  }
  throw new Error(message);
}

/** Sends a 6-digit code to the signed-in worker's WhatsApp. */
export function sendBookingOtp(job: Job): Promise<BookingOtpSent> {
  return call({
    action: "send",
    jobId: job.id,
    slotLabel: slotLabel(job),
    jobTitle: job.title,
  });
}

/** Checks the code and books the slot (status "pending" until HR approves). Rejects with a readable message. */
export async function verifyBookingOtp(
  job: Job,
  code: string,
): Promise<Booking> {
  const { booking } = await call<{
    booking: {
      id: string;
      jobId: string;
      label: string;
      status: Booking["status"];
    };
  }>({ action: "verify", jobId: job.id, code });
  return {
    id: booking.id,
    jobId: booking.jobId,
    label: booking.label || slotLabel(job),
    status: booking.status ?? "pending",
  };
}
