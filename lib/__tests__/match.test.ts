import { describe, it, expect } from "vitest";
import {
  matchScore,
  interestRatio,
  ambitionRatio,
  skillRatio,
  buildReason,
} from "../match";

describe("matchScore (M = 0.5I + 0.3A + 0.2P, PRD §6)", () => {
  it("scores a perfect match at 1", () => {
    const r = matchScore({
      ownInterests: ["ai", "web"],
      ownAmbitions: ["build"],
      ownSkills: ["python"],
      sharedInterests: ["ai", "web"],
      sharedAmbitions: ["build"],
      sharedSkills: ["python"],
      targetSkills: ["python"],
    });
    expect(r.score).toBeCloseTo(1, 3);
  });

  it("scores zero overlap at 0", () => {
    const r = matchScore({
      ownInterests: ["ai"],
      ownAmbitions: ["build"],
      ownSkills: ["python"],
      sharedInterests: [],
      sharedAmbitions: [],
      sharedSkills: [],
      targetSkills: ["java"],
    });
    expect(r.score).toBe(0);
  });

  it("is zero when the caller has no inputs", () => {
    const r = matchScore({
      ownInterests: [],
      ownAmbitions: [],
      ownSkills: [],
      sharedInterests: ["ai"],
      sharedAmbitions: ["build"],
      sharedSkills: ["python"],
      targetSkills: ["python"],
    });
    expect(r.score).toBe(0);
  });

  it("applies the documented weights", () => {
    // I = 1/2, A = 1/2, P = Jaccard({python},{python,sql}) = 1/2
    const r = matchScore({
      ownInterests: ["ai", "web"],
      ownAmbitions: ["build", "friends"],
      ownSkills: ["python"],
      sharedInterests: ["ai"],
      sharedAmbitions: ["build"],
      sharedSkills: ["python"],
      targetSkills: ["python", "sql"],
    });
    expect(r.i).toBeCloseTo(0.5);
    expect(r.a).toBeCloseTo(0.5);
    expect(r.p).toBeCloseTo(0.5);
    expect(r.score).toBeCloseTo(0.5 * 0.5 + 0.3 * 0.5 + 0.2 * 0.5, 5);
  });

  it("keeps scores inside 0..1", () => {
    const r = matchScore({
      ownInterests: ["a"],
      ownAmbitions: ["b"],
      ownSkills: ["c"],
      sharedInterests: ["a", "extra"],
      sharedAmbitions: ["b"],
      sharedSkills: ["c"],
      targetSkills: ["c"],
    });
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(1);
  });
});

describe("component ratios", () => {
  it("interestRatio divides by the caller's own list", () => {
    expect(interestRatio(["a", "b", "c"], ["a", "b"])).toBeCloseTo(2 / 3);
    expect(interestRatio([], ["a"])).toBe(0);
  });

  it("ambitionRatio divides by the caller's own list", () => {
    expect(ambitionRatio(["x"], ["x"])).toBe(1);
    expect(ambitionRatio(["x", "y"], [])).toBe(0);
  });

  it("skillRatio is Jaccard over the union", () => {
    expect(skillRatio(["a", "b"], ["b", "c"])).toBeCloseTo(1 / 3);
    expect(skillRatio(["a"], [])).toBe(0);
    expect(skillRatio([], ["a"])).toBe(0);
  });
});

describe("buildReason", () => {
  it("picks the strongest shared signal", () => {
    expect(buildReason(["ai", "web", "music"], ["build"], [])).toBe(
      "You both love ai and web + more",
    );
  });

  it("handles a single shared item", () => {
    expect(buildReason(["ai"], [], [])).toBe("You both like ai");
  });

  it("returns null when nothing is shared", () => {
    expect(buildReason([], [], [])).toBeNull();
  });
});
