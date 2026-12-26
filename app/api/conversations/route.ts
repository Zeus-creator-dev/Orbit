import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import { createConversationSchema } from "@/lib/validations";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * GET /api/conversations
 * List conversations the caller belongs to (my_conversations RPC).
 */
export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: conversations, error } = await supabase.rpc("my_conversations");

  if (error) {
    console.error("conversations read failed", error);
    return NextResponse.json({ error: "Failed to load conversations" }, { status: 500 });
  }

  return NextResponse.json({ conversations: conversations ?? [] });
}

/**
 * POST /api/conversations
 * Body: { circle_id?, title?, member_ids?: string[] }
 * Create a new conversation (1:1 or circle group chat).
 */
export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const me = user.id;

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  // Validate input with Zod schema (security-hardening).
  const parsed = createConversationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message || "Invalid input" }, { status: 400 });
  }
  const { circle_id, title, member_ids } = parsed.data;

  if (circle_id && !UUID_RE.test(circle_id)) {
    return NextResponse.json({ error: "Invalid circle" }, { status: 400 });
  }

  // Gate: circle_id must exist and caller must be a member.
  if (circle_id) {
    const { data: circleRows, error: circleErr } = await supabase
      .from("circle_members")
      .select("user_id")
      .eq("circle_id", circle_id)
      .eq("user_id", me);
    if (circleErr || !(circleRows ?? []).length) {
      return NextResponse.json({ error: "Not a circle member" }, { status: 403 });
    }
  }

  // Security-definer RPC inserts conversation + all member rows as the actor,
  // since conversation_members_own RLS policy blocks adding other users.
  const { data: conversationId, error: rpcError } = await supabase.rpc(
    "create_conversation_with_members",
    { circle_id, title, member_ids: member_ids ?? [] }
  );

  if (rpcError || !conversationId) {
    const msg = rpcError?.message ?? "Could not create conversation";
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  const { data: conversation, error } = await supabase
    .from("conversations")
    .select("id, circle_id, title, created_at")
    .eq("id", conversationId)
    .single();

  if (error || !conversation) {
    console.error("conversation fetch failed", error);
    return NextResponse.json({ error: "Could not create conversation" }, { status: 500 });
  }

  return NextResponse.json(conversation, { status: 201 });
}