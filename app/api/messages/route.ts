import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import { sendMessageSchema } from "@/lib/validations";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * GET /api/messages
 *
 * List conversations the caller belongs to, newest first.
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

    const { data: conversations, error } = await supabase.rpc("my_conversations");
    if (error) {
      console.error("my_conversations failed", error);
      return NextResponse.json({ error: "Failed to load conversations" }, { status: 500 });
    }

    const rows = (conversations as Array<{ id: string; circle_id: string | null; title: string | null; created_at: string }> | null) ?? [];
    rows.sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""));

    return NextResponse.json({ conversations: rows });
  } catch (error) {
    console.error("messages list failed", error);
    return NextResponse.json({ error: "Failed to load conversations" }, { status: 500 });
  }
}

/**
 * POST /api/messages { conversation_id, content }
 *
 * Send a message into an existing conversation. The caller must be a member
 * of that conversation; the `messages_insert_member` RLS policy enforces this
 * server-side, and we also pre-check via the RPC for a clear 403.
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
    const parsed = sendMessageSchema.safeParse(body ?? {});
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message || "Invalid input" }, { status: 400 });
    }

    const conversationId: unknown = parsed.data.conversation_id;
    const content: unknown = parsed.data.content;
    if (typeof conversationId !== "string" || !UUID_RE.test(conversationId)) {
      return NextResponse.json({ error: "Invalid conversation" }, { status: 400 });
    }
    if (typeof content !== "string" || !content.trim()) {
      return NextResponse.json({ error: "Message content required" }, { status: 400 });
    }

    const { data: isMember, error: _memberError } = await supabase.rpc("is_conversation_member", {
      conversation_id: conversationId,
      user_id: me,
    });
    if (!(isMember as boolean)) {
      return NextResponse.json({ error: "You are not a member of this conversation" }, { status: 403 });
    }

    const { data: inserted, error: insertError } = await supabase
      .from("messages")
      .insert({
        conversation_id: conversationId,
        author_id: me,
        content,
      })
      .select("id, conversation_id, author_id, content, created_at")
      .single();

    if (insertError) {
      console.error("message insert failed", insertError);
      return NextResponse.json({ error: "Could not send message" }, { status: 500 });
    }

    return NextResponse.json({ message: inserted }, { status: 201 });
  } catch (error) {
    console.error("send message failed", error);
    return NextResponse.json({ error: "Could not send message" }, { status: 500 });
  }
}
