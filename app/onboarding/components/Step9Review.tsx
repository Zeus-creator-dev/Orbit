"use client";

import { COUNTRY_OPTIONS } from "@/lib/countries";
import { cn } from "@/lib/utils";
import { Pencil } from "lucide-react";
import type { ReactNode } from "react";
import { Card, StepHeading, Button, ErrorNote } from "./ui";
import type { StepProps } from "./types";

export interface Step9ReviewProps extends StepProps {
  /** Jump back to a specific step to edit a section (4/5/6/7/8). */
  onEdit: (step: number) => void;
}

const EDU_LABEL: Record<string, string> = {
  high_school: "High school",
  university: "University",
  other: "Other / not studying",
};

function ChipList({ items }: { items: string[] }) {
  if (!items.length)
    return <span className="text-sm text-muted-foreground">None added</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((it) => (
        <span
          key={it}
          className="inline-flex items-center rounded-full bg-accent border border-border px-2.5 py-1 text-xs text-foreground"
        >
          {it}
        </span>
      ))}
    </div>
  );
}

function Section({
  title,
  onEdit,
  empty,
  children,
}: {
  title: string;
  onEdit: () => void;
  empty?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-background p-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-foreground">{title}</h3>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:text-primary"
        >
          <Pencil className="w-3 h-3" aria-hidden="true" /> Edit
        </button>
      </div>
      {empty ? (
        <p className="text-sm text-muted-foreground">Not set</p>
      ) : (
        <div className="text-sm text-foreground leading-relaxed">{children}</div>
      )}
    </section>
  );
}

/**
 * Step 9 — Review & confirm.
 *
 * Renders the caller's real saved data (fetched by the orchestrator from
 * /api/onboarding/review) so there are no placeholders. Each section links
 * back to its step. Confirming completes onboarding (route flips
 * onboarding_completed and the orchestrator navigates to /discover).
 */
export function Step9Review({
  onSave,
  onBack,
  onEdit,
  saving,
  error,
  review,
}: Step9ReviewProps) {
  const profile = review?.profile ?? null;
  const interests = review?.interests ?? [];
  const ambitions = review?.ambitions ?? [];
  const skills = review?.skills ?? [];
  const projects = review?.projects ?? [];

  const countryName = profile?.country_code
    ? COUNTRY_OPTIONS.find((c) => c.code === profile.country_code)?.name ?? profile.country_code
    : null;

  const locationLine =
    [countryName, profile?.city_region]
      .filter(Boolean)
      .join(", ") || null;

  const confirm = () => onSave(9, {});

  return (
    <Card>
      <StepHeading
        eyebrow="Your orbit"
        title="Review your profile"
        description="Look over everything before you enter Orbit. You can edit any section."
      />

      {review && !profile ? (
        <p className="text-sm text-muted-foreground">
          Couldn't load your details yet — please check the earlier steps.
        </p>
      ) : (
        <div className="space-y-3">
          <Section title="Profile" onEdit={() => onEdit(4)} empty={!profile}>
            {profile ? (
              <dl className="space-y-1.5">
                <div className="flex gap-2">
                  <dt className="w-28 shrink-0 text-muted-foreground">Name</dt>
                  <dd>{profile.display_name || "Not set"}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-28 shrink-0 text-muted-foreground">Username</dt>
                  <dd>@{profile.username || "not set"}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-28 shrink-0 text-muted-foreground">Studies</dt>
                  <dd>{profile.education_stage ? EDU_LABEL[profile.education_stage] : "Not set"}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-28 shrink-0 text-muted-foreground">Location</dt>
                  <dd>{locationLine || "Not set"}</dd>
                </div>
                {profile.bio ? (
                  <div className="flex gap-2">
                    <dt className="w-28 shrink-0 text-muted-foreground">Bio</dt>
                    <dd>{profile.bio}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
          </Section>

          <Section title="Interests" onEdit={() => onEdit(5)} empty={interests.length === 0}>
            <ChipList items={interests} />
          </Section>

          <Section title="Ambitions" onEdit={() => onEdit(6)} empty={ambitions.length === 0}>
            <ChipList items={ambitions} />
          </Section>

          <Section
            title="Skills & projects"
            onEdit={() => onEdit(7)}
            empty={skills.length === 0 && projects.length === 0}
          >
            {skills.length ? (
              <div className="mb-2">
                <p className="text-xs text-muted-foreground mb-1.5">Skills</p>
                <ChipList items={skills} />
              </div>
            ) : null}
            {projects.length ? (
              <div>
                <p className="text-xs text-muted-foreground mb-1.5">Projects</p>
                <ul className="space-y-1.5">
                  {projects.map((p) => (
                    <li key={p.id} className="text-sm">
                      <span className="font-medium">{p.title}</span>
                      {p.description ? (
                        <span className="text-muted-foreground"> — {p.description}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Section>

          <Section
            title="Discovery"
            onEdit={() => onEdit(8)}
            empty={!profile}
          >
            {profile ? (
              <div className="flex flex-wrap gap-1.5 text-xs">
                {profile.discover_local && <Pill label="Near me" />}
                {profile.discover_global && <Pill label="Around the world" />}
                {profile.discover_communities && <Pill label="Communities" />}
                {profile.discover_circles && <Pill label="Circles" />}
                <Pill
                  label={
                    profile.profile_visibility === "public" ? "Visible to everyone" : "Connections only"
                  }
                />
              </div>
            ) : null}
          </Section>
        </div>
      )}

      <div className="mt-5 rounded-xl bg-accent border border-primary/30 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          What's public
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-foreground">
          Your name, username, studies, location, bio, interests, ambitions, skills
          and projects are visible according to your discovery settings. Your age
          band and exact preferences stay private — never shown publicly.
        </p>
      </div>

      {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <div className={cn("mt-8 flex items-center justify-between gap-3")}>
        <Button variant="ghost" type="button" onClick={onBack} disabled={saving}>
          Back
        </Button>
        <Button type="button" onClick={confirm} disabled={saving || !profile}>
          {saving ? "Completing…" : "Complete onboarding"}
        </Button>
      </div>
    </Card>
  );
}

function Pill({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-background border border-border px-2.5 py-1 text-foreground">
      {label}
    </span>
  );
}
