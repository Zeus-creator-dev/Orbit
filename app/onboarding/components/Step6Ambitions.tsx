"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, StepHeading, Button, ErrorNote } from "./ui";
import { CatalogMultiSelect } from "./CatalogMultiSelect";
import type { StepProps } from "./types";

/**
 * Step 6 — Ambitions.
 *
 * Real catalogue UUIDs, stored relationally via user_ambitions and validated
 * server-side. At least one selection is required (ambitionsSchema min 1).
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
        description="Your ambitions help us match you with people on a similar journey. Choose at least one."
      />

      <CatalogMultiSelect
        groups={groups}
        value={ids}
        onChange={setIds}
        placeholder="Search ambitions…"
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
