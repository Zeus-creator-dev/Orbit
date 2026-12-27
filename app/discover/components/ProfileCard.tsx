"use client";

import { useState } from "react";
import { MapPin, Sparkles, Wrench } from "lucide-react";
import { Button } from "@/app/onboarding/components/ui";
import { cn, truncateWords } from "@/lib/utils";
import { COUNTRIES } from "@/lib/countries";

/**
 * A student exactly as `GET /api/discover` returns one — the server has
 * already applied every gate (age eligibility, blocking, discoverability,
 * visibility) and computed the shared-interest/ambition/skill sets and the
 * PRD §6 match score. This card only presents that: private fields (age
 * band, email, DOB, precise location) are not in the payload, so there is
 * nothing to hide.
 */
export interface DiscoverStudent {
  id: string;
  display_name: string | null;
  username: string | null;
  bio: string | null;
  avatar_url: string | null;
  education_stage: string | null;
  country_code: string | null;
  city_region: string | null;
  is_demo: boolean;
  interests: string[];
  ambitions: string[];
  skills: string[];
  project_title: string | null;
  shared_interests: string[];
  shared_ambitions: string[];
  shared_skills: string[];
  match_score: number | null;
  reason: string | null;
  connection: "none" | "requested" | "connected" | "requested_you";
}

const EDU_LABEL: Record<string, string> = {
  high_school: "High school",
  university: "University",
  other: "Not studying",
};

function countryName(code: string | null): string | null {
  if (!code) return null;
  return COUNTRIES.find((c) => c.code === code)?.name ?? code;
}

function initials(name: string | null): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return (parts[0][0] ?? "?") + (parts[1]?.[0] ?? "");
}

export function ProfileCard({
  student,
  busy,
  onConnect,
  onAccept,
  onMessage,
  showMatch = false,
}: {
  student: DiscoverStudent;
  /** True while this card's connect/accept request is in flight. */
  busy: boolean;
  onConnect: () => void;
  onAccept: () => void;
  /** Open a direct conversation with this student (when connected). */
  onMessage?: () => void;
  /** Show the "why recommended" line + match score (Find Your Orbit). */
  showMatch?: boolean;
}) {
  const [imgOk, setImgOk] = useState(true);
  const name = student.display_name || student.username || "Student";
  const location =
    [student.city_region, countryName(student.country_code)]
      .filter(Boolean)
      .join(", ") || null;

  const primaryAction = (() => {
    switch (student.connection) {
      case "none":
        return (
          <Button type="button" onClick={onConnect} disabled={busy} className="h-8 px-4 text-xs">
            {busy ? "Sending…" : "Connect"}
          </Button>
        );
      case "requested":
        return (
          <Button type="button" variant="secondary" disabled className="h-8 px-4 text-xs">
            Request sent
          </Button>
        );
      case "connected":
        return (
          <Button type="button" onClick={onMessage} className="h-8 px-4 text-xs">
            Chat
          </Button>
        );
      case "requested_you":
        return (
          <Button type="button" onClick={onAccept} disabled={busy} className="h-8 px-4 text-xs">
            {busy ? "Accepting…" : "Accept request"}
          </Button>
        );
    }
  })();

  const sharedSet = new Set([
    ...student.shared_interests,
    ...student.shared_ambitions,
    ...student.shared_skills,
  ]);
  const interests = student.interests.slice(0, 4);

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(36,41,35,0.04),0_8px_24px_-12px_rgba(36,41,35,0.10)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {student.avatar_url && imgOk ? (
            <img
              src={student.avatar_url}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="h-11 w-11 shrink-0 rounded-full bg-accent object-cover"
              onError={() => setImgOk(false)}
            />
          ) : (
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-foreground">
              {initials(name).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <span className="truncate">{name}</span>
              {student.is_demo ? (
                <span className="shrink-0 rounded-full border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                  Demo
                </span>
              ) : null}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-muted-foreground">
              {student.username ? <span>@{student.username}</span> : null}
              {student.education_stage ? <span>{EDU_LABEL[student.education_stage]}</span> : null}
            </div>
            {location ? (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{location}</span>
              </p>
            ) : null}
          </div>
        </div>
        {primaryAction}
      </div>

      {student.bio ? (
        <p className="mt-3 text-sm leading-relaxed text-foreground/90">
          {truncateWords(student.bio, 22)}
        </p>
      ) : null}

      {showMatch && student.reason ? (
        <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-accent/60 px-3 py-2 text-xs leading-relaxed text-foreground">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {student.reason}
            {student.match_score != null && student.match_score > 0 ? (
              <span className="ml-1 text-muted-foreground">
                {Math.round(student.match_score * 100)}% match
              </span>
            ) : null}
          </span>
        </p>
      ) : null}

      <div className="mt-3 space-y-2">
        {interests.length ? (
          <div className="flex flex-wrap gap-1.5">
            {interests.map((label) => {
              const shared = sharedSet.has(label);
              return (
                <span
                  key={label}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px]",
                    shared
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-foreground",
                  )}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-background/70" aria-hidden="true" />
                  {label}
                </span>
              );
            })}
            {student.interests.length > 4 ? (
              <span className="text-[11px] text-muted-foreground">
                +{student.interests.length - 4} more
              </span>
            ) : null}
          </div>
        ) : null}

        {student.ambitions.length ? (
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">Wants to:</span>{" "}
            {student.ambitions.slice(0, 3).join(", ")}
          </p>
        ) : null}

        {student.skills.length ? (
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">Skills:</span>{" "}
            {student.skills.slice(0, 4).join(", ")}
          </p>
        ) : null}

        {student.project_title ? (
          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Wrench className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">Project: {student.project_title}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
