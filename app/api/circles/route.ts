import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * GET /api/circles
 *
 * Browse Connection Circles (PRD §9, CIR-01). Circles are reference data,
 * readable by any authenticated user (006). Each row reports member count
 * against its limit, whether the caller already joined, and — server-side —
 * whether the caller's own age band is eligible for that circle's
 * `age_eligibility`. The age band is read only through the owner-scoped
 * `profiles_select_own` policy; it is used to *decide* eligibility, never
 * returned in the response.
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
    const me = user.id;

    // Own band, for the eligibility decision only (never returned).
    const { data: meProfile } = await supabase
      .from("profiles")
      .select("age_band")
      .eq("id", me)
      .maybeSingle();
    const myBand = meProfile?.age_band ?? null;

    const { data: circles, error: circlesError } = await supabase
      .from("circles")
      .select("id, topic, description, member_limit, age_eligibility, is_demo, conversation_prompts")
      .order("topic", { ascending: true });
    if (circlesError) {
      console.error("circles read failed", circlesError);
      return NextResponse.json({ error: "Failed to load circles" }, { status: 500 });
    }

    // Member counts: the table is owner-scoped under RLS, so the global
    // count comes from the `circle_member_counts` RPC (007) — a security
    // definer aggregate that exposes only the anonymous counts, no member ids.
    const { data: countRows, error: countsError } = await supabase.rpc("circle_member_counts");
    if (countsError) {
      console.error("circle member counts read failed", countsError);
      return NextResponse.json({ error: "Failed to load circles" }, { status: 500 });
    }
    const countByCircle = new Map<string, number>();
    for (const c of (countRows as unknown as Array<{ circle_id: string; member_count: number | string }> | null) ?? []) {
      countByCircle.set(c.circle_id, Number(c.member_count));
    }

    // "Am I a member" is owner-scoped and exact:
    const { data: myMembership } = await supabase
      .from("circle_members")
      .select("circle_id")
      .eq("user_id", me);
    const iAmMember = new Set((myMembership ?? []).map((m) => m.circle_id));

    const bandsForEligibility = (eligibility: string | null, band: string | null) => {
      // Mirrors 006.circle_join_allowed. "all" admits everyone; a null band
      // (onboarding incomplete) can't be placed into a restricted circle.
      if (eligibility === "under_18") return band === "13-15" || band === "16-17";
      if (eligibility === "adults_only")
        return band === "18-20" || band === "21-25" || band === "26+";
      return band !== null; // "all": eligible once a band exists
    };

    const circlesOut = (circles ?? []).map((c) => ({
      id: c.id,
      topic: c.topic,
      description: c.description,
      member_limit: c.member_limit,
      age_eligibility: c.age_eligibility,
      is_demo: Boolean(c.is_demo),
      conversation_prompts: c.conversation_prompts ?? [],
      member_count: countByCircle.get(c.id) ?? 0,
      is_full: (countByCircle.get(c.id) ?? 0) >= (c.member_limit ?? 5),
      joined: iAmMember.has(c.id),
      eligible_for_you: bandsForEligibility(c.age_eligibility, myBand),
    }));

    return NextResponse.json({
      circles: circlesOut,
      me: { joined: [...iAmMember] },
    });
  } catch (error) {
    console.error("circles failed", error);
    return NextResponse.json({ error: "Failed to load circles" }, { status: 500 });
  }
}

/**
 * POST /api/circles/join { circle_id }
 *
 * Joins a circle. The `circle_members_insert_eligible` RLS policy (006)
 * re-checks `circle_join_allowed(actor, circle)` server-side — age
 * eligibility, the member cap and non-duplication — so an ineligible join
 * is rejected by Postgres itself, not just hidden in the UI.
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    const me = user.id;

    const body = await request.json().catch(() => null);
    const circleId: unknown = body?.circle_id;
    if (typeof circleId !== "string" || !UUID_RE.test(circleId)) {
      return NextResponse.json({ error: "Invalid circle" }, { status: 400 });
    }

    const { error: insertError } = await supabase
      .from("circle_members")
      .insert({ circle_id: circleId, user_id: me, role: "member" });

    if (insertError) {
      // Already a member: the composite PK rejects the duplicate (23505).
      // Treat as idempotent success — rejoining your own circle is a no-op.
      if (insertError.code === "23505") {
        return NextResponse.json({ success: true, circle_id: circleId, already_joined: true }, { status: 200 });
      }
      const blockedByRls =
        insertError.code === "PGRST116" ||
        insertError.code === "00025" ||
        insertError.message?.includes("policy");
      if (blockedByRls) {
        return NextResponse.json(
          { error: "You can't join this circle right now." },
          { status: 403 }
        );
      }
      console.error("circle join failed", insertError);
      return NextResponse.json({ error: "Could not join the circle." }, { status: 500 });
    }

    return NextResponse.json({ success: true, circle_id: circleId }, { status: 201 });
  } catch (error) {
    console.error("circle join failed", error);
    return NextResponse.json({ error: "Could not join the circle." }, { status: 500 });
  }
}
