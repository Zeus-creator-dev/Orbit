import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** POST /api/reports { target_id, reason, details? } */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    const reporterId = user.id;

    const body = await request.json().catch(() => null);
    const targetId: unknown = body?.target_id;
    const reason: unknown = body?.reason;

    if (typeof targetId !== "string" || !UUID_RE.test(targetId)) {
      return NextResponse.json({ error: "Invalid target" }, { status: 400 });
    }
    if (typeof reason !== "string" || reason.length < 1) {
      return NextResponse.json({ error: "Reason required" }, { status: 400 });
    }
    if (targetId === reporterId) {
      return NextResponse.json({ error: "Cannot report yourself" }, { status: 400 });
    }

    const { error } = await supabase.from("reports").insert({
      reporter_id: reporterId,
      target_id: targetId,
      reason,
      details: body.details,
    });

    if (error) {
      console.error("report insert failed", error);
      return NextResponse.json({ error: "Could not submit report" }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("report failed", error);
    return NextResponse.json({ error: "Could not submit report" }, { status: 500 });
  }
}

/** GET /api/reports?recent=1 — list reports by caller (for moderation UI) */
export async function GET(request: NextRequest) {
  try {
    const _request = request; // eslint-disable-line @typescript-eslint/no-unused-vars
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    const me = user.id;

    const { data: reports, error } = await supabase
      .from("reports")
      .select("id, reporter_id, target_id, reason, created_at")
      .eq("reporter_id", me)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("reports fetch failed", error);
      return NextResponse.json({ error: "Failed to load reports" }, { status: 500 });
    }

    return NextResponse.json({ reports: reports ?? [] });
  } catch (error) {
    console.error("reports list failed", error);
    return NextResponse.json({ error: "Could not load reports" }, { status: 500 });
  }
}