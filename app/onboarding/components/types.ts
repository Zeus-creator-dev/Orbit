/**
 * Shared types for the onboarding UI.
 *
 * The step route (PATCH /api/onboarding/step) is the single write path. Each
 * step component owns its local form state and calls `onSave(step, data)`;
 * the orchestrator performs the PATCH and advances based on the response.
 * No step component writes to Supabase directly (that would bypass the
 * server-side allowlist + RLS gating).
 */

export interface CatalogRow {
  id: string;
  name: string;
  category: string | null;
}

/** Response shape of GET /api/catalog. */
export interface Catalog {
  interests: Record<string, CatalogRow[]>;
  ambitions: Record<string, CatalogRow[]>;
  skills: CatalogRow[];
}

/** Own-public profile fields as returned by GET /api/onboarding/review. */
export interface ReviewProfile {
  id?: string;
  display_name: string | null;
  username: string | null;
  bio: string | null;
  avatar_url: string | null;
  education_stage: string | null;
  country_code: string | null;
  city_region: string | null;
  /** Private — owner-only. Never rendered on any public surface. */
  age_band: string | null;
  discover_local: boolean;
  discover_global: boolean;
  profile_visibility: "public" | "connections_only" | null;
  discover_communities: boolean | null;
  discover_circles: boolean | null;
  onboarding_completed: boolean;
  onboarding_step: number;
}

export interface ReviewData {
  profile: ReviewProfile | null;
  interests: string[];
  ambitions: string[];
  skills: string[];
  projects: Array<{ id: string; title: string; description: string | null }>;
}

export interface StepProps {
  /** Persist this step's payload via the step route, then advance. */
  onSave: (step: number, data: Record<string, unknown>) => void;
  onBack: () => void;
  saving: boolean;
  /** Server error from the most recent PATCH (409 username, etc.). */
  error: string | null;
  /** True when a session exists (drives the Step 2 sign-in state). */
  authenticated: boolean;
  catalog?: Catalog;
  review?: ReviewData;
}

/** The acting user's email, for sign-in / confirmation notices. */
export interface SessionInfo {
  email: string | null;
}
