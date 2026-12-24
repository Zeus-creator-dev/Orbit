"use client";

import { ArrowRight, Compass, Globe2, MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Card, Button } from "./ui";

const ENTRY_POINTS: Array<{ icon: ReactNode; title: string; note: string }> = [
  {
    icon: <MapPin className="h-5 w-5" aria-hidden="true" />,
    title: "Around Me",
    note: "Students in your broad area who share your interests.",
  },
  {
    icon: <Globe2 className="h-5 w-5" aria-hidden="true" />,
    title: "Elsewhere",
    note: "Students from anywhere in the world, on your wavelength.",
  },
  {
    icon: <Compass className="h-5 w-5" aria-hidden="true" />,
    title: "Find Your Orbit",
    note: "A mix of people built around how you actually spend your time.",
  },
];

/**
 * Completion / first-use handoff. Shown once onboarding is done and hands the
 * student off into Orbit's three discovery entry points. It does not redesign
 * the discovery pages themselves — it only frames the way in.
 */
export function CompletionScreen({ onContinue }: { onContinue: () => void }) {
  const router = useRouter();
  const continueTo = () => (onContinue ? onContinue() : router.push("/discover"));

  return (
    <Card>
      <div className="flex flex-col items-center text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent">
          <svg viewBox="0 0 48 48" className="h-9 w-9 text-foreground" fill="none" aria-hidden="true">
            <circle cx="24" cy="24" r="16" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
            <circle cx="24" cy="24" r="4.5" fill="currentColor" />
            <circle cx="39" cy="9" r="3" fill="currentColor" opacity="0.9" />
            <path d="M18 24l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0" />
          </svg>
        </span>
        <h2 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
          Your orbit is ready
        </h2>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
          You&apos;re in. Here&apos;s where to start looking — each one is a
          different way to find your people.
        </p>
      </div>

      <div className="mt-7 space-y-2.5">
        {ENTRY_POINTS.map((ep) => (
          <div
            key={ep.title}
            className="flex items-start gap-3.5 rounded-2xl border border-border bg-background p-4"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-foreground">
              {ep.icon}
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-sm font-semibold text-foreground">{ep.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{ep.note}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <Button type="button" onClick={continueTo}>
          Enter Orbit <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}
