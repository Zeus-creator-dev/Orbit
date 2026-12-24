"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ProgressIndicator } from "@/app/onboarding/components/ProgressIndicator";
import { Step1Welcome } from "@/app/onboarding/components/Step1Welcome";
import { Step2Account } from "@/app/onboarding/components/Step2Account";
import { Step3AgeBand } from "@/app/onboarding/components/Step3AgeBand";
import { Step4Profile } from "@/app/onboarding/components/Step4Profile";
import { Step5Interests } from "@/app/onboarding/components/Step5Interests";
import { Step6Ambitions } from "@/app/onboarding/components/Step6Ambitions";
import { Step7Skills } from "@/app/onboarding/components/Step7Skills";
import { Step8Discovery } from "@/app/onboarding/components/Step8Discovery";
import { Step9Review } from "@/app/onboarding/components/Step9Review";
import type { Catalog, ReviewData } from "@/app/onboarding/components/types";

const TOTAL_STEPS = 9;

/**
 * Onboarding orchestrator.
 *
 * Single source of truth for navigation + persistence. It resumes from the
 * server (GET /api/onboarding/status), persists every step through the step
 * route (PATCH /api/onboarding/step — the only write path), and hands each
 * step its data (catalog for 5/6/7, review for 9). No step component touches
 * Supabase directly.
 */
export default function OnboardingPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [review, setReview] = useState<ReviewData | null>(null);

  // Resume from the server once.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/onboarding/status", { cache: "no-store" });
        const json = (await res.json()) as {
          authenticated: boolean;
          step: number | null;
          onboardingCompleted: boolean;
        };
        if (cancelled) return;
        if (json.onboardingCompleted) {
          router.replace("/discover");
          return;
        }
        setAuthenticated(!!json.authenticated);
        setCurrentStep(typeof json.step === "number" ? json.step : 1);
      } catch {
        if (!cancelled) setCurrentStep(1);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  // Load the catalogue on demand for the multi-select steps.
  useEffect(() => {
    if (currentStep < 5 || currentStep > 7 || catalog || !authenticated) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/catalog", { cache: "no-store" });
        const json = (await res.json()) as Catalog;
        if (!cancelled && res.ok) setCatalog(json);
      } catch {
        /* catalogue is best-effort; the user can retry by re-entering */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [currentStep, catalog, authenticated]);

  // Load owner-only review data for the final step (fresh on every entry).
  useEffect(() => {
    if (currentStep !== 9 || !authenticated) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/onboarding/review", { cache: "no-store" });
        if (res.ok) {
          const json = (await res.json()) as ReviewData;
          if (!cancelled) setReview(json);
        }
      } catch {
        /* review is best-effort; Step 9 degrades gracefully */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [currentStep, authenticated]);

  const completedSteps = Array.from({ length: Math.max(0, currentStep - 1) }, (_, i) => i + 1);

  /** Persist a step via the step route, then advance (or complete). */
  const persistStep = async (step: number, data: Record<string, unknown>) => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/onboarding/step", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step, data }),
      });
      const json = (await res.json()) as {
        success?: boolean;
        nextStep?: number;
        onboardingCompleted?: boolean;
        error?: string;
      };
      if (!res.ok || !json.success) {
        setError(json.error || "Failed to save your progress.");
        setSaving(false);
        return;
      }
      if (json.onboardingCompleted) {
        router.push("/discover");
        return;
      }
      const next = json.nextStep ?? step + 1;
      setCurrentStep(Math.min(next, TOTAL_STEPS));
      setSaving(false);
    } catch {
      setError("Something went wrong. Please try again.");
      setSaving(false);
    }
  };

  const handleNext = (step: number, data: Record<string, unknown>) => void persistStep(step, data);

  const handleBack = () => {
    if (currentStep > 1) {
      setError(null);
      setCurrentStep((s) => Math.max(1, s - 1));
    }
  };

  /** New user: create the account. Stays on step 2 if email confirmation is pending. */
  const onRegister = async (email: string, password: string) => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { requiresEmailConfirmation?: boolean; error?: string };
      if (!res.ok || json.error) {
        setSaving(false);
        throw new Error(json.error || "Registration failed.");
      }
      if (json.requiresEmailConfirmation) {
        // Confirmation handled by Supabase's auth hook. Stay on step 2; the
        // component shows the "check your inbox" notice. No session yet.
        setSaving(false);
        return;
      }
      // Session issued (confirmation disabled / hook confirmed it): advance.
      setAuthenticated(true);
      await persistStep(2, {});
    } catch (e) {
      setSaving(false);
      throw e;
    }
  };

  /** Confirm-then-return / resume-on-new-device: establish this browser's session. */
  const onSignIn = async (email: string, password: string) => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { user?: unknown; error?: string };
      if (!res.ok || json.error) {
        setSaving(false);
        throw new Error(json.error || "Sign in failed.");
      }
      setAuthenticated(true);
      await persistStep(2, {});
    } catch (e) {
      setSaving(false);
      throw e;
    }
  };

  const handleEdit = (step: number) => {
    setError(null);
    setCurrentStep(step);
  };

  if (loading) {
    return (
      <div className="w-full max-w-md mx-auto py-16 px-4">
        <p className="text-sm text-muted-foreground text-center">Loading your space…</p>
      </div>
    );
  }

  const stepProps = {
    onSave: handleNext,
    onBack: handleBack,
    saving,
    error,
    authenticated,
    catalog: catalog ?? undefined,
    review: review ?? undefined,
  };

  return (
    <div className="w-full max-w-md mx-auto py-8 px-4">
      <div className="mb-6">
        <p className="text-lg font-semibold text-foreground">Join Orbit</p>
        <p className="text-sm text-muted-foreground">
          A few short steps and you're in. Everything is saved as you go.
        </p>
      </div>

      <ProgressIndicator currentStep={currentStep} completedSteps={completedSteps} />

      {currentStep === 1 && <Step1Welcome {...stepProps} />}
      {currentStep === 2 && (
        <Step2Account {...stepProps} onRegister={onRegister} onSignIn={onSignIn} />
      )}
      {currentStep === 3 && <Step3AgeBand {...stepProps} />}
      {currentStep === 4 && <Step4Profile {...stepProps} />}
      {currentStep === 5 && <Step5Interests {...stepProps} />}
      {currentStep === 6 && <Step6Ambitions {...stepProps} />}
      {currentStep === 7 && <Step7Skills {...stepProps} />}
      {currentStep === 8 && <Step8Discovery {...stepProps} />}
      {currentStep === 9 && <Step9Review {...stepProps} onEdit={handleEdit} />}
    </div>
  );
}
