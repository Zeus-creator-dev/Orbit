import { z } from "zod";

// Shared validation schemas (PRD §5)
export const welcomeSchema = z.object({
  agreed: z.literal(true),
});

export const accountSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const ageEligibilitySchema = z.object({
  age_band: z.enum(["13-15", "16-17", "18-20", "21-25", "26+"]),
});

export const basicProfileSchema = z.object({
  display_name: z.string().min(1, "Display name required").max(50, "Display name too long"),
  username: z.string().min(3, "Username must be 3+ characters").max(20, "Username too long"),
  education_stage: z.enum(["high_school", "university", "other"]),
  country_code: z.string().length(2, "Select your country").optional(),
  city_region: z.string().max(100, "Enter a broad city or region").optional(),
  bio: z.string().max(200, "Bio too long").optional(),
});

export const interestsSchema = z.object({
  interests: z.array(z.string().uuid()).min(1, "Choose your interests"),
});

export const ambitionsSchema = z.object({
  ambitions: z.array(z.string().uuid()).min(1, "Pick at least one ambition"),
});

export const skillsSchema = z.object({
  skills: z.array(z.string().uuid()).optional(),
  projects: z.array(
    z.object({
      title: z.string().max(80, "Project title too long"),
      description: z.string().max(500, "Description too long").optional(),
    })
  ).optional(),
});

export const discoveryPreferencesSchema = z.object({
  discover_local: z.boolean(),
  discover_global: z.boolean(),
  profile_visibility: z.enum(["public", "connections_only"]),
  discover_communities: z.boolean(),
  discover_circles: z.boolean(),
});

export const onboardingStepSchema = z.object({
  step: z.number().min(1).max(9),
  data: z.record(z.unknown()).optional(),
});

export const onboardingStep = onboardingStepSchema;

// Messaging (PRD §10)
export const sendMessageSchema = z.object({
  conversation_id: z.string().uuid(),
  content: z.string().min(1, "Message required").max(5000, "Message too long"),
});

export const createConversationSchema = z.object({
  circle_id: z.string().uuid().optional(),
  title: z.string().max(200, "Title too long").optional(),
  member_ids: z.array(z.string().uuid()).optional(),
});

// Get or create conversation for a circle
export const getOrCreateCircleConversationSchema = z.object({
  create_if_missing: z.boolean().optional(),
});

// Circle member response type (for API return)
export const circleMemberResponseSchema = z.object({
  id: z.string().uuid(),
  display_name: z.string().max(50),
  username: z.string().max(20),
  country_code: z.string().length(2).optional(),
});
