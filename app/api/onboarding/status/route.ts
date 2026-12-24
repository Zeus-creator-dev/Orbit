import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

export const runtime = "nodejs";

/**
 * Resume state for onboarding: tells the client whether a session exists and,
 * if so, which step to resume at and whether onboarding is already complete.
 * Exposes only the caller's own progress — no other user data, no private
 * fields (age_band, exact location are not read here).
 */
export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ authenticated: false, step: null, onboardingCompleted: false });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarding_step, onboarding_completed")
      .eq("id", user.id)
      .maybeSingle();

    return NextResponse.json({
      authenticated: true,
      step: profile?.onboarding_step ?? 1,
      onboardingCompleted: profile?.onboarding_completed ?? false,
    });
  } catch (error) {
    console.error("onboarding status failed", error);
    return NextResponse.json({ authenticated: false, step: null, onboardingCompleted: false }, { status: 500 });
  }
}
