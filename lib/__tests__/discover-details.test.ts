import { describe, it, expect } from "vitest";
import { groupDetails } from "../discover-details";

describe("groupDetails (RPC row reduction, migration 007)", () => {
  it("groups flat rows into per-target name sets, order-preserving", () => {
    const map = groupDetails([
      { target_id: "a", kind: "interest", item: "AI" },
      { target_id: "a", kind: "ambition", item: "Founder" },
      { target_id: "a", kind: "skill", item: "Web dev" },
      { target_id: "a", kind: "project", item: "First" },
      { target_id: "a", kind: "project", item: "Second" },
      { target_id: "b", kind: "interest", item: "Music" },
    ]);
    const a = map.get("a")!;
    expect(a.interests).toEqual(["AI"]);
    expect(a.ambitions).toEqual(["Founder"]);
    expect(a.skills).toEqual(["Web dev"]);
    expect(a.projectTitle).toBe("First");
    expect(map.get("b")!.interests).toEqual(["Music"]);
  });

  it("ignores blank items and first-wins for project titles", () => {
    const map = groupDetails([
      { target_id: "a", kind: "skill", item: "" },
      { target_id: "a", kind: "interest", item: "X" },
      { target_id: "b", kind: "project", item: "P" },
    ]);
    expect(map.get("a")!.skills).toEqual([]);
    expect(map.get("b")!.projectTitle).toBe("P");
  });

  it("returns an empty map for empty input", () => {
    expect(groupDetails([]).size).toBe(0);
  });
});
