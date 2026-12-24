"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, StepHeading, Button, ErrorNote } from "./ui";
import type { StepProps } from "./types";

interface Prefs {
  discover_local: boolean;
  discover_global: boolean;
  profile_visibility: "public" | "connections_only";
  discover_communities: boolean;
  discover_circles: boolean;
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "w-full flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors",
        checked ? "border-primary bg-accent" : "border-border bg-background hover:bg-muted",
      )}
    >
      <span
        className={cn(
          "relative mt-0.5 w-9 h-5 rounded-full shrink-0 transition-colors",
          checked ? "bg-primary" : "bg-muted-300",
        )}
        aria-hidden="true"
      >
        <span
          className={cn(
            "absolute top-0.5 w-4 h-4 rounded-full bg-background transition-transform",
            checked ? "translate-x-4" : "translate-x-0.5",
          )}
        />
      </span>
      <span>
        <span className="block text-sm font-medium text-foreground">{label}</span>
        <span className="block text-xs text-muted-foreground mt-0.5">{description}</span>
      </span>
    </button>
  );
}

/**
 * Step 8 — Discovery preferences.
 *
 * All five fields are required by discoveryPreferencesSchema, so every one is
 * sent on save (with sensible defaults pre-selected). Location here is broad
 * only (country / optional city/region set in step 4) — no GPS, no live
 * location, ever.
 */
export function Step8Discovery({ onSave, onBack, saving, error }: StepProps) {
  const [prefs, setPrefs] = useState<Prefs>({
    discover_local: true,
    discover_global: true,
    profile_visibility: "public",
    discover_communities: false,
    discover_circles: false,
  });

  const set = <K extends keyof Prefs>(key: K, value: Prefs[K]) =>
    setPrefs((prev) => ({ ...prev, [key]: value }));

  const submit = () =>
    onSave(8, prefs as unknown as Record<string, unknown>);

  return (
    <Card>
      <StepHeading
        eyebrow="Your orbit"
        title="How do you want to discover?"
        description="Tune how Orbit shows people to you and how others see you. You can change these later."
      />

      <div className="space-y-4">
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Where to look
          </p>
          <Toggle
            label="Near me"
            description="Prioritise students in your country / region."
            checked={prefs.discover_local}
            onChange={(v) => set("discover_local", v)}
          />
          <Toggle
            label="Around the world"
            description="Include students from everywhere, not just your area."
            checked={prefs.discover_global}
            onChange={(v) => set("discover_global", v)}
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Who can see you
          </p>
          <div
            role="radiogroup"
            aria-label="Profile visibility"
            className="grid grid-cols-1 sm:grid-cols-2 gap-2"
          >
            <VisibilityOption
              label="Anyone on Orbit"
              description="Your public profile is visible to all students."
              selected={prefs.profile_visibility === "public"}
              onClick={() => set("profile_visibility", "public")}
            />
            <VisibilityOption
              label="Connections only"
              description="Only people you've connected with can view your profile."
              selected={prefs.profile_visibility === "connections_only"}
              onClick={() => set("profile_visibility", "connections_only")}
            />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Explore
          </p>
          <Toggle
            label="Communities"
            description="See groups you can join based on your interests."
            checked={prefs.discover_communities}
            onChange={(v) => set("discover_communities", v)}
          />
          <Toggle
            label="Circles"
            description="Get suggestions for small circles to explore."
            checked={prefs.discover_circles}
            onChange={(v) => set("discover_circles", v)}
          />
        </div>
      </div>

      {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <div className={cn("mt-8 flex items-center justify-between gap-3")}>
        <Button variant="ghost" type="button" onClick={onBack} disabled={saving}>
          Back
        </Button>
        <Button type="button" onClick={submit} disabled={saving}>
          {saving ? "Saving…" : "Continue"}
        </Button>
      </div>
    </Card>
  );
}

function VisibilityOption({
  label,
  description,
  selected,
  onClick,
}: {
  label: string;
  description: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "w-full text-left rounded-xl border p-3.5 transition-colors",
        selected ? "border-primary bg-accent" : "border-border bg-background hover:bg-muted",
      )}
    >
      <span className="block text-sm font-medium text-foreground">{label}</span>
      <span className="block text-xs text-muted-foreground mt-0.5">{description}</span>
    </button>
  );
}
