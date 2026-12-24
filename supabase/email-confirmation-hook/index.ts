/**
 * confirm-signup — Supabase-side email-confirmation hook (dev / no-SMTP projects).
 *
 * Deploy ONLY to projects that do not have SMTP configured (development).
 * Point GoTrue's send-confirmation mailer hook at this function (see
 * README.md in this folder). In production projects, leave the mailer hook
 * unset and configure real SMTP: users then confirm through the standard
 * email link and this function is not involved.
 *
 * Security model:
 *  - GoTrue calls the hook and signs the request with the project's GoTrue
 *    secret. We verify the HMAC signature (x-supabase-signature header) and
 *    reject anything that is not signed by GoTrue (or older than 5 minutes).
 *  - The application has no part in enabling or triggering this flow. The
 *    decision to auto-confirm lives entirely in Supabase project settings
 *    (mailer hook URL + this function's env), which a production project
 *    simply does not set. That is what makes the bypass dev-only: it cannot
 *    be switched on from the app, so it cannot leak into production through
 *    the app.
 */
import { createClient } from "npm:@supabase/supabase-js@2";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const encoder = new TextEncoder();
const REPLAY_WINDOW_S = 300; // reject signatures older than 5 minutes

async function verifySignature(request: Request, body: string, secret: string): Promise<boolean> {
  const signature = request.headers.get("x-supabase-signature");
  if (!signature) return false;

  const [tPart, vPart] = signature.split(",");
  const timestamp = tPart?.replace("t=", "");
  const providedSig = vPart?.replace("v1=", "");
  if (!timestamp || !providedSig) return false;

  const age = Date.now() / 1000 - Number(timestamp);
  if (Number.isNaN(age) || age < 0 || age > REPLAY_WINDOW_S) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(`${timestamp}.${body}`));
  const expectedSig = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  const providedBuf = Uint8Array.from(providedSig.match(/.{1,2}/g)!.map((hex) => parseInt(hex, 16)));
  const expectedBuf = new Uint8Array(sig);
  if (providedBuf.length !== expectedBuf.length) return false;
  let diff = 0;
  for (let i = 0; i < providedBuf.length; i++) diff |= providedBuf[i] ^ expectedBuf[i];
  return diff === 0;
}

export default serve(async (request: Request) => {
  const secret = Deno.env.get("GOTRUE_SECRET");
  if (!secret) {
    // Misconfigured function: fail closed, confirm nothing.
    console.error("confirm-signup: GOTRUE_SECRET not set");
    return new Response("Misconfigured", { status: 500 });
  }

  const body = await request.text();

  if (!(await verifySignature(request, body, secret))) {
    return new Response("Invalid signature", { status: 401 });
  }

  let payload: { type?: string; new_user?: { id?: string } };
  try {
    payload = JSON.parse(body);
  } catch {
    return new Response("Invalid payload", { status: 400 });
  }

  // GoTrue mailer hooks report the event type; only act on confirmation
  // events. 404 tells GoTrue to skip this hook for other event types.
  if (payload?.type !== "user_confirmation" && payload?.type !== "send_confirmation") {
    return new Response("Not handled", { status: 404 });
  }
  if (!payload?.new_user?.id) {
    return new Response("Invalid payload: missing new_user.id", { status: 400 });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );

  const { error } = await supabase.auth.admin.confirmUser(payload.new_user.id);
  if (error) {
    console.error("confirm-signup: failed to confirm user", error);
    return new Response(`Failed to confirm user: ${error.message}`, { status: 500 });
  }

  return new Response("User confirmed", { status: 200 });
});
