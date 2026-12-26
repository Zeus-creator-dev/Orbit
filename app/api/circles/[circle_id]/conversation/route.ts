import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * GET /api/circles/[circle_id]/conversation
 *
 * Get or create a conversation for a circle. The caller must be a member of the circle.
 * Returns the conversation id, which the client can use to display messages.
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

  // Verify the caller is a member of the circle.
  const { data: isMember, error: memberError } = await supabase
    .from("circle_members")
    .select("user_id")
    .eq("circle_id", circle_id)
    .eq("user_id", me)
    .single();

  if (memberError || !isMember) {
    return NextResponse.json({ error: "You are not a member of this circle" }, { status: 403 });
  }

  // Get-or-create the circle's conversation and seed it with all current
  // circle members (security-definer RPC; RLS hides other members' rows).
  const { data: conversationId, error: rpcError } = await supabase.rpc(
    "get_or_create_circle_conversation",
    { p_circle_id: circle_id }
  );

  if (rpcError || !conversationId) {
    console.error("circle conversation failed", rpcError);
    return NextResponse.json({ error: "Could not load the circle chat" }, { status: 500 });
  }

  const { data: conversation, error } = await supabase
    .from("conversations")
    .select("id, circle_id, title, created_at")
    .eq("id", conversationId)
    .single();

  if (error || !conversation) {
    console.error("conversation fetch failed", error);
    return NextResponse.json({ error: "Could not load the circle chat" }, { status: 500 });
  }

  return NextResponse.json({ conversation }, { status: 200 });
}