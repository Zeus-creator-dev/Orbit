import { describe, expect, it } from "vitest";
import { aggregateLabel, centroidFor, COUNTRY_CENTROIDS } from "../geo";
import { COUNTRIES } from "../countries";

describe("aggregateLabel (PRD §8 thresholds)", () => {
  it("suppresses counts below 10", () => {
    for (const n of [0, 1, 9]) {
      const out = aggregateLabel(n);
      expect(out.kind).toBe("hidden");
    }
  });
  it("shows a broad activity indicator for 10-24", () => {
    for (const n of [10, 15, 24]) {
      expect(aggregateLabel(n).kind).toBe("active");
    }
  });
  it("rounds counts of 25+ to the nearest 5", () => {
    expect(aggregateLabel(25)).toEqual({ kind: "rounded", label: "25+" });
    expect(aggregateLabel(48).label).toBe("45+");
    expect(aggregateLabel(52).label).toBe("50+");
  });
});

describe("centroids", () => {
  it("covers every country code the app offers", () => {
    for (const c of COUNTRIES) expect(COUNTRY_CENTROIDS[c.code], c.code).toBeDefined();
  });
  it("US is roughly the middle of the country", () => {
    const [lat, lng] = centroidFor("US")!;
    expect(lat).toBeGreaterThan(25);
    expect(lat).toBeLessThan(50);
    expect(lng).toBeLessThan(-70);
  });
  it("returns null for unknown codes", () => {
    expect(centroidFor("XX")).toBeNull();
  });
});
