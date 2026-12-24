"use client";

import { useState, type ReactNode } from "react";
import { Compass, GraduationCap, Hammer, Sparkles, Users, Handshake } from "lucide-react";
import { Card, StepHeading, ErrorNote, StepFooter } from "./ui";
import { CatalogMultiSelect } from "./CatalogMultiSelect";
import type { StepProps } from "./types";

/**
 * Icons per known ambition slug. Unknown/new catalogue entries fall back to a
 * neutral spark so the card grid stays full.
 */
const ICONS: Record<string, ReactNode> = {
  "make-friends": <Users className="h-5 w-5" />,
  "build-projects": <Hammer className="h-5 w-5" />,
  "learn-skills": <GraduationCap className="h-5 w-5" />,
  "explore-careers": <Compass className="h-5 w-5" />,
  "find-collaborators": <Handshake className="h-5 w-5" />,
};

/**
 * Step 6 — Ambitions.
 *
 * Real catalogue UUIDs, stored relationally via user_ambitions and validated
 * server-side. At least one selection is required (ambitionsSchema min 1).
 * Rendered as tappable option cards — intentional, not checkboxes.
 */
export function Step6Ambitions({ onSave, onBack, saving, error, catalog }: StepProps) {
  const [ids, setIds] = useState<string[]>([]);
  const groups = catalog?.ambitions ?? {};

  const submit = () => {
    if (ids.length === 0) return;
    onSave(6, { ambitions: ids });
  };

  return (
    <Card>
      <StepHeading
        eyebrow="Your profile"
        title="What are you reaching for?"
        description="Your ambitions are used to match you with students on a similar journey. Choose at least one."
      />

      <CatalogMultiSelect
        groups={groups}
        value={ids}
        onChange={setIds}
        placeholder="Search ambitions…"
        variant="cards"
        iconFor={(name) => ICONS[name] ?? <Sparkles className="h-5 w-5" />}
      />

      {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <StepFooter
        onBack={onBack}
        onContinue={submit}
        saving={saving}
        continueDisabled={saving || ids.length === 0}
        continueLabel={ids.length ? `Continue with ${ids.length} selected` : "Continue"}
      />
    </Card>
  );
}
