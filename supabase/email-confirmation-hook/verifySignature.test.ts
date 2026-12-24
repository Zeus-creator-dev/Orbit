/**
 * Tests the security model of the dev-only email-confirmation bypass.
 *
 * The hook itself is a Deno module (imports from `npm:`/`deno.land`, uses
 * `Deno.env`) and cannot be imported into Node/Vitest. Instead, this test
 * replicates the EXACT `verifySignature` algorithm from index.ts and asserts
 * its security properties. If the algorithm in index.ts is ever changed, keep
 * it in sync with these expectations.
 *
 * What this proves (and nothing more): the cryptographic gate rejects
 * unsigned / tampered / replayed / wrong-secret requests and accepts a
 * correctly GoTrue-signed one. It does NOT exercise the deployed Deno
 * function, Supabase's GoTrue caller, or the confirmUser RPC.
 */
import { describe, it, expect } from "vitest";

const REPLAY_WINDOW_S = 300; // must match index.ts

// --- exact copy of verifySignature's core, adapted to a Request-free API ---
// In index.ts the signature is read from `request.headers`; here we take it
// as a direct argument so the same crypto path is exercised.
async function verifySignature(
  signature: string | null,
  body: string,
  secret: string,
  nowMs: number
): Promise<boolean> {
  if (!signature) return false;

  const [tPart, vPart] = signature.split(",");
  const timestamp = tPart?.replace("t=", "");
  const providedSig = vPart?.replace("v1=", "");
  if (!timestamp || !providedSig) return false;

  const age = nowMs / 1000 - Number(timestamp);
  if (Number.isNaN(age) || age < 0 || age > REPLAY_WINDOW_S) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`${timestamp}.${body}`),
  );
  const expectedSig = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  const providedBuf = Uint8Array.from(
    providedSig.match(/.{1,2}/g)!.map((hex) => parseInt(hex, 16)),
  );
  const expectedBuf = new Uint8Array(sig);
  if (providedBuf.length !== expectedBuf.length) return false;
  let diff = 0;
  for (let i = 0; i < providedBuf.length; i++) {
    diff |= providedBuf[i] ^ expectedBuf[i];
  }
  return diff === 0;
}

async function sign(body: string, secret: string, timestamp: number) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${timestamp}.${body}`),
  );
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `t=${timestamp},v1=${hex}`;
}

const SECRET = "test-gotrue-secret";
const BODY = JSON.stringify({
  type: "user_confirmation",
  new_user: { id: "11111111-1111-4111-8111-111111111111" },
});
// A fixed "now" so the replay-window math is deterministic.
const NOW_MS = 1_700_000_000_000;
const NOW_S = NOW_MS / 1000;

describe("verifySignature (dev bypass crypto gate)", () => {
  it("accepts a correctly GoTrue-signed, recent request", async () => {
    const signature = await sign(BODY, SECRET, NOW_S);
    await expect(verifySignature(signature, BODY, SECRET, NOW_MS)).resolves.toBe(true);
  });

  it("rejects a request with no signature header", async () => {
    await expect(verifySignature(null, BODY, SECRET, NOW_MS)).resolves.toBe(false);
  });

  it("rejects a tampered body (signature no longer matches)", async () => {
    const signature = await sign(BODY, SECRET, NOW_S);
    const tampered = BODY.replace("user_confirmation", "other");
    await expect(verifySignature(signature, tampered, SECRET, NOW_MS)).resolves.toBe(false);
  });

  it("rejects a signature produced with the wrong secret", async () => {
    const signature = await sign(BODY, "attacker-secret", NOW_S);
    await expect(verifySignature(signature, BODY, SECRET, NOW_MS)).resolves.toBe(false);
  });

  it("rejects a replayed signature older than the 5-minute window", async () => {
    const oldTimestamp = NOW_S - (REPLAY_WINDOW_S + 1);
    const signature = await sign(BODY, SECRET, oldTimestamp);
    await expect(verifySignature(signature, BODY, SECRET, NOW_MS)).resolves.toBe(false);
  });

  it("accepts a signature at the exact window boundary (== 300s old)", async () => {
    const boundaryTimestamp = NOW_S - REPLAY_WINDOW_S;
    const signature = await sign(BODY, SECRET, boundaryTimestamp);
    await expect(verifySignature(signature, BODY, SECRET, NOW_MS)).resolves.toBe(true);
  });

  it("rejects a malformed signature (no timestamp)", async () => {
    await expect(
      verifySignature("v1=deadbeef", BODY, SECRET, NOW_MS),
    ).resolves.toBe(false);
  });

  it("rejects a signature with a non-numeric timestamp", async () => {
    await expect(
      verifySignature("t=abc,v1=deadbeef", BODY, SECRET, NOW_MS),
    ).resolves.toBe(false);
  });
});
