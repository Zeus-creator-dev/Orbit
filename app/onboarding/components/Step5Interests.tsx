"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, StepHeading, Button, ErrorNote } from "./ui";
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
        description="Pick the things that describe you. Search or browse by category — choose at least one."
      />

      <CatalogMultiSelect
        groups={groups}
        value={ids}
        onChange={setIds}
        placeholder="Search interests…"
      />

      {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <div className={cn("mt-8 flex items-center justify-between gap-3")}>
        <Button variant="ghost" type="button" onClick={onBack} disabled={saving}>
          Back
        </Button>
        <Button type="button" onClick={submit} disabled={saving || ids.length === 0}>
          {saving ? "Saving…" : "Continue"}
        </Button>
      </div>
    </Card>
  );
}
