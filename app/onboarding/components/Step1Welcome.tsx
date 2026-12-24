"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, StepHeading, Button, ErrorNote } from "./ui";
import type { StepProps } from "./types";

/**
 * Step 1 — Welcome & terms.
 * Nothing is persisted; the step route simply advances to step 2.
 */
export function Step1Welcome({ onSave, onBack, saving, error, authenticated }: StepProps) {
  const [agreed, setAgreed] = useState(false);

  const submit = () => {
    if (authenticated) {
      // Returning user: just advance.
      onSave(1, { agreed: true });
      return;
    }
    // New user: confirm they accept the terms before creating an account.
    if (!agreed) return;
    onSave(1, { agreed: true });
  };

  return (
    <Card>
      <StepHeading eyebrow="Your account" title="Welcome to Orbit" description="Elsewhere starts here. Let's set up your space." />

      {authenticated ? (
        <p className="text-sm text-muted-foreground">
          You're already signed in. Pick up where you left off.
        </p>
      ) : (
        <label className="flex items-start gap-3 text-sm text-foreground cursor-pointer select-none">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-input accent-primary"
          />
          <span>
            I agree to Orbit's Terms of Service and confirm I'm ready to build a
            profile that connects students around the world.
          </span>
        </label>
      )}

      {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <div className={cn("mt-8 flex items-center justify-between gap-3")}>
        <Button variant="ghost" type="button" onClick={onBack} disabled={saving}>
          Back
        </Button>
        <Button
          type="button"
          onClick={submit}
          disabled={saving || (!authenticated && !agreed)}
        >
          {saving ? "Saving…" : authenticated ? "Continue" : "Create account"}
        </Button>
      </div>
    </Card>
  );
}
