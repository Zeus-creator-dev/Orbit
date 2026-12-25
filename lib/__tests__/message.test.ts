import { describe, it, expect } from "vitest";

const MAX_MESSAGE_LENGTH = 5000;

function validateMessage(content: unknown) {
  if (typeof content !== "string") return { ok: false, error: "Empty message" };
  if (content.trim().length === 0) return { ok: false, error: "Empty message" };
  if (content.length > MAX_MESSAGE_LENGTH) return { ok: false, error: "Message too long" };
  return { ok: true };
}

describe("message validation", () => {
  it("accepts a non-empty message", () => {
    expect(validateMessage("hello world").ok).toBe(true);
  });
  it("rejects empty string", () => {
    expect(validateMessage("").ok).toBe(false);
  });
  it("rejects whitespace-only string", () => {
    expect(validateMessage("   ").ok).toBe(false);
  });
  it("rejects non-string", () => {
    expect(validateMessage(null).ok).toBe(false);
    expect(validateMessage(42).ok).toBe(false);
  });
  it("rejects message over 5000 characters", () => {
    expect(validateMessage("a".repeat(5001)).ok).toBe(false);
  });
  it("accepts message exactly 5000 characters", () => {
    expect(validateMessage("a".repeat(5000)).ok).toBe(true);
  });
});
