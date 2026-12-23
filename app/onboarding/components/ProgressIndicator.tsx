"use client";

import { useMemo } from "react";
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

export function ProgressIndicator({
  currentStep,
  completedSteps,
  className,
}: ProgressIndicatorProps) {
  const segmentProgress = useMemo(() => {
    return SEGMENTS.map((segment) => {
      const completedInSegment = segment.steps.filter((s) =>
        completedSteps.includes(s)
      ).length;
      const isCurrentSegment = segment.steps.includes(currentStep);
      const isComplete = completedInSegment === 3;
      const progress = completedInSegment / 3;
      return {
        ...segment,
        completedInSegment,
        isCurrentSegment,
        isComplete,
        progress,
      };
    });
  }, [currentStep, completedSteps]);

  return (
    <nav
      className={cn(
        "w-full max-w-md mx-auto mb-8",
        className
      )}
      aria-label="Onboarding progress"
    >
      <ol className="flex items-center justify-between" role="list">
        {segmentProgress.map((segment, index) => (
          <li key={segment.label} className="flex flex-col items-center relative">
            {/* Segment label */}
            <span
              className={cn(
                "text-xs font-medium mb-2 transition-colors duration-300",
                segment.isCurrentSegment || segment.isComplete
                  ? "text-primary"
                  : "text-muted-foreground/60"
              )}
            >
              {segment.label}
            </span>

            {/* Segment progress bar */}
            <div className="relative w-32 h-2 rounded-full bg-muted">
              {/* Completed portion */}
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500 ease-out",
                  "bg-primary"
                )}
                style={{ width: `${segment.progress * 100}%` }}
                role="progressbar"
                aria-valuenow={Math.round(segment.progress * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${segment.label} progress`}
              />
            </div>

            {/* Step markers */}
            <div className="flex items-center justify-between w-32 mt-2">
              {segment.steps.map((stepNum) => {
                const isCompleted = completedSteps.includes(stepNum);
                const isCurrent = stepNum === currentStep;
                return (
                  <button
                    key={stepNum}
                    type="button"
                    disabled={!isCompleted && stepNum !== currentStep}
                    className={cn(
                      "relative w-6 h-6 rounded-full border-2 transition-all duration-300 flex items-center justify-center",
                      isCompleted
                        ? "bg-primary border-primary text-background"
                        : isCurrent
                        ? "border-primary bg-background text-primary"
                        : "border-muted-foreground/30 bg-background text-muted-foreground/30"
                    )}
                    aria-label={isCompleted ? `Step ${stepNum} completed` : `Step ${stepNum}`}
                    aria-current={isCurrent ? "step" : undefined}
                  >
                    {isCompleted ? (
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={3}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    ) : (
                      <span className="text-xs font-medium">{stepNum}</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Connector line between segments */}
            {index < SEGMENTS.length - 1 && (
              <div
                className={cn(
                  "absolute top-[calc(50%-1px)] left-[calc(100%+4px)] w-[calc(100%-72px)] h-px transition-colors duration-300",
                  segment.isComplete ? "bg-primary" : "bg-muted"
                )}
                aria-hidden="true"
              />
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}