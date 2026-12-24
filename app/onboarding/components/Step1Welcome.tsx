"use client";

import { useState } from "react";
import { Globe, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { OrbitMark, Card, Checkbox, ErrorNote, StepFooter, focusRing } from "./ui";
import type { StepProps } from "./types";

/**
 * Step 1 — Welcome & terms.
 *
 * Nothing is persisted; the step route simply advances to step 2.
 */
export function Step1Welcome({ onSave, onBack, saving, error, authenticated }: StepProps) {
  const [agreed, setAgreed] = useState(false);

  const submit = () => {
    if (!authenticated && !agreed) return;
    onSave(1, { agreed: true });
  };

  return (
    <Card>
      {/* Brand zone — Orbit's mark in orbit, quiet and confident. */}
      <div className="mb-6 flex flex-col items-center text-center">
        <OrbitMark className="h-14 w-14" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
          Your orbit of people who get it
        </h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Orbit connects students around the world who share your interests,
          ambitions and projects. Find your people — here or elsewhere.
        </p>
        <div className="mt-5 flex items-center gap-4 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" aria-hidden="true" /> Nearby & worldwide
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" /> Private by design
          </span>
        </div>
      </div>

      {authenticated ? (
        <p className="rounded-2xl bg-muted/60 p-4 text-sm text-muted-700">
          You&apos;re already signed in — pick up where you left off.
        </p>
      ) : (
        <Checkbox checked={agreed} onChange={setAgreed}>
          I agree to Orbit&apos;s Terms of Service and am ready to build a profile
          that connects students around the world.
        </Checkbox>
      )}

      {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <StepFooter
        onBack={onBack}
        onContinue={submit}
        saving={saving}
        continueDisabled={saving || (!authenticated && !agreed)}
        hideBack
        continueLabel={authenticated ? "Continue" : "Get started"}
      />
      {!authenticated ? (
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <a
            href="/sign-in"
            className={cn("font-medium text-foreground underline underline-offset-4 hover:no-underline", focusRing, "rounded")}
          >
            Sign in
          </a>
        </p>
      ) : null}
    </Card>
  );
}
