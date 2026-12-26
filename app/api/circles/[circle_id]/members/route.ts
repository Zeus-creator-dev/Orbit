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

  // Verify the caller is a member of the circle (owner-scoped read of own row).
  const { data: isMember, error: memberError } = await supabase
    .from("circle_members")
    .select("user_id")
    .eq("circle_id", circle_id)
    .eq("user_id", me)
    .single();

  if (memberError || !isMember) {
    return NextResponse.json({ error: "You are not a member of this circle" }, { status: 403 });
  }

  // Member names come from a security-definer RPC that joins the owner-only
  // `circle_members` table to the RLS-gated `profiles_public` view, so it
  // can see other members' names without exposing private fields.
  const { data: names, error: rpcError } = await supabase.rpc("circle_member_names", {
    p_circle_id: circle_id,
  });

  if (rpcError) {
    console.error("circle member names failed", rpcError);
    return NextResponse.json({ error: "Failed to load circle members" }, { status: 500 });
  }

  const members = (names as unknown as Array<{ user_id: string; display_name: string | null; username: string | null; country_code: string | null }> | null) ?? [];

  return NextResponse.json({ members });
}