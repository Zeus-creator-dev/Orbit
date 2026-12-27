import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** POST /api/block { target_id } — block a user */
export async function POST(request: NextRequest) {
  try {
    const _request = request; // eslint-disable-line @typescript-eslint/no-unused-vars
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    const blockerId = user.id;

    const body = await request.json().catch(() => null);
    const targetId: unknown = body?.target_id;

    if (typeof targetId !== "string" || !UUID_RE.test(targetId)) {
      return NextResponse.json({ error: "Invalid target" }, { status: 400 });
    }
    if (targetId === blockerId) {
      return NextResponse.json({ error: "Cannot block yourself" }, { status: 400 });
    }

    const { error } = await supabase.from("blocked_users").insert({
      blocker_id: blockerId,
      blocked_user_id: targetId,
    });

    if (error) {
      console.error("block insert failed", error);
      return NextResponse.json({ error: "Could not block user" }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("block failed", error);
    return NextResponse.json({ error: "Could not block user" }, { status: 500 });
  }
}

/** DELETE /api/block?target_id=... — unblock a user */
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    const blockerId = user.id;

    const targetId = request.nextUrl.searchParams.get("target_id");
    if (typeof targetId !== "string" || !UUID_RE.test(targetId)) {
      return NextResponse.json({ error: "Invalid target" }, { status: 400 });
    }

    const { error } = await supabase
      .from("blocked_users")
      .delete()
      .eq("blocker_id", blockerId)
      .eq("blocked_user_id", targetId);

    if (error) {
      console.error("unblock failed", error);
      return NextResponse.json({ error: "Could not unblock user" }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("unblock failed", error);
    return NextResponse.json({ error: "Could not unblock user" }, { status: 500 });
  }
}

/** GET /api/block — list blocked users */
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

    const { data: blocked, error } = await supabase
      .from("blocked_users")
      .select("blocked_user_id")
      .eq("blocker_id", me);

    if (error) {
      console.error("blocked list failed", error);
      return NextResponse.json({ error: "Could not load blocked list" }, { status: 500 });
    }

    const blockedIds = (blocked ?? []).map((b) => b.blocked_user_id);
    return NextResponse.json({ blocked_ids: blockedIds });
  } catch (error) {
    console.error("blocked list failed", error);
    return NextResponse.json({ error: "Could not load blocked list" }, { status: 500 });
  }
}