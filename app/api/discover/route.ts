import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient, createServiceRoleClient } from "@/lib/supabase";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PAGE_SIZE = 60;

type DiscoverStudent = {
  id: string;
  display_name: string | null;
  username: string | null;
  bio: string | null;
  education_stage: string | null;
  country_code: string | null;
  city_region: string | null;
  avatar_url: string | null;
  shared_interests: string[];
  shared_ambitions: string[];
  connection: "none" | "requested" | "connected" | "requested_you";
};

/**
 * GET /api/discover?local=1&country=XX&q=<name>
 *
 * Lists *other* discoverable students from the `profiles_public` view — the
 * view already excludes private columns (`age_band`, discovery preferences)
 * and only returns profiles that are onboarding-complete, email-confirmed
 * and not blocked. This endpoint never fabricates a list; every row is a real
 * Supabase profile. Shared interests/ambitions are computed server-side and
 * only the intersection with the caller is returned.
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
    const countryFilter = params.get("country") ?? undefined;
    const search = (params.get("q") ?? "").trim().toLowerCase();

    // --- Own profile + interests/ambitions (owner-scoped; safe) ---
    const ownRes = await supabase
      .from("profiles")
      .select("country_code, discover_local, discover_global")
      .eq("id", me)
      .maybeSingle();
    const ownInterestsRes = await supabase
      .from("user_interests")
      .select("interest_id")
      .eq("user_id", me);
    const ownAmbitionsRes = await supabase
      .from("user_ambitions")
      .select("ambition_id")
      .eq("user_id", me);
    if (ownInterestsRes.error || ownAmbitionsRes.error) {
      return NextResponse.json({ error: "Failed to load your profile" }, { status: 500 });
    }
    const ownInterestIds = new Set((ownInterestsRes.data ?? []).map((r) => r.interest_id));
    const ownAmbitionIds = new Set((ownAmbitionsRes.data ?? []).map((r) => r.ambition_id));
    const ownCountry = ownRes.data?.country_code ?? null;

    // --- Base discovery query on the public view (never leaks age_band) ---
    let query = supabase
      .from("profiles_public")
      .select(
        "id, display_name, username, bio, education_stage, country_code, city_region, avatar_url"
      )
      .neq("id", me)
      .order("created_at", { ascending: false })
      .limit(PAGE_SIZE);

    // `local` = same country as the caller (only meaningful if the caller set one).
    if (wantLocal && ownCountry) query = query.eq("country_code", ownCountry);
    if (countryFilter) query = query.eq("country_code", countryFilter.toUpperCase().slice(0, 2));

    const { data: rows, error: rowsError } = await query;
    if (rowsError) {
      console.error("discover list read failed", rowsError);
      return NextResponse.json({ error: "Failed to load students" }, { status: 500 });
    }
    const targets = (rows ?? []) as Array<{
      id: string;
      display_name: string | null;
      username: string | null;
      bio: string | null;
      education_stage: string | null;
      country_code: string | null;
      city_region: string | null;
      avatar_url: string | null;
    }>;

    // --- Client-side name search over the bounded page ---
    let students = targets;
    if (search) {
      students = students.filter(
        (t) =>
          (t.display_name ?? "").toLowerCase().includes(search) ||
          (t.username ?? "").toLowerCase().includes(search)
      );
    }

    // --- Connection state from the caller's perspective (owner-scoped read) ---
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

    // --- Shared interests/ambitions: server-side intersection only ---
    // The join tables are owner-scoped in RLS, so another user's full lists
    // are read via the service-role client (server-only) and reduced to the
    // intersection with the caller before anything is returned.
    const targetIds = students.map((s) => s.id);
    const shared = await computeShared(
      targetIds,
      ownInterestIds,
      ownAmbitionIds
    );

    const result: DiscoverStudent[] = students.map((s) => ({
      ...s,
      shared_interests: shared.interests.get(s.id) ?? [],
      shared_ambitions: shared.ambitions.get(s.id) ?? [],
      connection: stateById.get(s.id) ?? "none",
    }));

    return NextResponse.json({
      me: {
        country_code: ownCountry,
        discover_local: Boolean(ownRes.data?.discover_local),
        discover_global: Boolean(ownRes.data?.discover_global),
      },
      count: result.length,
      students: result,
    });
  } catch (error) {
    console.error("discover failed", error);
    return NextResponse.json({ error: "Failed to load students" }, { status: 500 });
  }
}

/**
 * POST /api/discover/connect { target_id }
 *
 * Requests a connection with a target student. The acting user is always
 * taken from the authenticated session (never the request body). The age
 * eligibility rule is enforced *server-side* by the `connections_insert` RLS
 * policy (004_harden_rls.sql → `age_allowed(requester_id, recipient_id)`), so
 * a cross-band request is rejected by Postgres itself. This route only
 * assembles the insert and translates RLS/lookup failures into clear errors.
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

    // The target must be a real, discoverable profile (public view gate).
    const { data: target, error: targetError } = await supabase
      .from("profiles_public")
      .select("id")
      .eq("id", targetId)
      .maybeSingle();
    if (targetError || !target) {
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
    // A PGRST row-level (00025) failure means the RLS gate blocked this
    // pairing (most often the age eligibility rule). Anything else is a real
    // error.
    if (insertError) {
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

/**
 * Compute, for each target, the interests and ambitions the caller *also*
 * has. Uses the service-role client to read the (owner-scoped) join tables
 * and resolves the intersection to catalog names. Returns only the
 * intersection — never a target's full list.
 */
