// supabase/functions/booking-status-notify/index.ts
//
// Sends the worker a WhatsApp message when HR decides on their booking.
// Called by a Supabase Database Webhook on UPDATE of public.bookings, with the custom
// header `x-webhook-secret: <BOOKING_WEBHOOK_SECRET>`.
//
//   status → approved: template META_WA_BOOKING_APPROVED_TEMPLATE (default "narvent_booking_confirmed")
//   status → rejected: template META_WA_BOOKING_REJECTED_TEMPLATE (skipped when not set)
//
// Both are WhatsApp *utility* templates with two body variables: {{1}} job title, {{2}} slot,
// e.g. "Your booking for {{1}} ({{2}}) is confirmed. Open Narvent to start work when you reach the site."
// Each decision is sent once: bookings.notified_status records what was sent.
import { createClient } from "npm:@supabase/supabase-js@2";

type BookingRow = {
  id: string;
  user_id: string;
  job_id: string;
  job_title: string | null;
  slot_label: string | null;
  status: string;
  notified_status: string | null;
};

type WebhookPayload = {
  type: "INSERT" | "UPDATE" | "DELETE";
  table: string;
  record: BookingRow | null;
  old_record: BookingRow | null;
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function sendTemplate(
  to: string,
  template: string,
  params: string[],
): Promise<boolean> {
  const res = await fetch(
    `https://graph.facebook.com/v21.0/${Deno.env.get("META_WA_PHONE_NUMBER_ID")}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${Deno.env.get("META_WA_SYSTEM_TOKEN")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "template",
        template: {
          name: template,
          language: { code: "en" },
          components: [
            {
              type: "body",
              parameters: params.map((text) => ({ type: "text", text })),
            },
          ],
        },
      }),
    },
  );
  if (!res.ok) console.error("Meta Cloud API error:", await res.text());
  return res.ok;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  const secret = Deno.env.get("BOOKING_WEBHOOK_SECRET") ?? "";
  const given = req.headers.get("x-webhook-secret") ?? "";
  if (!secret || !safeEqual(given, secret))
    return json(401, { error: "unauthorized" });

  const payload = (await req.json().catch(() => null)) as WebhookPayload | null;
  const row = payload?.record;
  if (payload?.table !== "bookings" || payload.type !== "UPDATE" || !row)
    return json(200, { skipped: "not a booking update" });

  // Only a change to approved / rejected that hasn't been announced yet.
  const statusChanged = payload.old_record?.status !== row.status;
  if (!statusChanged || row.notified_status === row.status)
    return json(200, { skipped: "nothing new" });

  const template =
    row.status === "approved"
      ? Deno.env.get("META_WA_BOOKING_APPROVED_TEMPLATE") ||
        "narvent_booking_confirmed"
      : row.status === "rejected"
        ? Deno.env.get("META_WA_BOOKING_REJECTED_TEMPLATE")
        : undefined;
  if (!template) return json(200, { skipped: `no message for ${row.status}` });

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  try {
    const { data, error } = await admin.auth.admin.getUserById(row.user_id);
    if (error) throw error;
    const phone = (data.user?.phone ?? "").replace(/\D/g, "");
    if (!phone) return json(200, { skipped: "worker has no phone" });

    const ok = await sendTemplate(phone, template, [
      row.job_title || "your Narvent job",
      row.slot_label || "see the Narvent app",
    ]);
    // 502 lets the webhook retry; nothing is marked as sent.
    if (!ok) return json(502, { error: "send_failed" });

    // Only mark it if the status is still the one we announced.
    await admin
      .from("bookings")
      .update({ notified_status: row.status })
      .eq("id", row.id)
      .eq("status", row.status);

    return json(200, { sent: row.status });
  } catch (err) {
    console.error("booking-status-notify error:", err);
    return json(500, { error: "server_error" });
  }
});
