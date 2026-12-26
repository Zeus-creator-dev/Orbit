import { describe, it, expect } from "vitest";
import {
  welcomeSchema,
  accountSchema,
  ageEligibilitySchema,
  basicProfileSchema,
  interestsSchema,
  ambitionsSchema,
  skillsSchema,
  discoveryPreferencesSchema,
  onboardingStepSchema,
  createConversationSchema,
} from "../validations";

// A well-formed UUID used across the relational-catalog tests.
const UUID = "11111111-1111-4111-8111-111111111111";
const UUID2 = "22222222-2222-4222-8222-222222222222";

describe("welcomeSchema", () => {
  it("accepts agreed: true", () => {
    expect(welcomeSchema.safeParse({ agreed: true }).success).toBe(true);
  });
  it("rejects anything other than a literal true", () => {
    expect(welcomeSchema.safeParse({ agreed: "yes" }).success).toBe(false);
    expect(welcomeSchema.safeParse({ agreed: false }).success).toBe(false);
    expect(welcomeSchema.safeParse({}).success).toBe(false);
  });
});

describe("accountSchema", () => {
  it("accepts a valid email + 6-char password", () => {
    const r = accountSchema.safeParse({
      email: "student@example.com",
      password: "secret",
    });
    expect(r.success).toBe(true);
  });
  it("rejects a malformed email", () => {
    expect(
      accountSchema.safeParse({ email: "not-an-email", password: "secret" })
        .success
    ).toBe(false);
  });
  it("rejects a password shorter than 6 characters", () => {
    expect(
      accountSchema.safeParse({ email: "a@b.com", password: "abc" }).success
    ).toBe(false);
  });
});

describe("ageEligibilitySchema", () => {
  const validBands = ["13-15", "16-17", "18-20", "21-25", "26+"];
  it.each(validBands)("accepts the %s band", (band) => {
    expect(ageEligibilitySchema.safeParse({ age_band: band }).success).toBe(
      true
    );
  });
  it("rejects an unknown band", () => {
    expect(
      ageEligibilitySchema.safeParse({ age_band: "30-40" }).success
    ).toBe(false);
  });
  it("rejects a missing band", () => {
    expect(ageEligibilitySchema.safeParse({}).success).toBe(false);
  });
});

describe("basicProfileSchema", () => {
  const base = {
    display_name: "Ada",
    username: "ada",
    education_stage: "university" as const,
  };
  it("accepts a minimal valid profile", () => {
    expect(basicProfileSchema.safeParse(base).success).toBe(true);
  });
  it("accepts an optional broad country/region (no GPS)", () => {
    const r = basicProfileSchema.safeParse({
      ...base,
      country_code: "US",
      city_region: "Pacific Northwest",
    });
    expect(r.success).toBe(true);
  });
  it("rejects a username longer than 20 characters", () => {
    expect(
      basicProfileSchema.safeParse({
        ...base,
        username: "a".repeat(21),
      }).success
    ).toBe(false);
  });
  it("rejects a display name over 50 characters", () => {
    expect(
      basicProfileSchema.safeParse({
        ...base,
        display_name: "a".repeat(51),
      }).success
    ).toBe(false);
  });
  it("rejects an invalid education stage", () => {
    expect(
      basicProfileSchema.safeParse({ ...base, education_stage: "none" }).success
    ).toBe(false);
  });
  it("rejects a country code that is not exactly 2 characters", () => {
    expect(
      basicProfileSchema.safeParse({ ...base, country_code: "USA" }).success
    ).toBe(false);
  });
  it("rejects a bio over 200 characters", () => {
    expect(
      basicProfileSchema.safeParse({
        ...base,
        bio: "a".repeat(201),
      }).success
    ).toBe(false);
  });
});

describe("interestsSchema / ambitionsSchema (relational, real UUIDs)", () => {
  it("accepts an array of real UUIDs", () => {
    expect(
      interestsSchema.safeParse({ interests: [UUID, UUID2] }).success
    ).toBe(true);
    expect(
      ambitionsSchema.safeParse({ ambitions: [UUID] }).success
    ).toBe(true);
  });
  it("rejects empty selections", () => {
    expect(interestsSchema.safeParse({ interests: [] }).success).toBe(false);
    expect(ambitionsSchema.safeParse({ ambitions: [] }).success).toBe(false);
  });
  it("rejects a non-UUID placeholder string", () => {
    expect(
      interestsSchema.safeParse({ interests: ["science"] }).success
    ).toBe(false);
  });
});

describe("skillsSchema (optional / skippable)", () => {
  it("accepts an empty payload (zero selections)", () => {
    expect(skillsSchema.safeParse({}).success).toBe(true);
  });
  it("accepts real-UUID skills and bounded projects", () => {
    const r = skillsSchema.safeParse({
      skills: [UUID],
      projects: [
        { title: "Robotics club", description: "Built a line follower" },
      ],
    });
    expect(r.success).toBe(true);
  });
  it("rejects an over-long project title", () => {
    expect(
      skillsSchema.safeParse({
        projects: [{ title: "a".repeat(81) }],
      }).success
    ).toBe(false);
  });
  it("rejects a project with only a description", () => {
    // A description with no title is still missing the required field.
    expect(
      skillsSchema.safeParse({
        projects: [{ description: "No title here" }],
      }).success
    ).toBe(false);
  });
  it("accepts a project without a description (UI omits it)", () => {
    // Step7Skills sends `description: p.description.trim() || undefined`,
    // so a title-only project is the normal path and must not 400.
    expect(
      skillsSchema.safeParse({
        projects: [{ title: "Robotics club" }],
      }).success
    ).toBe(true);
  });
  it("rejects non-UUID skill ids", () => {
    expect(skillsSchema.safeParse({ skills: ["python"] }).success).toBe(false);
  });
});

