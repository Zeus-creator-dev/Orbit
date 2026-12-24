"use client";

import { useState } from "react";
import { InfoNote, OptionCard, StepHeading, Card, ErrorNote, StepFooter } from "./ui";
import type { StepProps } from "./types";

const BANDS: Array<{ value: string; label: string; note: string }> = [
  { value: "13-15", label: "13–15", note: "In student-only spaces; no direct messaging with anyone 16 or older." },
  { value: "16-17", label: "16–17", note: "In student-only spaces, separate from adult users." },
  { value: "18-20", label: "18–20", note: "Young-adult spaces, with students your age." },
  { value: "21-25", label: "21–25", note: "Young-adult spaces, with students your age." },
  { value: "26+", label: "26 and over", note: "All Orbit spaces are available to you." },
];

/**
 * Step 3 — Age eligibility (self-declared, PRD §2).
 *
 * A coarse band, never a full date of birth. This value is stored privately on
 * the owning profile row and is excluded from every public surface (see the
 * `profiles_public` view + RLS). It gates who can message / connect with whom;
 * that rule is enforced server-side, not by this UI.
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
        title="Which student are you?"
        description="Pick the band that fits you. It keeps under-18 students in safer spaces and sets who can message whom — never shown on your profile."
      />

      <div className="space-y-2.5" role="radiogroup" aria-label="Age band">
        {BANDS.map((b) => (
          <OptionCard
            key={b.value}
            selected={band === b.value}
            onSelect={() => setBand(b.value)}
            title={b.label}
            note={b.note}
          />
        ))}
      </div>

      <InfoNote icon="lock" className="mt-5">
        We don&apos;t ask for your exact birthday. Your band stays private to you,
        and it&apos;s used only to apply age-appropriate safety rules.
      </InfoNote>

      {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <StepFooter
        onBack={onBack}
        onContinue={submit}
        saving={saving}
        continueDisabled={!band}
      />
    </Card>
  );
}
