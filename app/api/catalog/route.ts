import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

export const runtime = "nodejs";

type CatalogRow = { id: string; name: string; category: string | null };

/**
 * Read-only reference data for the onboarding multi-selects.
 * Exposes catalogue names only (interests / ambitions / skills) — no user
 * data. RLS (005) allows select to any authenticated role.
 */
export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();

    const [interestsRes, ambitionsRes, skillsRes] = await Promise.all([
      supabase.from("interests").select("id, name, category"),
      supabase.from("ambitions").select("id, name, category"),
      supabase.from("skills_cat").select("id, name"),
    ]);

    if (interestsRes.error || ambitionsRes.error || skillsRes.error) {
      const first = interestsRes.error ?? ambitionsRes.error ?? skillsRes.error;
      console.error("catalog fetch failed", first?.message);
      return NextResponse.json({ error: "Failed to load catalogue" }, { status: 500 });
    }

    const groupByCategory = <T extends CatalogRow>(rows: T[]) => {
      const groups = new Map<string, T[]>();
      for (const row of rows) {
        const key = row.category || "General";
        const bucket = groups.get(key);
        if (bucket) bucket.push(row);
        else groups.set(key, [row]);
      }
      return Object.fromEntries([...groups.entries()].sort(([a], [b]) => a.localeCompare(b)));
    };

    const interests = (interestsRes.data ?? []) as CatalogRow[];
    const ambitions = (ambitionsRes.data ?? []) as CatalogRow[];
    const skills = (skillsRes.data ?? []) as CatalogRow[];

    return NextResponse.json({
      interests: groupByCategory(interests),
      ambitions: groupByCategory(ambitions),
      skills: skills.map((s) => ({ ...s, category: null as string | null })),
    });
  } catch (error) {
    console.error("catalog fetch failed", error);
    return NextResponse.json({ error: "Failed to load catalogue" }, { status: 500 });
  }
}
