import { Linking } from "react-native";
import type { Job } from "../types";

/** wa.me link to any number (any format; non-digits are dropped), with optional prefilled text. */
export function whatsappUrl(phone: string, text?: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}` + (text ? `?text=${encodeURIComponent(text)}` : "");
}

/** wa.me link to the job's HR with a prefilled message naming the job. */
export function hrChatUrl(job: Job): string | null {
  if (!job.hr) return null;
  const place = job.area + (job.city ? ", " + job.city : "");
  const text =
    `Hi ${job.hr.name}, I'm interested in "${job.title}" in ${place} ` +
    `that I saw on Narvent (job ID ${job.id}).`;
  return whatsappUrl(job.hr.whatsapp, text);
}

/** Opens WhatsApp (or wa.me in the browser when the app isn't installed). Rejects if nothing can open it. */
export async function openHRChat(job: Job): Promise<void> {
  const url = hrChatUrl(job);
  if (!url) throw new Error("This job has no HR WhatsApp number");
  await Linking.openURL(url);
}
