import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * GET /api/messages/[conversation_id]
 *
 * Messages in a conversation the caller belongs to. Returns the caller's id
 * (`me`) so the UI can mark own messages.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ conversation_id: string }> }) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    const me = user.id;

    const { conversation_id } = await params;
    if (typeof conversation_id !== "string" || !UUID_RE.test(conversation_id)) {
      return NextResponse.json({ error: "Invalid conversation" }, { status: 400 });
    }

    // Verify membership server-side before returning any messages.
    const { data: isMember, error: memberError } = await supabase.rpc("is_conversation_member", {
      conversation_id,
      user_id: me,
    });
    if (memberError) {
      console.error("conversation membership check failed", memberError);
      return NextResponse.json({ error: "Could not load messages" }, { status: 500 });
    }
    if (!(isMember as boolean)) {
      return NextResponse.json({ error: "You are not a member of this conversation" }, { status: 403 });
    }

    const { data: messages, error } = await supabase
      .from("messages")
      .select("id, conversation_id, author_id, content, is_deleted, edited_at, created_at")
      .eq("conversation_id", conversation_id)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("messages read failed", error);
      return NextResponse.json({ error: "Failed to load messages" }, { status: 500 });
    }

    return NextResponse.json({ messages: messages ?? [], me });
  } catch (error) {
    console.error("messages read failed", error);
    return NextResponse.json({ error: "Failed to load messages" }, { status: 500 });
  }
}
