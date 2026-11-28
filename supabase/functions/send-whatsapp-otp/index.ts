// supabase/functions/send-whatsapp-otp/index.ts
import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";

Deno.serve(async (req) => {
  try {
    const payload = await req.text();
    const headers = Object.fromEntries(req.headers);

    // 1. Verify the request actually came from Supabase Auth
    const hookSecret = Deno.env.get("SEND_SMS_HOOK_SECRET")!;
    const base64Secret = hookSecret.replace("v1,whsec_", "");
    const wh = new Webhook(base64Secret);
    const { user, sms } = wh.verify(payload, headers) as {
      user: { phone: string };
      sms: { otp: string; phone?: string };
    };

    // Supabase passes phone as digits without '+' (e.g., "919876543210")
    const recipientPhone = (sms.phone || user.phone).replace("+", "");
    const otpCode = sms.otp;

    // 2. Send directly via Meta WhatsApp Cloud API (v21.0+)
    const phoneNumberId = Deno.env.get("META_WA_PHONE_NUMBER_ID")!;
    const accessToken = Deno.env.get("META_WA_SYSTEM_TOKEN")!;
    const templateName = Deno.env.get("META_WA_TEMPLATE_NAME") || "narvent_otp";

    const metaResponse = await fetch(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: recipientPhone,
          type: "template",
          template: {
            name: templateName,
            language: { code: "en" }, // Match the language code in WhatsApp Manager
            components: [
              {
                type: "body",
                parameters: [{ type: "text", text: otpCode }],
              },
              {
                type: "button",
                sub_type: "url",
                index: "0",
                parameters: [{ type: "text", text: otpCode }],
              },
            ],
          },
        }),
      },
    );

    if (!metaResponse.ok) {
      const errData = await metaResponse.text();
      console.error("Meta Cloud API Error:", errData);
      return new Response(
        JSON.stringify({
          error: { message: "Failed to send WhatsApp OTP", http_code: 500 },
        }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }

    // Return empty 200 JSON response so Supabase Auth knows delivery succeeded
    return new Response(JSON.stringify({}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("Hook Verification Error:", err.message);
    return new Response(
      JSON.stringify({ error: { message: err.message, http_code: 400 } }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }
});
