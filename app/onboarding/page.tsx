"use client";

import { useEffect, useState, type ReactNode } from "react";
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
import { CompletionScreen } from "@/app/onboarding/components/CompletionScreen";
import { ProfilePage } from "@/app/onboarding/components/ProfilePage";
import { BrandMark } from "@/app/onboarding/components/ui";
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
  const [justCompleted, setJustCompleted] = useState(false);
  // Review mode (?review=1): a user who already finished onboarding comes back
  // to view/edit their profile. We stay on the review step instead of the
  // auto-redirect to /discover, which is what used to bounce them out.
  const [reviewMode, setReviewMode] = useState(false);

  // Resume from the server once. In review mode (?review=1) a finished user
  // lands on step 9 instead of being bounced to /discover.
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
        const wantsReview =
          typeof window !== "undefined" &&
          new URLSearchParams(window.location.search).get("review") === "1";
        if (json.onboardingCompleted && !wantsReview) {
          router.replace("/discover");
          return;
        }
        setAuthenticated(!!json.authenticated);
        if (json.onboardingCompleted && wantsReview) {
          setReviewMode(true);
          setCurrentStep(9);
        } else {
          setCurrentStep(typeof json.step === "number" ? json.step : 1);
        }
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
        // Stay on this page for the handoff screen; entering Orbit is a
        // deliberate next action from there. In review mode we're already in
        // Orbit — go back to /discover instead.
        if (reviewMode) {
          router.replace("/discover");
          setSaving(false);
          return;
        }
        setJustCompleted(true);
        setSaving(false);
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

  const handleNext = (step: number, data: Record<string, unknown>) => {
    // Step 1 persists nothing (the route just advances), and the route
    // requires a session — so a brand-new, unauthenticated user advances
    // locally instead of a PATCH that would 401. Authenticated users keep
    // the PATCH so their server-side step counter stays in sync.
    if (step === 1 && !authenticated) {
      setError(null);
      setCurrentStep(2);
      return;
    }
    void persistStep(step, data);
  };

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
      <div className="flex w-full max-w-xl flex-col items-center py-10">
        <BrandMark className="animate-fade" />
        <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
          Loading your space…
        </p>
      </div>
    );
  }

  // Review mode (?review=1): a finished user viewing/editing their profile.
  // Render the profile page directly — no step flow, no progress bar.
  if (reviewMode) {
    return (
      <OnboardingChrome showSignIn={false}>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-foreground">Your profile</h1>
            <p className="text-sm text-muted-foreground">This is how you appear to other students. Edit anything.</p>
          </div>
          <a
            href="/discover"
            className="shrink-0 rounded-full px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Back to Orbit
          </a>
        </div>
        <ProfilePage />
      </OnboardingChrome>
    );
  }

  // Handoff screen after step 9 completes onboarding.
  if (justCompleted) {
    return (
      <div className="w-full max-w-xl">
        <OnboardingChrome showSignIn={false}>
          <div className="mb-6">
            <h1 className="text-lg font-semibold tracking-tight text-foreground">You&apos;re in</h1>
            <p className="text-sm text-muted-foreground">Everything is saved. Welcome to Orbit.</p>
          </div>
          <div key="completion" className="animate-step">
            <CompletionScreen onContinue={() => router.push("/discover")} />
          </div>
        </OnboardingChrome>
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
    <OnboardingChrome showSignIn={!authenticated}>
      <div className="mb-6">
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          {reviewMode ? "Review your profile" : "Join Orbit"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {reviewMode
            ? "Everything is saved. Change anything you like."
            : "A few short steps and you're in. Everything saves as you go."}
        </p>
      </div>

      <ProgressIndicator
        currentStep={currentStep}
        completedSteps={completedSteps}
        className="mb-6"
      />

      {/* Keyed so every step change animates in (fade-rise). */}
      <div key={currentStep} className="animate-step">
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
    </OnboardingChrome>
  );
}

/** Shared page furniture: brand header with sign-in link, centered column. */
function OnboardingChrome({ children, showSignIn }: { children: ReactNode; showSignIn: boolean }) {
  return (
    <div className="flex w-full flex-col">
      <header className="mb-8 flex items-center justify-between">
        <BrandMark />
        {showSignIn ? (
          <a
            href="/sign-in"
            className="rounded-full px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Sign in
          </a>
        ) : null}
      </header>
      <div className="mx-auto w-full max-w-xl">{children}</div>
    </div>
  );
}
