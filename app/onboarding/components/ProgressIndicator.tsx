"use client";

import { cn } from "@/lib/utils";

interface ProgressIndicatorProps {
  currentStep: number;
  completedSteps: number[];
  className?: string;
}

const SEGMENTS = [
  { label: "Your Account", steps: [1, 2, 3] },
  { label: "Your Profile", steps: [4, 5, 6] },
  { label: "Your Orbit", steps: [7, 8, 9] },
];

/**
 * Three-segment progress rail. Each segment shows three task dots —
 * filled when that step is saved, a ring when it is the active step —
 * with a label that highlights while its segment is in play. Progress
 * reflects completed tasks, not the current screen.
 */
export function ProgressIndicator({
  currentStep,
  completedSteps,
  className,
}: ProgressIndicatorProps) {
  const done = new Set(completedSteps);

  return (
    <nav aria-label="Onboarding progress" className={cn("w-full", className)}>
      <ol className="grid grid-cols-3 gap-3 sm:gap-5" role="list">
        {SEGMENTS.map((segment, index) => {
          const active = segment.steps.includes(currentStep);
          const filled = segment.steps.filter((s) => done.has(s)).length;
          const complete = filled === 3;
          return (
            <li key={segment.label} aria-current={active ? "step" : undefined}>
              <span
                className={cn(
                  "text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors duration-300",
                  active ? "text-foreground" : complete ? "text-muted-700" : "text-muted-foreground/60",
                )}
              >
                {index + 1}. {segment.label}
              </span>
              <div
                className="mt-2 flex items-center gap-2 sm:gap-2.5"
                role="progressbar"
                aria-valuenow={filled}
                aria-valuemin={0}
                aria-valuemax={3}
                aria-label={`${segment.label}: ${filled} of 3 complete`}
              >
                {segment.steps.map((stepNum) => {
                  const isDone = done.has(stepNum);
                  const isHere = stepNum === currentStep;
                  return (
                    <span
                      key={stepNum}
                      aria-hidden="true"
                      className={cn(
                        "h-2.5 w-2.5 rounded-full transition-all duration-500 sm:h-3 sm:w-3",
                        isDone
                          ? "scale-100 bg-foreground"
                          : isHere
                            ? "scale-125 border-2 border-foreground bg-background"
                            : "border border-muted-300 bg-background",
                      )}
                    />
                  );
                })}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
