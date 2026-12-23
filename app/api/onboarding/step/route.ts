import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import { onboardingStepSchema } from "@/lib/validations";
import { z } from "zod";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { step, data } = onboardingStepSchema.parse(body);

    const supabase = await createServerSupabaseClient();

    // Build update object from step data
    const updateData: Record<string, unknown> = {};

    if (step === 1) {
      // Welcome: mark that user has started onboarding
      updateData.onboarding_step = 2;
    } else if (step === 9) {
      // Profile review: mark onboarding complete
      updateData.onboarding_completed = true;
      updateData.onboarding_step = 1;
    } else {
      // Intermediate steps: advance step counter
      const newStep = Math.min(step + 1, 9);
      updateData.onboarding_step = newStep;
    }

    // Merge in the step-specific data
    if (data && typeof data === "object") {
      const stepData = Object.entries(data).reduce((acc, [key, value]) => {
        acc[key] = value;
        return acc;
      }, {} as Record<string, unknown>);
      Object.assign(updateData, stepData);
    }

    // Only update the user's own profile
    const { error } = await supabase
      .from("profiles")
      .update(updateData)
      .eq("id", (await supabase.auth.getUser()).data.user?.id ?? "");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      nextStep: updateData.onboarding_step,
      onboardingCompleted: updateData.onboarding_completed,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }
    console.error("onboarding step update failed", error);
    return NextResponse.json({ error: "Failed to save progress" }, { status: 500 });
  }
}