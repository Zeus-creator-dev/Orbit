import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import { accountSchema } from "@/lib/validations";
import { z } from "zod";

export const runtime = "nodejs";

/**
 * Register a new user via Supabase Auth.
 *
 * Email confirmation is NOT performed here. When GoTrue has confirmation
 * enabled, `signUp` returns no session and `requiresEmailConfirmation` is
 * true; the confirmation step is handled entirely by Supabase's auth email
 * hook (see `supabase/email-confirmation-hook/`), never by this app. Keeping
 * any confirmation bypass out of the application means it cannot be triggered
 * through the client, so it cannot run in production via the app.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = accountSchema.parse(body);

    const supabase = await createServerSupabaseClient();

    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      user: data.user,
      requiresEmailConfirmation: !data.session,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }
    console.error("signup failed", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
