"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, StepHeading, Button, ErrorNote } from "./ui";
import type { StepProps } from "./types";

const BANDS: Array<{ value: string; label: string; note: string }> = [
  { value: "13-15", label: "13–15", note: "Separated from adult spaces; no 16–17 or older direct messaging." },
  { value: "16-17", label: "16–17", note: "Separated from adult spaces." },
  { value: "18-20", label: "18–20", note: "Young adult spaces." },
  { value: "21-25", label: "21–25", note: "Young adult spaces." },
  { value: "26+", label: "26 and over", note: "All spaces available." },
];

/**
 * Step 3 — Age eligibility (self-declared, PRD §2).
 *
 * A coarse band, never a full date of birth. This value is stored privately on
 * the owning profile row and is excluded from every public surface (see the
 * `profiles_public` view + RLS). It is used to gate who can message / connect
 * with whom; it is enforced server-side, not by this UI.
 */
export function Step3AgeBand({ onSave, onBack, saving, error }: StepProps) {
  const [band, setBand] = useState<string | null>(null);

  const submit = () => {
    if (!band) return;
    onSave(3, { age_band: band });
  };

  return (
    <Card>
      <StepHeading
        eyebrow="Your account"
        title="Choose your age band"
        description="Orbit is for students. Your band helps us place you in age-appropriate spaces and apply safety rules. It is self-declared, kept private, and never shown publicly."
      />

      <div className="space-y-2" role="radiogroup" aria-label="Age band">
        {BANDS.map((b) => {
          const isOn = band === b.value;
          return (
            <button
              key={b.value}
              type="button"
              aria-pressed={isOn}
              onClick={() => setBand(b.value)}
              className={cn(
                "w-full text-left rounded-xl border p-3.5 transition-colors",
                isOn
                  ? "border-primary bg-accent"
                  : "border-border bg-background hover:bg-muted",
              )}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex items-center justify-center w-5 h-5 rounded-full border-2 shrink-0",
                    isOn ? "border-primary bg-primary text-background" : "border-input",
                  )}
                  aria-hidden="true"
                >
                  {isOn ? (
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : null}
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">{b.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{b.note}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        We don't ask for your exact birthday. Your band is used only to keep
        under-18 students separate from adult users and to enforce who can
        message whom. It is never displayed on your public profile.
      </p>

      {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <div className={cn("mt-8 flex items-center justify-between gap-3")}>
        <Button variant="ghost" type="button" onClick={onBack} disabled={saving}>
          Back
        </Button>
        <Button type="button" onClick={submit} disabled={saving || !band}>
          {saving ? "Saving…" : "Continue"}
        </Button>
      </div>
    </Card>
  );
}
