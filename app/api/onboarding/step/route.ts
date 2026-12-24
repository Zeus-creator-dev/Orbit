import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import {
  onboardingStepSchema,
  ageEligibilitySchema,
  basicProfileSchema,
  interestsSchema,
  ambitionsSchema,
  skillsSchema,
  discoveryPreferencesSchema,
} from "@/lib/validations";
import { z } from "zod";

export const runtime = "nodejs";

type Supabase = Awaited<ReturnType<typeof createServerSupabaseClient>>;

const ok = (body: Record<string, unknown>) => NextResponse.json(body);

/**
 * Save one onboarding step.
 *
 * Security model:
 *  - The acting user is always derived from the server session (auth.uid()),
 *    never from the request body ("do not trust client-supplied user IDs").
 *  - Every step parses its payload with a step-specific zod schema and only the
 *    resulting fields are written (allowlist) — arbitrary client data can
 *    never land on profiles.
 *  - Catalog ids (interests / ambitions / skills) are validated against the
 *    catalog tables server-side; unknown ids are rejected, not silently dropped.
 *  - All writes are RLS-gated to the owning user; age_band is written to the
 *    private profiles table and is not exposed by any public endpoint.
 */
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { step, data } = onboardingStepSchema.parse(body);

    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    const userId = user.id;

    // Safety net: ensure a profiles row exists even if the signup trigger
    // (005_profile_trigger.sql) failed for a pre-existing user.
    await ensureProfileRow(supabase, userId);

    switch (step) {
      case 1: {
        // Welcome: nothing to persist, just advance.
        await advanceStep(supabase, userId, 2);
        return ok({ success: true, nextStep: 2, onboardingCompleted: false });
      }
      case 2: {
        // Account: credentials are handled by /api/auth/signup + /signin,
        // never by this route. Just advance past the signup step.
        await advanceStep(supabase, userId, 3);
        return ok({ success: true, nextStep: 3, onboardingCompleted: false });
      }
      case 3: {
        const parsed = ageEligibilitySchema.safeParse(data ?? {});
        if (!parsed.success) return zodError(parsed.error);
        await updateProfile(supabase, userId, { age_band: parsed.data.age_band });
        await advanceStep(supabase, userId, 4);
        return ok({ success: true, nextStep: 4, onboardingCompleted: false });
      }
      case 4: {
        const parsed = basicProfileSchema.safeParse(data ?? {});
        if (!parsed.success) return zodError(parsed.error);
        const error = await updateProfile(supabase, userId, parsed.data);
        if (error && error.code === "23505") {
          return NextResponse.json({ error: "Username already taken" }, { status: 409 });
        }
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        await advanceStep(supabase, userId, 5);
        return ok({ success: true, nextStep: 5, onboardingCompleted: false });
      }
      case 5: {
        const parsed = interestsSchema.safeParse(data ?? {});
        if (!parsed.success) return zodError(parsed.error);
        const catalogError = await rejectUnknownCatalogIds(supabase, "interests", parsed.data.interests);
        if (catalogError) return catalogError;
        await replaceJoin(supabase, userId, "user_interests", "interest_id", parsed.data.interests);
        await advanceStep(supabase, userId, 6);
        return ok({ success: true, nextStep: 6, onboardingCompleted: false });
      }
      case 6: {
        const parsed = ambitionsSchema.safeParse(data ?? {});
        if (!parsed.success) return zodError(parsed.error);
        const catalogError = await rejectUnknownCatalogIds(supabase, "ambitions", parsed.data.ambitions);
        if (catalogError) return catalogError;
        await replaceJoin(supabase, userId, "user_ambitions", "ambition_id", parsed.data.ambitions);
        await advanceStep(supabase, userId, 7);
        return ok({ success: true, nextStep: 7, onboardingCompleted: false });
      }
      case 7: {
        // Skills & projects are optional / lightweight — empty payloads are valid.
        const parsed = skillsSchema.safeParse(data ?? {});
        if (!parsed.success) return zodError(parsed.error);
        const skills = parsed.data.skills ?? [];
        if (skills.length) {
          const catalogError = await rejectUnknownCatalogIds(supabase, "skills_cat", skills);
          if (catalogError) return catalogError;
          await replaceJoin(supabase, userId, "user_skills", "skill_id", skills);
        }
        await replaceProjects(supabase, userId, parsed.data.projects ?? []);
        await advanceStep(supabase, userId, 8);
        return ok({ success: true, nextStep: 8, onboardingCompleted: false });
      }
      case 8: {
        const parsed = discoveryPreferencesSchema.safeParse(data ?? {});
        if (!parsed.success) return zodError(parsed.error);
        await updateProfile(supabase, userId, parsed.data);
        await advanceStep(supabase, userId, 9);
        return ok({ success: true, nextStep: 9, onboardingCompleted: false });
      }
      case 9: {
        // Review & confirm: complete onboarding.
        const error = await updateProfile(supabase, userId, {
          onboarding_completed: true,
        });
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        await advanceStep(supabase, userId, 9);
        return ok({ success: true, nextStep: 9, onboardingCompleted: true });
      }
      default:
        return NextResponse.json({ error: "Unknown onboarding step" }, { status: 400 });
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0]?.message || "Invalid input" }, { status: 400 });
    }
    console.error("onboarding step update failed", error);
    return NextResponse.json({ error: "Failed to save progress" }, { status: 500 });
  }
}

