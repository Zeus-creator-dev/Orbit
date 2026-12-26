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

  // Check if a conversation already exists
  const { data: existingConv, error: findError } = await supabase
    .from("conversations")
    .select("id, title, created_at")
    .eq("circle_id", circle_id)
    .single();

  if (findError && findError.code !== "PGRST116") {
    console.error("conversation lookup failed", findError);
    return NextResponse.json({ error: "Failed to find conversation" }, { status: 500 });
  }

  if (existingConv) {
    return NextResponse.json({ conversation: existingConv });
  }

  // Create a new conversation for the circle
  const { data: newConv, error: createError } = await supabase
    .from("conversations")
    .insert({ circle_id, title: "Circle Chat" })
    .select("id, title, created_at")
    .single();

  if (createError) {
    console.error("conversation creation failed", createError);
    return NextResponse.json({ error: "Failed to create conversation" }, { status: 500 });
  }

  return NextResponse.json({ conversation: newConv }, { status: 201 });
}