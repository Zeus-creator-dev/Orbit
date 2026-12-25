import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

export const runtime = "nodejs";

/**
 * Owner-only onboarding review data (powers Step 9).
 *
 * Security model:
 *  - Requires an authenticated session; the acting user is taken from
 *    `auth.getUser()` (never the request body).
 *  - Reads the caller's own `profiles` row through the owner-scoped
 *    `profiles_select_own` RLS policy, so a user can only ever see their
 *    own record. `age_band` is returned here ONLY because this is the
 *    owner's own private data — no public endpoint ever exposes it.
 *  - Interests / ambitions / skills are resolved to display names via the
 *    owner-gated join tables + catalog lookups.
 */
export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    const userId = user.id;

    const [profileRes, interestsRes, ambitionsRes, skillsRes, projectsRes] = await Promise.all([
      supabase
        .from("profiles")
        .select(
          "display_name, username, bio, avatar_url, education_stage, country_code, city_region, age_band, discover_local, discover_global, profile_visibility, discover_communities, discover_circles, onboarding_completed, onboarding_step"
        )
        .eq("id", userId)
        .maybeSingle(),
      supabase.from("user_interests").select("interest_id").eq("user_id", userId),
      supabase.from("user_ambitions").select("ambition_id").eq("user_id", userId),
      supabase.from("user_skills").select("skill_id").eq("user_id", userId),
      supabase
        .from("projects")
        .select("id, title, description")
        .eq("owner_id", userId)
        .order("created_at", { ascending: true }),
    ]);

    if (profileRes.error || interestsRes.error || ambitionsRes.error || skillsRes.error) {
      console.error("onboarding review read failed", {
        profile: profileRes.error,
        interests: interestsRes.error,
        ambitions: ambitionsRes.error,
        skills: skillsRes.error,
      });
      return NextResponse.json({ error: "Failed to load profile" }, { status: 500 });
    }

    const profile = profileRes.data;
    if (!profile) {
      // No profile row yet (edge: signup trigger failed and step 1 not reached).
      return NextResponse.json({ profile: null, interests: [], ambitions: [], skills: [], projects: [] });
    }

    const [interestNames, ambitionNames, skillNames] = await Promise.all([
      resolveNames(supabase, "interests", (interestsRes.data ?? []).map((r) => r.interest_id)),
      resolveNames(supabase, "ambitions", (ambitionsRes.data ?? []).map((r) => r.ambition_id)),
      resolveNames(supabase, "skills_cat", (skillsRes.data ?? []).map((r) => r.skill_id)),
    ]);

    const projects = (projectsRes.data ?? []).map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description ?? null,
    }));

    return NextResponse.json({
      profile,
      interests: interestNames,
      ambitions: ambitionNames,
      skills: skillNames,
      projects,
    });
  } catch (error) {
    console.error("onboarding review failed", error);
    return NextResponse.json({ error: "Failed to load review" }, { status: 500 });
  }
}

/**
 * Resolve a set of catalog ids to display names by querying the named
 * catalog table. Unknown ids are simply omitted (they cannot exist for a
 * valid user, since the step route rejects unknown ids on write).
 */
async function resolveNames(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  table: "interests" | "ambitions" | "skills_cat",
  ids: string[],
): Promise<string[]> {
  if (!ids.length) return [];
  const { data } = await supabase.from(table).select("id, name").in("id", ids);
  if (!data) return [];
  return (data as Array<{ id: string; name: string }>).map((row) => row.name);
}
