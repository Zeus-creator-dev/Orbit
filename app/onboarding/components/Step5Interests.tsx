"use client";

import { useState } from "react";
import { Card, StepHeading, ErrorNote, StepFooter } from "./ui";
import { CatalogMultiSelect } from "./CatalogMultiSelect";
import type { StepProps } from "./types";

/**
 * Step 5 — Interests.
 *
 * Real catalogue UUIDs, stored relationally via user_interests. The route
 * validates each id against the interests table, so an unknown id can never be
 * persisted. At least one selection is required (interestsSchema min 1).
 */
export function Step5Interests({ onSave, onBack, saving, error, catalog }: StepProps) {
  const [ids, setIds] = useState<string[]>([]);
  const groups = catalog?.interests ?? {};

  const submit = () => {
    if (ids.length === 0) return;
    onSave(5, { interests: ids });
  };

  return (
    <Card>
      <StepHeading
        eyebrow="Your profile"
        title="What are you into?"
        description="Pick everything that describes you — it's how we find your people. Choose at least one."
      />

      <CatalogMultiSelect
        groups={groups}
        value={ids}
        onChange={setIds}
        placeholder="Search interests…"
      />

      {ids.length === 0 ? (
        <p className="mt-3 text-xs text-muted-foreground">Select at least one to continue.</p>
      ) : null}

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