async function computeShared(
  targetIds: string[],
  ownInterestIds: Set<string>,
  ownAmbitionIds: Set<string>
): Promise<{
  interests: Map<string, string[]>;
  ambitions: Map<string, string[]>;
}> {
  const interests = new Map<string, string[]>();
  const ambitions = new Map<string, string[]>();
  if (!targetIds.length) return { interests, ambitions };

  const svc = createServiceRoleClient();
  const [intRes, ambRes] = await Promise.all([
    svc.from("user_interests").select("user_id, interest_id").in("user_id", targetIds),
    svc.from("user_ambitions").select("user_id, ambition_id").in("user_id", targetIds),
  ]);

  const intByUser = new Map<string, string[]>();
  for (const r of intRes.data ?? []) {
    const list = intByUser.get(r.user_id) ?? [];
    list.push(r.interest_id);
    intByUser.set(r.user_id, list);
  }
  const ambByUser = new Map<string, string[]>();
  for (const r of ambRes.data ?? []) {
    const list = ambByUser.get(r.user_id) ?? [];
    list.push(r.ambition_id);
    ambByUser.set(r.user_id, list);
  }

  const sharedInterestIds = new Set<string>();
  for (const targetId of targetIds) {
    const overlap = (intByUser.get(targetId) ?? []).filter((id) => ownInterestIds.has(id));
    if (overlap.length) {
      interests.set(targetId, overlap);
      overlap.forEach((id) => sharedInterestIds.add(id));
    }
  }
  const sharedAmbitionIds = new Set<string>();
  for (const targetId of targetIds) {
    const overlap = (ambByUser.get(targetId) ?? []).filter((id) => ownAmbitionIds.has(id));
    if (overlap.length) {
      ambitions.set(targetId, overlap);
      overlap.forEach((id) => sharedAmbitionIds.add(id));
    }
  }

  const [intNames, ambNames] = await Promise.all([
    sharedInterestIds.size
      ? svc.from("interests").select("id, name").in("id", [...sharedInterestIds])
      : Promise.resolve({ data: [] }),
    sharedAmbitionIds.size
      ? svc.from("ambitions").select("id, name").in("id", [...sharedAmbitionIds])
      : Promise.resolve({ data: [] }),
  ]);
  const interestNameById = new Map(
    ((intNames.data ?? []) as Array<{ id: string; name: string }>).map((r) => [r.id, r.name])
  );
  const ambitionNameById = new Map(
    ((ambNames.data ?? []) as Array<{ id: string; name: string }>).map((r) => [r.id, r.name])
  );

  for (const [targetId, ids] of interests.entries()) {
    interests.set(
      targetId,
      ids.map((id) => interestNameById.get(id)).filter((n): n is string => Boolean(n))
    );
  }
  for (const [targetId, ids] of ambitions.entries()) {
    ambitions.set(
      targetId,
      ids.map((id) => ambitionNameById.get(id)).filter((n): n is string => Boolean(n))
    );
  }

  return { interests, ambitions };
}
