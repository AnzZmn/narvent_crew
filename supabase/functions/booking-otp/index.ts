// supabase/functions/booking-otp/index.ts
//
// Confirms a slot booking with a WhatsApp OTP sent to the signed-in worker's phone.
//   POST { action: "send",   jobId, slotLabel?, jobTitle? } → { maskedPhone, expiresIn, resendIn }
//   POST { action: "verify", jobId, code }                  → { booking: { id, jobId, label, status } }
// A verified booking is "pending" until HR approves it (booking-status-notify then sends
// the WhatsApp confirmation).
// Errors: { error: <code>, ...details } with a 4xx/5xx status. Codes are listed in
// src/lib/bookingOtp.ts, which turns them into messages for the app.
import { createClient } from "npm:@supabase/supabase-js@2";

const OTP_TTL_S = 5 * 60;
const RESEND_AFTER_S = 30;
const MAX_ATTEMPTS = 5;
const MAX_SENDS_PER_HOUR = 6;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return [...new Uint8Array(buf)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function newCode(): string {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000;
  return n.toString().padStart(6, "0");
}

/** "919876543210" → "+91 ••••• 43210" */
function maskPhone(digits: string): string {
  const cc = digits.length > 10 ? digits.slice(0, digits.length - 10) : "";
  return `${cc ? "+" + cc + " " : ""}••••• ${digits.slice(-5)}`;
}

async function sendWhatsApp(to: string, code: string): Promise<boolean> {
  const phoneNumberId = Deno.env.get("META_WA_PHONE_NUMBER_ID")!;
  const token = Deno.env.get("META_WA_SYSTEM_TOKEN")!;
  // An authentication template with a copy-code button, like the login one.
  const template =
    Deno.env.get("META_WA_BOOKING_TEMPLATE_NAME") ||
    Deno.env.get("META_WA_TEMPLATE_NAME") ||
    "narvent_otp";
  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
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
            { type: "body", parameters: [{ type: "text", text: code }] },
            {
              type: "button",
              sub_type: "url",
              index: "0",
              parameters: [{ type: "text", text: code }],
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
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer /, "");
  const { data: auth } = jwt
    ? await admin.auth.getUser(jwt)
    : { data: { user: null } };
  const user = auth.user;
  if (!user) return json(401, { error: "unauthorized" });

  const body = await req.json().catch(() => null);
  const action = body?.action;
  const jobId = typeof body?.jobId === "string" ? body.jobId.trim() : "";
  if (!jobId || jobId.length > 64) return json(400, { error: "bad_request" });

  try {
    if (action === "send") {
      const phone = (user.phone ?? "").replace(/\D/g, "");
      if (!phone) return json(400, { error: "no_phone" });

      const { data: booked } = await admin
        .from("bookings")
        .select("id")
        .eq("user_id", user.id)
        .eq("job_id", jobId)
        .in("status", ["pending", "approved"])
        .maybeSingle();
      if (booked) return json(409, { error: "already_booked" });

      const hourAgo = new Date(Date.now() - 3600_000).toISOString();
      const { data: recent } = await admin
        .from("booking_otps")
        .select("job_id, created_at")
        .eq("user_id", user.id)
        .gte("created_at", hourAgo)
        .order("created_at", { ascending: false });
      if ((recent?.length ?? 0) >= MAX_SENDS_PER_HOUR)
        return json(429, { error: "too_many_requests" });
      const last = recent?.find((r) => r.job_id === jobId);
      if (last) {
        const wait = Math.ceil(
          RESEND_AFTER_S - (Date.now() - Date.parse(last.created_at)) / 1000,
        );
        if (wait > 0)
          return json(429, { error: "resend_too_soon", resendIn: wait });
      }

      // A new code replaces any earlier one for this job.
      await admin
        .from("booking_otps")
        .update({ consumed_at: new Date().toISOString() })
        .eq("user_id", user.id)
        .eq("job_id", jobId)
        .is("consumed_at", null);

      const id = crypto.randomUUID();
      const code = newCode();
      const slotLabel =
        typeof body?.slotLabel === "string"
          ? body.slotLabel.slice(0, 120)
          : null;
      const jobTitle =
        typeof body?.jobTitle === "string" ? body.jobTitle.slice(0, 120) : null;
      const { error: insertError } = await admin.from("booking_otps").insert({
        id,
        user_id: user.id,
        job_id: jobId,
        slot_label: slotLabel,
        job_title: jobTitle,
        code_hash: await sha256(`${id}:${code}`),
        expires_at: new Date(Date.now() + OTP_TTL_S * 1000).toISOString(),
      });
      if (insertError) throw insertError;

      if (!(await sendWhatsApp(phone, code))) {
        await admin.from("booking_otps").delete().eq("id", id);
        return json(502, { error: "send_failed" });
      }
      return json(200, {
        maskedPhone: maskPhone(phone),
        expiresIn: OTP_TTL_S,
        resendIn: RESEND_AFTER_S,
      });
    }

    if (action === "verify") {
      const code = typeof body?.code === "string" ? body.code : "";
      if (!/^\d{6}$/.test(code)) return json(400, { error: "invalid_code" });

      const { data: otp } = await admin
        .from("booking_otps")
        .select("id, slot_label, job_title, code_hash, attempts, expires_at")
        .eq("user_id", user.id)
        .eq("job_id", jobId)
        .is("consumed_at", null)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!otp) return json(400, { error: "no_code" });
      if (Date.parse(otp.expires_at) < Date.now())
        return json(400, { error: "expired" });
      if (otp.attempts >= MAX_ATTEMPTS)
        return json(429, { error: "too_many_attempts" });

      await admin
        .from("booking_otps")
        .update({ attempts: otp.attempts + 1 })
        .eq("id", otp.id);

      if (!safeEqual(await sha256(`${otp.id}:${code}`), otp.code_hash)) {
        const attemptsLeft = MAX_ATTEMPTS - otp.attempts - 1;
        return attemptsLeft > 0
          ? json(400, { error: "invalid_code", attemptsLeft })
          : json(429, { error: "too_many_attempts" });
      }

      await admin
        .from("booking_otps")
        .update({ consumed_at: new Date().toISOString() })
        .eq("id", otp.id);

      const { data: booking, error: bookError } = await admin
        .from("bookings")
        .upsert(
          {
            user_id: user.id,
            job_id: jobId,
            slot_label: otp.slot_label,
            job_title: otp.job_title,
            // HR approves it next; a re-booking after a rejection starts over
            status: "pending",
            decided_at: null,
            decision_note: null,
            notified_status: null,
          },
          { onConflict: "user_id,job_id" },
        )
        .select("id, job_id, slot_label, status")
        .single();
      if (bookError) throw bookError;

      return json(200, {
        booking: {
          id: booking.id,
          jobId: booking.job_id,
          label: booking.slot_label ?? "",
          status: booking.status,
        },
      });
    }

    return json(400, { error: "bad_request" });
  } catch (err) {
    console.error("booking-otp error:", err);
    return json(500, { error: "server_error" });
  }
});
