"use client";

import { useEffect, useState } from "react";
import { InfoNote } from "@/app/onboarding/components/ui";
import { cn } from "@/lib/utils";
import { COUNTRIES } from "@/lib/countries";
import type { CountryStat } from "@/app/api/elsewhere/route";
import type { Circle } from "@/app/discover/page";
import { ProfileCard, type DiscoverStudent } from "./ProfileCard";

type PanelTab = "people" | "communities" | "circles";

export interface ElsewherePanelProps {
  country: CountryStat | null;
  students: DiscoverStudent[];
  onConnect: (id: string) => void;
  onAccept: (id: string) => void;
  pending: Set<string>;
}

/**
 * The country exploration panel (PRD §7.4, ELSE-02/04): aggregate activity
 * statistics plus the People / Communities / Circles tabs.
 *
 * - People: the gated, capped list the server already computed for the
 *   selected country (age eligibility, blocking, discoverability all
 *   applied upstream in /api/discover). No exact locations — the cards
 *   show only what the discover payload carries.
 * - Communities: no communities table exists yet (schema + Global
 *   Constraints): a restrained note, no fake counts.
 * - Circles: the seeded global circles (browse-only here; joining happens
 *   in the Circles tab of the Discover hub, keeping one join flow).
 */
export function ElsewherePanel({ country, students, onConnect, onAccept, pending }: ElsewherePanelProps) {
  const [tab, setTab] = useState<PanelTab>("people");
  const [circles, setCircles] = useState<Circle[]>([]);
  const [circlesLoading, setCirclesLoading] = useState(false);

  // Circles are global, so load them once when the panel is visible.
  useEffect(() => {
    if (tab !== "circles") return;
    setCirclesLoading(true);
    fetch("/api/circles", { cache: "no-store" })
      .then(async (r) => (r.ok ? ((await r.json()) as { circles?: Circle[] }) : { circles: [] }))
      .then((j) => setCircles(j.circles ?? []))
      .catch(() => setCircles([]))
      .finally(() => setCirclesLoading(false));
  }, [tab]);

  const tabs: Array<{ id: PanelTab; label: string }> = [
    { id: "people", label: "People" },
    { id: "communities", label: "Communities" },
    { id: "circles", label: "Circles" },
  ];

  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">
            {country ? countryName(country) : "Around the world"}
          </p>
          {country ? (
            <p className="mt-0.5 text-xs text-muted-foreground">{aggregateLine(country)}</p>
          ) : (
            <p className="mt-0.5 text-xs text-muted-foreground">Pick a country on the globe to explore.</p>
          )}
        </div>
        <div className="flex shrink-0 gap-1" role="tablist" aria-label="Country exploration">
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                tab === id
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 max-h-[480px] overflow-y-auto pr-1">
        {tab === "people" ? (
          <div className="space-y-3">
            {country?.kind === "hidden" ? (
              <InfoNote icon="lock">
                There aren't many Orbiters here yet — counts are hidden to
                protect small groups.
              </InfoNote>
            ) : null}

            {students.length === 0 ? (
              <p className="py-4 text-xs text-muted-foreground">
                No discoverable students in this area yet. Students appear
                here once they finish onboarding, confirm their email and
                allow global discovery.
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {students.map((s) => (
                  <ProfileCard
                    key={s.id}
                    student={s}
                    busy={pending.has(s.id)}
                    onConnect={() => onConnect(s.id)}
                    onAccept={() => onAccept(s.id)}
                    showMatch
                  />
                ))}
              </div>
            )}
          </div>
        ) : null}

        {tab === "communities" ? (
          <InfoNote icon="info">
            Communities launch after circles. Explore the circles in the
            meantime.
          </InfoNote>
        ) : null}

        {tab === "circles" ? (
          circlesLoading ? (
            <p className="py-4 text-xs text-muted-foreground text-center">Loading circles…</p>
          ) : circles.length === 0 ? (
            <p className="py-4 text-xs text-muted-foreground">No circles yet.</p>
          ) : (
            <div className="space-y-2.5">
              {circles.map((c) => (
                <div key={c.id} className="rounded-xl border border-border bg-card p-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground">{c.topic}</p>
                    {c.description ? (
                      <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{c.description}</p>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    {c.member_count}/{c.member_limit} members ·{" "}
                    {c.age_eligibility === "under_18"
                      ? "For students under 18"
                      : c.age_eligibility === "adults_only"
                        ? "For students 18+"
                        : "All ages"}
                  </p>
                </div>
              ))}
            </div>
          )
        ) : null}
      </div>
    </div>
  );
}

function countryName(country: CountryStat): string {
  // Use Intl.DisplayNames to resolve the full country name from the ISO code.
  // This avoids maintaining a large hardcoded list and covers all countries.
  try {
    const displayNames = new Intl.DisplayNames(["en"], { type: "region" });
    return displayNames.of(country.code) ?? country.code;
  } catch {
    return COUNTRIES.find((c) => c.code === country.code)?.name ?? country.code;
  }
}

/** One-line aggregate status under the panel title (PRD §8 display labels). */
function aggregateLine(country: CountryStat): string {
  switch (country.kind) {
    case "hidden":
      return "Small community here — counts are kept private.";
    case "active":
      return `${country.label} Orbiter activity in this area.`;
    case "rounded":
      return `Around ${country.label} Orbiters active in this area.`;
  }
}
