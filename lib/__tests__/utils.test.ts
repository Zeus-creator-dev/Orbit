import { describe, it, expect } from "vitest";
import {
  formatNumber,
  truncateWords,
  isOnboardingComplete,
  ageBandDisplay,
} from "../utils";

describe("formatNumber", () => {
  it.each([
    [0, "0"],
    [42, "42"],
    [999, "999"],
    [1000, "1.0K"],
    [12345, "12.3K"],
    [1000000, "1.0M"],
    [5432100, "5.4M"],
  ])("formats %s as %s", (input, expected) => {
    expect(formatNumber(input)).toBe(expected);
  });
});

describe("truncateWords", () => {
  it("returns the text unchanged when within the limit", () => {
    expect(truncateWords("one two three", 5)).toBe("one two three");
  });
  it("truncates to the limit and appends an ellipsis", () => {
    expect(truncateWords("one two three four five", 3)).toBe("one two three...");
  });
  it("collapses runs of whitespace when splitting", () => {
    expect(truncateWords("a   b   c   d", 2)).toBe("a b...");
  });
});

describe("isOnboardingComplete", () => {
  it("is true only when the flag is exactly true", () => {
    expect(isOnboardingComplete({ onboarding_completed: true })).toBe(true);
  });
  it("is false for null, undefined, or a falsy flag", () => {
    expect(isOnboardingComplete(null)).toBe(false);
    expect(isOnboardingComplete(undefined)).toBe(false);
    expect(isOnboardingComplete({ onboarding_completed: false })).toBe(false);
    expect(isOnboardingComplete({})).toBe(false);
  });
});

describe("ageBandDisplay (maps dash bands to en-dash, otherwise identity)", () => {
  it.each([
    ["13-15", "13–15"],
    ["16-17", "16–17"],
    ["18-20", "18–20"],
    ["21-25", "21–25"],
    ["26+", "26+"],
  ])("renders %s as %s", (band, expected) => {
    expect(ageBandDisplay(band)).toBe(expected);
  });
  it("falls back to the raw value for unknown input", () => {
    expect(ageBandDisplay("99-99")).toBe("99-99");
  });
});