function zodError(error: z.ZodError) {
  return NextResponse.json({ error: error.errors[0]?.message || "Invalid input" }, { status: 400 });
}

async function ensureProfileRow(supabase: Supabase, userId: string) {
  const { data: existing } = await supabase.from("profiles").select("id").eq("id", userId).maybeSingle();
  if (existing) return;
  const fallback = `orbiter_${userId.slice(0, 8)}`;
  const { error } = await supabase.from("profiles").upsert(
    { id: userId, display_name: fallback, username: fallback },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (error) throw new Error(`Profile row missing and could not be created: ${error.message}`);
}

async function updateProfile(supabase: Supabase, userId: string, fields: Record<string, unknown>) {
  const { error } = await supabase
    .from("profiles")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", userId);
  return error;
}

async function advanceStep(supabase: Supabase, userId: string, nextStep: number) {
  const { error } = await supabase
    .from("profiles")
    .update({ onboarding_step: nextStep })
    .eq("id", userId);
  if (error) console.error("failed to advance onboarding step", error);
}

/**
 * Validate that every catalog id exists in the given catalogue table.
 * Returns a 400 response when any id is unknown (never trust client ids).
 */
async function rejectUnknownCatalogIds(
  supabase: Supabase,
  table: "interests" | "ambitions" | "skills_cat",
  ids: string[],
) {
  if (!ids.length) return null;
  const { data, error } = await supabase.from(table).select("id").in("id", ids);
  if (error) {
    return NextResponse.json({ error: "Failed to validate selections" }, { status: 500 });
  }
  const known = new Set((data ?? []).map((row) => row.id));
  const unknown = ids.filter((id) => !known.has(id));
  if (unknown.length) {
    return NextResponse.json({ error: "One or more selections are not valid" }, { status: 400 });
  }
  return null;
}

/** Replace the user's rows in a join table with exactly the given ids. */
async function replaceJoin(
  supabase: Supabase,
  userId: string,
  table: "user_interests" | "user_ambitions" | "user_skills",
  foreignKey: "interest_id" | "ambition_id" | "skill_id",
  ids: string[],
) {
  if (ids.length) {
    const { error } = await supabase
      .from(table)
      .delete()
      .eq("user_id", userId)
      .not(foreignKey, "in", `(${ids.join(",")})`);
    if (error) throw new Error(`Failed to prune stale ${table} rows: ${error.message}`);
    const rows = ids.map((id) => ({ user_id: userId, [foreignKey]: id }));
    const { error: upsertError } = await supabase.from(table).upsert(rows, {
      onConflict: `user_id,${foreignKey}`,
      ignoreDuplicates: true,
    });
    if (upsertError) throw new Error(`Failed to save ${table} rows: ${upsertError.message}`);
  } else {
    const { error } = await supabase.from(table).delete().eq("user_id", userId);
    if (error) throw new Error(`Failed to clear ${table} rows: ${error.message}`);
  }
}

/** Replace the user's projects with the given list (all optional). */
async function replaceProjects(
  supabase: Supabase,
  userId: string,
  projects: Array<{ title: string; description?: string }>,
) {
  const { error: delError } = await supabase.from("projects").delete().eq("owner_id", userId);
  if (delError) throw new Error(`Failed to clear projects: ${delError.message}`);
  if (!projects.length) return;
  const rows = projects.map((p) => ({
    owner_id: userId,
    title: p.title,
    description: p.description ?? null,
  }));
  const { error } = await supabase.from("projects").insert(rows);
  if (error) throw new Error(`Failed to save projects: ${error.message}`);
}