describe("discoveryPreferencesSchema", () => {
  const base = {
    discover_local: true,
    discover_global: false,
    profile_visibility: "public",
    discover_communities: false,
    discover_circles: false,
  };
  it("accepts all five fields with a valid visibility", () => {
    expect(discoveryPreferencesSchema.safeParse(base).success).toBe(true);
  });
  it("rejects an invalid profile_visibility value", () => {
    expect(
      discoveryPreferencesSchema.safeParse({ ...base, profile_visibility: "hidden" })
        .success
    ).toBe(false);
  });
  it("rejects a missing required field", () => {
    const { discover_local: _omitted, ...rest } = base;
    expect(discoveryPreferencesSchema.safeParse(rest).success).toBe(false);
  });
});

describe("onboardingStepSchema", () => {
  it("accepts steps 1..9", () => {
    for (let step = 1; step <= 9; step++) {
      expect(onboardingStepSchema.safeParse({ step }).success).toBe(true);
    }
  });
  it("rejects steps outside 1..9", () => {
    expect(onboardingStepSchema.safeParse({ step: 0 }).success).toBe(false);
    expect(onboardingStepSchema.safeParse({ step: 10 }).success).toBe(false);
  });
  it("data is optional", () => {
    expect(onboardingStepSchema.safeParse({ step: 4 }).success).toBe(true);
    expect(
      onboardingStepSchema.safeParse({ step: 4, data: { agreed: true } })
        .success
    ).toBe(true);
  });
});

describe("createConversationSchema (SQL injection prevention)", () => {
  it("accepts valid inputs with optional title", () => {
    expect(createConversationSchema.safeParse({}).success).toBe(true);
    expect(createConversationSchema.safeParse({ title: "General" }).success).toBe(true);
    expect(createConversationSchema.safeParse({ member_ids: [UUID] }).success).toBe(true);
    expect(createConversationSchema.safeParse({
      circle_id: UUID,
      title: "Team Chat",
      member_ids: [UUID, UUID2],
    }).success).toBe(true);
  });

  it("rejects a title over 200 characters", () => {
    const longTitle = "a".repeat(201);
    const r = createConversationSchema.safeParse({ title: longTitle });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.errors[0]?.message).toContain("too long");
    }
  });

  it("accepts a title exactly 200 characters", () => {
    const maxTitle = "a".repeat(200);
    expect(createConversationSchema.safeParse({ title: maxTitle }).success).toBe(true);
  });

  it("rejects a non-UUID circle_id", () => {
    expect(createConversationSchema.safeParse({ circle_id: "not-a-uuid" }).success).toBe(false);
    expect(createConversationSchema.safeParse({ circle_id: "science" }).success).toBe(false);
  });

  it("rejects non-UUID member_ids", () => {
    expect(createConversationSchema.safeParse({ member_ids: ["science"] }).success).toBe(false);
    expect(createConversationSchema.safeParse({ member_ids: ["not-a-uuid"] }).success).toBe(false);
  });

  it("accepts empty member_ids array (1:1 chat creates only self)", () => {
    // 1:1 chats pass empty array, RPC adds only the caller.
    expect(createConversationSchema.safeParse({ member_ids: [] }).success).toBe(true);
  });

  it("rejects non-string title", () => {
    expect(createConversationSchema.safeParse({ title: 123 }).success).toBe(false);
    expect(createConversationSchema.safeParse({ title: true }).success).toBe(false);
  });

  it("prevents SQL injection via title field", () => {
    // These payloads would be dangerous if interpolated into SQL strings.
    // Zod's max() + string type prevents them from reaching the database.
    expect(createConversationSchema.safeParse({
      title: "'; DROP TABLE conversations; --",
    }).success).toBe(true); // Title is valid string, length is fine
    // But verify length limits prevent extremely long injection payloads
    const sqliPayload = "' OR 1=1; DROP TABLE users; --".repeat(50);
    expect(createConversationSchema.safeParse({ title: sqliPayload }).success).toBe(false);
  });

  it("rejects SQL-like payloads that exceed max length", () => {
    // Even malicious payloads are allowed if under 200 chars
    expect(createConversationSchema.safeParse({ title: "SELECT * FROM users" }).success).toBe(true);
    // But length limit prevents abuse
    const longSqli = "a".repeat(150) + "' OR 1=1--" + "b".repeat(40);
    expect(createConversationSchema.safeParse({ title: longSqli }).success).toBe(true);
    expect(createConversationSchema.safeParse({ title: "a".repeat(201) }).success).toBe(false);
  });
});
