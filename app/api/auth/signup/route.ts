import { NextResponse } from "next/server";
import { createServerSupabaseClient, createServiceRoleClient } from "@/lib/supabase";
import { accountSchema } from "@/lib/validations";
import { z } from "zod";

export const runtime = "nodejs";

// Dev-only email confirmation bypass. Must never be active in production.
function devBypassEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.SUPABASE_DEMO_EMAIL_BYPASS === "true"
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = accountSchema.parse(body);

    const supabase = await createServerSupabaseClient();

    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // If email confirmations are on and dev bypass is enabled, auto-confirm
    // via the service role so the user can continue onboarding immediately.
    if (data.user && !data.session && devBypassEnabled()) {
      const serviceRole = createServiceRoleClient();
      await serviceRole.auth.admin.updateUserById(data.user.id, {
        email_confirm: true,
      });
    }

    return NextResponse.json({
      user: data.user,
      requiresEmailConfirmation: !data.session,
      devBypass: devBypassEnabled(),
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