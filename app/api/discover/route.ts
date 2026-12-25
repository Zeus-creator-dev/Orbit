import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import { matchScore, buildReason } from "@/lib/match";
import { groupDetails } from "@/lib/discover-details";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PAGE_SIZE = 40;

type DiscoverStudent = {
  id: string;
  display_name: string | null;
  username: string | null;
  bio: string | null;
  avatar_url: string | null;
  education_stage: string | null;
  country_code: string | null;
  city_region: string | null;
  is_demo: boolean;
  interests: string[];
  ambitions: string[];
  skills: string[];
  project_title: string | null;
  shared_interests: string[];
  shared_ambitions: string[];
  shared_skills: string[];
  match_score: number | null;
  reason: string | null;
  connection: "none" | "requested" | "connected" | "requested_you";
};

/**
 * GET /api/discover?local=1&country=XX&education_stage=..&q=<name>&sort=match&interest=<name>
 *
 * The target list comes from `discover_targets(viewer, local)` (006): a
 * server-side gate that already applies onboarding completion, email
 * confirmation, blocking, PRD §4 age eligibility and the target's own
 * discover_local / discover_global preferences. Nothing here is fake.
 *
 * Catalogue lists are read with the service-role client (join tables are
 * owner-scoped in RLS) and reduced to the intersection with the caller.
 * `sort=match` applies the PRD §6 heuristic M = 0.5I + 0.3A + 0.2P
 * server-side (lib/match.ts) — the UI never re-ranks.
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    const me = user.id;

    const params = request.nextUrl.searchParams;
    const wantLocal = params.get("local") === "1";
    const countryFilter = (params.get("country") ?? "").toUpperCase().slice(0, 2);
    const stageFilter = params.get("education_stage") ?? undefined;
    const search = (params.get("q") ?? "").trim().toLowerCase();
    const sortByMatch = params.get("sort") === "match";
    // "Show only students who share this interest with me" (catalogue name).
    const sharedInterestFilter = (params.get("interest") ?? "").trim().toLowerCase();

    // --- Own profile + catalogue ids (owner-scoped; safe) ---
    const ownRes = await supabase
      .from("profiles")
      .select("country_code, discover_local, discover_global")
      .eq("id", me)
      .maybeSingle();
    const [ownInt, ownAmb, ownSkills] = await Promise.all([
      supabase.from("user_interests").select("interest_id").eq("user_id", me),
      supabase.from("user_ambitions").select("ambition_id").eq("user_id", me),
      supabase.from("user_skills").select("skill_id").eq("user_id", me),
    ]);
    if (ownInt.error || ownAmb.error || ownSkills.error) {
      return NextResponse.json({ error: "Failed to load your profile" }, { status: 500 });
    }
    const ownInterestIds = new Set((ownInt.data ?? []).map((r) => r.interest_id));
    const ownAmbitionIds = new Set((ownAmb.data ?? []).map((r) => r.ambition_id));
    const ownSkillIds = new Set((ownSkills.data ?? []).map((r) => r.skill_id));

    // --- Targets: the server-side gate (006). Never the raw profiles table. ---
    const { data: rows, error: rowsError } = await supabase.rpc("discover_targets", {
      viewer: me,
      local: wantLocal,
    });
    if (rowsError) {
      console.error("discover list read failed", rowsError);
      return NextResponse.json({ error: "Failed to load students" }, { status: 500 });
    }
    type TargetRow = {
      id: string;
      display_name: string | null;
      username: string | null;
      bio: string | null;
      avatar_url: string | null;
      education_stage: string | null;
      country_code: string | null;
      city_region: string | null;
      is_demo: boolean;
    };
    let targets = ((rows as unknown as TargetRow[] | null) ?? []).filter((t) => t.id !== me);

    if (countryFilter) targets = targets.filter((t) => t.country_code === countryFilter);
    if (stageFilter) targets = targets.filter((t) => t.education_stage === stageFilter);
    if (search) {
      targets = targets.filter(
        (t) =>
          (t.display_name ?? "").toLowerCase().includes(search) ||
          (t.username ?? "").toLowerCase().includes(search)
      );
    }

    // --- Own catalogue names (authenticated user can read the catalogues). ---
    // PostgREST rejects `in.()` with an empty list, so skip the query when
    // the caller has no entries in that table.
    const idsFor = (set: Set<string>) => [...set];
    const namesFor = async (table: "interests" | "ambitions" | "skills_cat", ids: string[]) => {
      if (!ids.length) return [];
      const res = await supabase.from(table).select("name").in("id", ids);
      if (res.error) throw res.error;
      return (res.data ?? []).map((r) => r.name);
    };
    const [intNames, ambNames, skillNames] = await Promise.all([
      namesFor("interests", idsFor(ownInterestIds)),
      namesFor("ambitions", idsFor(ownAmbitionIds)),
      namesFor("skills_cat", idsFor(ownSkillIds)),
    ]);
    const ownInterestNames = intNames;
    const ownAmbitionNames = ambNames;
    const ownSkillNames = skillNames;

    // --- Target catalogue details, reduced server-side (007 RPC): only users
    // that pass the full discovery gate come back, as catalogue names plus
    // the first public project title. No service role, no private fields. ---
    const { data: detailRows, error: detailError } = await supabase.rpc("discover_target_details", {
      viewer: me,
      local: wantLocal,
    });
    if (detailError) {
      console.error("discover details read failed", detailError);
      return NextResponse.json({ error: "Failed to load students" }, { status: 500 });
    }
    const detailsByUser = groupDetails((detailRows as unknown as Array<{ target_id: string; kind: string; item: string }>) ?? []);

    // --- Assemble + score (PRD §6) ---
    let students: DiscoverStudent[] = targets.map((t) => {
      const d = detailsByUser.get(t.id) ?? { interests: [], ambitions: [], skills: [], projectTitle: null };

      // Shared sets: the DB already hands back the target's names; intersect
      // with the caller's own names (both sides resolved to display names).
      const ownIntSet = new Set(ownInterestNames);
      const ownAmbSet = new Set(ownAmbitionNames);
      const ownSkillSet = new Set(ownSkillNames);
      const sInt = d.interests.filter((n) => ownIntSet.has(n));
      const sAmb = d.ambitions.filter((n) => ownAmbSet.has(n));
      const sSkills = d.skills.filter((n) => ownSkillSet.has(n));

      const m = matchScore({
        ownInterests: ownInterestNames,
        ownAmbitions: ownAmbitionNames,
        ownSkills: ownSkillNames,
        sharedInterests: sInt,
        sharedAmbitions: sAmb,
        sharedSkills: sSkills,
        targetSkills: d.skills,
      });
      const reason = buildReason(sInt, sAmb, sSkills);

      return {
        id: t.id,
        display_name: t.display_name,
        username: t.username,
        bio: t.bio,
        avatar_url: t.avatar_url,
        education_stage: t.education_stage,
        country_code: t.country_code,
        city_region: t.city_region,
        is_demo: Boolean(t.is_demo),
        interests: d.interests,
        ambitions: d.ambitions,
        skills: d.skills,
        project_title: d.projectTitle,
        shared_interests: sInt,
        shared_ambitions: sAmb,
        shared_skills: sSkills,
        match_score: m.score,
        reason,
        connection: "none" as const,
      };
    });

    // "Shares this interest with me" filter — server-side, by name.
    if (sharedInterestFilter) {
      students = students.filter((s) =>
        s.shared_interests.some((n) => n.toLowerCase() === sharedInterestFilter)
      );
    }

    // --- Connection state from the caller's perspective (owner-scoped read) ---
    if (students.length) {
      const { data: connRows } = await supabase
        .from("connections")
        .select("requester_id, recipient_id, status")
        .or(`requester_id.eq.${me},recipient_id.eq.${me}`);
      const stateById = new Map<string, DiscoverStudent["connection"]>();
      for (const c of connRows ?? []) {
        const status = c.status as "pending" | "accepted" | "blocked";
        if (c.requester_id === me) {
          stateById.set(c.recipient_id, status === "accepted" ? "connected" : "requested");
        } else if (c.recipient_id === me) {
          stateById.set(c.requester_id, status === "accepted" ? "connected" : "requested_you");
        }
      }
      students = students.map((s) => ({ ...s, connection: stateById.get(s.id) ?? "none" }));
    }

    // --- Rank: PRD §6 score when requested, else newest first (gate order) ---
    if (sortByMatch) {
      students.sort((a, b) => (b.match_score ?? 0) - (a.match_score ?? 0));
    }
    students = students.slice(0, PAGE_SIZE);

    return NextResponse.json({
      me: {
        country_code: ownRes.data?.country_code ?? null,
        discover_local: Boolean(ownRes.data?.discover_local),
        discover_global: Boolean(ownRes.data?.discover_global),
      },
      count: students.length,
      students,
    });
  } catch (error) {
    console.error("discover failed", error);
    return NextResponse.json({ error: "Failed to load students" }, { status: 500 });
  }
}

/**
 * POST /api/discover/connect { target_id }
 *
 * Requests a connection. The acting user is always from the session. The age
 * eligibility rule is enforced *server-side* by the `connections_insert` RLS
 * policy (004 → age_allowed), so a cross-band request is rejected by Postgres.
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
    const targetId: unknown = body?.target_id;
    if (typeof targetId !== "string" || !UUID_RE.test(targetId)) {
      return NextResponse.json({ error: "Invalid target" }, { status: 400 });
    }
    if (targetId === me) {
      return NextResponse.json({ error: "You can't connect to yourself" }, { status: 400 });
    }

    // The target must pass the viewer-relative discovery gate (006 RPC).
    const targets = await supabase.rpc("discover_targets", { viewer: me, local: false });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const found = (targets as any)?.data?.find((t: any) => t.id === targetId);
    if (!found) {
      return NextResponse.json(
        { error: "That student isn't available to connect with right now." },
        { status: 404 }
      );
    }

    const { error: insertError } = await supabase.from("connections").insert({
      requester_id: me,
      recipient_id: targetId,
      status: "pending",
    });
    if (insertError) {
      // PGRST row-level failures mean an RLS gate blocked this pairing
      // (most often the age eligibility rule). Anything else is a real error.
      const blockedByRls =
        insertError.code === "PGRST116" ||
        insertError.code === "23505" ||
        insertError.message?.includes("policy") ||
        insertError.code === "00025";
      if (blockedByRls) {
        return NextResponse.json(
          { error: "You're not able to connect with this student right now." },
          { status: 403 }
        );
      }
      console.error("connect insert failed", insertError);
      return NextResponse.json({ error: "Could not send the request." }, { status: 500 });
    }

    return NextResponse.json({ success: true, target_id: targetId }, { status: 201 });
  } catch (error) {
    console.error("connect failed", error);
    return NextResponse.json({ error: "Could not send the request." }, { status: 500 });
  }
}
