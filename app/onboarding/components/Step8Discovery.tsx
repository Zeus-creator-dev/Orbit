"use client";

import { useState, type ReactNode } from "react";
import { Globe2, MapPin, Users, Network, Eye, EyeOff } from "lucide-react";
import {
  Card,
  StepHeading,
  ErrorNote,
  StepFooter,
  Toggle,
  InfoNote,
} from "./ui";
import { cn } from "@/lib/utils";
import type { StepProps } from "./types";

interface Prefs {
  discover_local: boolean;
  discover_global: boolean;
  profile_visibility: "public" | "connections_only";
  discover_communities: boolean;
  discover_circles: boolean;
}

function GroupLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
      {children}
    </p>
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

  const visibility = prefs.profile_visibility;

  return (
    <Card>
      <StepHeading
        eyebrow="Your orbit"
        title="How do you want to discover?"
        description="Tune where Orbit looks for people and how much of your profile is visible. You can change any of this later."
      />

      <div className="space-y-7">
        <div className="space-y-2.5">
          <GroupLabel>Where to look</GroupLabel>
          <Toggle
            icon={<MapPin className="h-4.5 w-4.5" />}
            label="Near me"
            description="Prioritise students in your broad area."
            checked={prefs.discover_local}
            onChange={(v) => set("discover_local", v)}
          />
          <Toggle
            icon={<Globe2 className="h-4.5 w-4.5" />}
            label="Around the world"
            description="Also include students from everywhere, not just your area."
            checked={prefs.discover_global}
            onChange={(v) => set("discover_global", v)}
          />
        </div>

        <div className="space-y-2.5">
          <GroupLabel>Who can see you</GroupLabel>
          <div role="radiogroup" aria-label="Profile visibility" className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <VisibilityOption
              icon={<Users className="h-4.5 w-4.5" />}
              label="Anyone on Orbit"
              description="Your public profile is visible to all eligible students."
              selected={visibility === "public"}
              onClick={() => set("profile_visibility", "public")}
            />
            <VisibilityOption
              icon={<EyeOff className="h-4.5 w-4.5" />}
              label="Connections only"
              description="Only people you've connected with can view your profile."
              selected={visibility === "connections_only"}
              onClick={() => set("profile_visibility", "connections_only")}
            />
          </div>
        </div>

        <div className="space-y-2.5">
          <GroupLabel>Explore</GroupLabel>
          <Toggle
            icon={<Network className="h-4.5 w-4.5" />}
            label="Communities"
            description="See groups you can join based on your interests."
            checked={prefs.discover_communities}
            onChange={(v) => set("discover_communities", v)}
          />
          <Toggle
            icon={<Eye className="h-4.5 w-4.5" />}
            label="Circles"
            description="Get suggestions for small circles to explore."
            checked={prefs.discover_circles}
            onChange={(v) => set("discover_circles", v)}
          />
        </div>

        <InfoNote icon="lock">
          Orbit never asks for GPS or a precise address. Location stays broad
          (country or city/region only), and your age band and exact settings
          are never shown publicly.
        </InfoNote>
      </div>

      {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <StepFooter
        onBack={onBack}
        onContinue={submit}
        saving={saving}
        continueLabel="Continue"
      />
    </Card>
  );
}

function VisibilityOption({
  icon,
  label,
  description,
  selected,
  onClick,
}: {
  icon: ReactNode;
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
        "flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        selected
          ? "border-foreground bg-accent/60"
          : "border-border bg-background hover:border-muted-700/40 hover:bg-accent/40",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors",
          selected ? "bg-foreground text-background" : "bg-accent text-foreground",
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1 pt-0.5">
        <span className="block text-sm font-semibold text-foreground">{label}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{description}</span>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "mt-1 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
          selected ? "border-foreground bg-foreground" : "border-input bg-background",
        )}
      >
        {selected ? <span className="h-1.5 w-1.5 rounded-full bg-background" /> : null}
      </span>
    </button>
  );
}
