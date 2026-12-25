"use client";

import { COUNTRY_OPTIONS } from "@/lib/countries";
import { Pencil } from "lucide-react";
import type { ReactNode } from "react";
import {
  Card,
  StepHeading,
  ErrorNote,
  StepFooter,
  InfoNote,
  Spinner,
} from "./ui";
import type { StepProps, ReviewProfile } from "./types";

export interface Step9ReviewProps extends StepProps {
  /** Jump back to a specific step to edit a section (4/5/6/7/8). */
  onEdit: (step: number) => void;
}

const EDU_LABEL: Record<string, string> = {
  high_school: "High school",
  university: "University",
  other: "Other / not studying",
};

// Catalogue names are kebab slugs — humanize for display.
const humanize = (name: string) =>
  name
    .split(/[-_]/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");

function EditLink({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-foreground hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Pencil className="h-3 w-3" aria-hidden="true" /> {children}
    </button>
  );
}

function TagList({ items, max = 4 }: { items: string[]; max?: number }) {
  if (!items.length) return null;
  const shown = items.slice(0, max);
  const extra = items.length - shown.length;
  return (
    <div className="flex flex-wrap gap-1.5">
      {shown.map((it) => (
        <span
          key={it}
          className="inline-flex items-center rounded-full bg-accent border border-border px-2.5 py-1 text-xs text-foreground"
        >
          {humanize(it)}
        </span>
      ))}
      {extra > 0 ? (
        <span className="inline-flex items-center rounded-full border border-dashed border-input px-2.5 py-1 text-xs text-muted-foreground">
          +{extra} more
        </span>
      ) : null}
    </div>
  );
}

function Row({ label, onEdit, empty, children }: {
  label: string;
  onEdit: () => void;
  empty?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className="flex items-start justify-between gap-3 border-t border-border py-4 first:border-t-0 first:pt-0 last:pb-0">
      <div className="min-w-0 flex-1">
        <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">{label}</h3>
        {empty ? (
          <p className="mt-1.5 text-sm text-muted-foreground/70">Not set</p>
        ) : (
          <div className="mt-1.5 text-sm text-foreground leading-relaxed">{children}</div>
        )}
      </div>
      <EditLink onClick={onEdit}>Edit</EditLink>
    </section>
  );
}

/**
 * Step 9 — Review & confirm.
 *
 * Renders the caller's real saved data (fetched by the orchestrator from
 * /api/onboarding/review) as a public-profile preview, so there are no
 * placeholders. Each section links back to its step. Confirming completes
 * onboarding (route flips onboarding_completed and the orchestrator shows
 * the completion screen, then hands off to /discover).
 */
export function Step9Review({
  onSave,
  onBack,
  onEdit,
  saving,
  error,
  review,
}: Step9ReviewProps) {
  const profile: ReviewProfile | null = review?.profile ?? null;
  const interests = review?.interests ?? [];
  const ambitions = review?.ambitions ?? [];
  const skills = review?.skills ?? [];
  const projects = review?.projects ?? [];

  // `review === undefined` while the fetch is in flight; null/loaded after.
  const loaded = review !== undefined;

  const initials = profile?.display_name?.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "O";

  const countryName = profile?.country_code
    ? COUNTRY_OPTIONS.find((c) => c.code === profile.country_code)?.name ?? profile.country_code
    : null;
  const locationLine = [countryName, profile?.city_region].filter(Boolean).join(", ") || null;
  const edu = profile?.education_stage ? EDU_LABEL[profile.education_stage] : null;

  const confirm = () => onSave(9, {});

  return (
    <Card>
      <StepHeading
        eyebrow="Your orbit"
        title="Take a look at your profile"
        description="This is how eligible students will find you. Anything can still be edited."
      />

      {!loaded ? (
        <div className="flex items-center gap-3 py-10 justify-center text-sm text-muted-foreground">
          <Spinner /> Preparing your review…
        </div>
      ) : !profile ? (
        <p className="rounded-xl bg-muted/60 p-4 text-sm text-muted-700">
          We couldn&apos;t load your details yet — go back a step and try again.
        </p>
      ) : (
        <div className="space-y-5">
          {/* Public preview card — the one thing other students actually see. */}
          <div className="rounded-2xl border border-border bg-background p-5">
            <div className="flex items-center gap-4">
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent">
                <span className="absolute -inset-1.5 rounded-full border border-dashed border-primary/50" aria-hidden="true" />
                <span className="text-lg font-semibold text-foreground">{initials}</span>
              </div>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold tracking-tight text-foreground">
                  {profile.display_name || "Your name"}
                </p>
                <p className="text-sm text-muted-foreground">
                  @{profile.username || "username"}
                </p>
                {(edu || locationLine) ? (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {[edu, locationLine].filter(Boolean).join(" · ")}
                  </p>
                ) : null}
              </div>
            </div>

            {profile.bio ? (
              <p className="mt-4 text-sm leading-relaxed text-foreground/90">{profile.bio}</p>
            ) : null}

            <div className="mt-4 space-y-2.5">
              {interests.length ? (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    Interests
                  </p>
                  <TagList items={interests} />
                </div>
              ) : null}
              {ambitions.length ? (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    Ambitions
                  </p>
                  <TagList items={ambitions} />
                </div>
              ) : null}
            </div>
          </div>

          {/* Editable sections */}
          <div className="rounded-2xl border border-border bg-background p-5">
            <Row label="Profile" onEdit={() => onEdit(4)} empty={!profile}>
              <div className="space-y-1 text-sm">
                <p>
                  <span className="text-muted-foreground">Name</span>{" "}
                  {profile.display_name || "Not set"}
                </p>
                <p>
                  <span className="text-muted-foreground">Username</span>{" "}
                  @{profile.username || "not set"}
                </p>
                {(edu || locationLine) ? <p>{[edu, locationLine].filter(Boolean).join(" · ")}</p> : null}
              </div>
            </Row>

            <Row label="Skills & projects" onEdit={() => onEdit(7)} empty={skills.length === 0 && projects.length === 0}>
              <div className="space-y-2">
                {skills.length ? (
                  <TagList items={skills} />
                ) : null}
                {projects.length ? (
                  <ul className="space-y-1 text-sm">
                    {projects.map((p) => (
                      <li key={p.id}>
                        <span className="font-medium">{p.title}</span>
                        {p.description ? (
                          <span className="text-muted-foreground"> — {p.description}</span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </Row>

            <Row label="Discovery" onEdit={() => onEdit(8)}>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {profile.discover_local && <Pill label="Near me" />}
                {profile.discover_global && <Pill label="Around the world" />}
                {profile.discover_communities !== false && <Pill label="Communities" />}
                {profile.discover_circles !== false && <Pill label="Circles" />}
                <Pill
                  label={profile.profile_visibility === "public" || profile.profile_visibility === null ? "Visible to everyone" : "Connections only"}
                />
              </div>
            </Row>
          </div>

          <InfoNote icon="lock">
            Your age band and exact preferences stay private — they&apos;re never
            shown to other students.
          </InfoNote>
        </div>
      )}

      {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <StepFooter
        onBack={onBack}
        onContinue={confirm}
        saving={saving}
        continueDisabled={saving || !loaded || !profile}
        continueLabel="Complete onboarding"
      />
    </Card>
  );
}

function Pill({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-background px-2.5 py-1 text-xs text-foreground">
      {label}
    </span>
  );
}

