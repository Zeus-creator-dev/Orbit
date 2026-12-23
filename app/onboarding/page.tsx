"use client";

import { useState } from "react";
import { ProgressIndicator } from "@/app/onboarding/components/ProgressIndicator";
import { StepCard } from "@/app/onboarding/components/StepCard";
import { Step1Welcome } from "@/app/onboarding/components/Step1Welcome";
import { Step2Account } from "@/app/onboarding/components/Step2Account";
import { Step3AgeBand } from "@/app/onboarding/components/Step3AgeBand";
import { Step4Profile } from "@/app/onboarding/components/Step4Profile";
import { Step5Interests } from "@/app/onboarding/components/Step5Interests";
import { Step6Ambitions } from "@/app/onboarding/components/Step6Ambitions";
import { Step7Skills } from "@/app/onboarding/components/Step7Skills";
import { Step8Discovery } from "@/app/onboarding/components/Step8Discovery";
import { Step9Review } from "@/app/onboarding/components/Step9Review";

interface OnboardingStepData {
  step: number;
  data: Record<string, unknown>;
  isValid: boolean | undefined;
}

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [stepData, setStepData] = useState<OnboardingStepData>({
    step: 1,
    data: {},
    isValid: undefined,
  });

  const handleNext = async (step: number, data: Record<string, unknown>) => {
    // Persist step progress via Supabase (server client for auth-scoped update)
    try {
      const { createServerSupabaseClient } = await import("@/lib/supabase");
      const supabase = await createServerSupabaseClient();
      const user = (await supabase.auth.getUser()).data.user;
      if (user) {
        const { error } = await supabase
          .from("profiles")
          .update({ onboarding_step: step + 1, ...data })
          .eq("id", user.id);
        if (error) throw error;
      }
    } catch (error) {
      console.error("Failed to update onboarding step", error);
    }

    setCompletedSteps((prev) => {
      const newSteps = [...prev, step].filter((s, i, arr) => arr.indexOf(s) === i);
      return newSteps;
    });

    setCurrentStep(step + 1);
    setStepData({ step: step + 1, data, isValid: undefined });
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
  };

  // Map step number to component
  const StepComponents: Record<number, React.ComponentType<any>> = {
    1: Step1Welcome,
    2: Step2Account,
    3: Step3AgeBand,
    4: Step4Profile,
    5: Step5Interests,
    6: Step6Ambitions,
    7: Step7Skills,
    8: Step8Discovery,
    9: Step9Review,
  };

  const CurrentComponent = StepComponents[currentStep];

  return (
    <div className="w-full max-w-md mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold mb-6">Join Orbit</h1>
      <p className="text-muted-foreground mb-8">
        Let's get to know you. You can skip any step and return later.
      </p>

      <ProgressIndicator
        currentStep={currentStep}
        completedSteps={completedSteps}
      />

      {currentStep >= 1 && currentStep <= 9 ? (
        <StepCard
          step={currentStep}
          isActive={true}
          isCompleted={completedSteps.includes(currentStep)}
          onNext={() => handleNext(currentStep, stepData.data)}
          onBack={handleBack}
          data={stepData.isValid ? { isValid: true } : {}}
        >
          <CurrentComponent
            onNext={() => handleNext(currentStep, stepData.data)}
            onBack={handleBack}
            step={currentStep}
            isActive={true}
            isCompleted={completedSteps.includes(currentStep)}
            data={stepData.isValid ? { isValid: true } : {}}
          />
        </StepCard>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            Onboarding complete! Welcome to Orbit.
          </p>
          <a href="/" className="mt-4 inline-block text-primary hover:underline">
            ← Go to homepage
          </a>
        </div>
      )}
    </div>
  );
}
