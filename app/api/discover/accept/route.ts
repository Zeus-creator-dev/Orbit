import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * POST /api/discover/accept { target_id }
 *
 * Accepts a pending connection request *from* `target_id` where the caller
 * is the recipient. The acting user is taken from the authenticated session.
 * The `connections_update_accept` RLS policy (004_harden_rls.sql) allows this
 * UPDATE only to the recipient and re-checks `age_allowed(requester,
 * recipient)` server-side, so accepting a cross-band pairing is rejected by
 * Postgres itself.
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
      return NextResponse.json({ error: "You can't accept a request from yourself" }, { status: 400 });
    }

    const { error: updateError } = await supabase
      .from("connections")
      .update({ status: "accepted" })
      .eq("requester_id", targetId)
      .eq("recipient_id", me)
      .eq("status", "pending");

    if (updateError) {
      const blockedByRls =
        updateError.code === "PGRST116" ||
        updateError.code === "00025" ||
        updateError.message?.includes("policy");
      if (blockedByRls) {
        return NextResponse.json(
          { error: "You're not able to accept this request right now." },
          { status: 403 }
        );
      }
      console.error("accept update failed", updateError);
      return NextResponse.json({ error: "Could not accept the request." }, { status: 500 });
    }

    return NextResponse.json({ success: true, target_id: targetId }, { status: 200 });
  } catch (error) {
    console.error("accept failed", error);
    return NextResponse.json({ error: "Could not accept the request." }, { status: 500 });
  }
}
