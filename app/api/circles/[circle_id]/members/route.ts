import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * GET /api/circles/[circle_id]/members
 *
 * List members of a circle with their profile data.
 * Only returns profiles that are discoverable by the caller (RLS enforced).
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ circle_id: string }> }) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const me = user.id;

  const { circle_id } = await params;
  if (typeof circle_id !== "string" || !UUID_RE.test(circle_id)) {
    return NextResponse.json({ error: "Invalid circle id" }, { status: 400 });
  }

  // Verify the caller is a member of the circle
  const { data: isMember, error: memberError } = await supabase
    .from("circle_members")
    .select("user_id")
    .eq("circle_id", circle_id)
    .eq("user_id", me)
    .single();

  if (memberError || !isMember) {
    return NextResponse.json({ error: "You are not a member of this circle" }, { status: 403 });
  }

  // Get all circle members
  const { data: members, error: membersError } = await supabase
    .from("circle_members")
    .select("user_id")
    .eq("circle_id", circle_id);

  if (membersError) {
    console.error("circle members read failed", membersError);
    return NextResponse.json({ error: "Failed to load circle members" }, { status: 500 });
  }

  const memberIds = (members ?? []).map((m) => m.user_id);

  // Fetch profile data for each member (only discoverable profiles)
  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("id, display_name, username, country_code, age_band, profile_visibility")
    .in("id", memberIds);

  if (profilesError) {
    console.error("profiles read failed", profilesError);
    return NextResponse.json({ error: "Failed to load member profiles" }, { status: 500 });
  }

  return NextResponse.json({ members: profiles ?? [] });
}