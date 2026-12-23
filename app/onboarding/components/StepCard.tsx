"use client";

import { useState } from "react";
import { ProgressIndicator } from "./ProgressIndicator";
import { cn } from "@/lib/utils";

interface StepCardProps {
  step: number;
  isActive: boolean;
  isCompleted: boolean;
  onNext: () => void;
  onBack: () => void;
  data: any;
  className?: string;
  children?: React.ReactNode;
}

export function StepCard({
  step,
  isActive,
  isCompleted,
  onNext,
  onBack,
  data,
  className,
  children,
}: StepCardProps) {
  const isNextEnabled = isActive && (isCompleted || data?.isValid !== false);
  const buttonClass = cn(
    "w-full py-3 rounded-md transition-colors duration-300",
    isNextEnabled
      ? "bg-primary text-background hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      : "bg-muted text-background hover:bg-mute-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
  );

  const handleClick = () => {
    if (isNextEnabled) {
      onNext();
    } else if (isActive && !isCompleted) {
      // Go back if not completed
      onBack();
    }
  };

  const stepLabels: Record<number, string> = {
    1: "Welcome to Orbit",
    2: "Create your account",
    3: "Select your age band",
    4: "Create your profile",
    5: "Choose your interests",
    6: "Share your ambitions",
    7: "Add skills and projects",
    8: "Set discovery preferences",
    9: "Review your profile",
    10: "Complete onboarding",
  };

  const label = stepLabels[step] || ("Step " + step);

  return (
    <div className={cn(
      "bg-background rounded-lg shadow-sm border border-muted-300 dark:border-muted-700",
      className,
      "p-6"
    )}>
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center">
          <div className="text-muted-foreground text-xs font-medium">
            Step {step}
          </div>
          <div className="text-muted-foreground text-xs font-medium ml-2">
            {isCompleted ? "Completed" : "In Progress"}
          </div>
        </div>

        <button
          type="button"
          onClick={handleClick}
          disabled={!isNextEnabled}
          className={cn(
            "flex items-center justify-center w-full",
            buttonClass,
            "hover:bg-primary/90",
            "disabled:opacity-50"
          )}
          aria-label={isCompleted ? "Step " + step + " completed" : "Step " + step + " " + (isActive ? "active" : "inactive")}
        >
          {isCompleted ? (
            <svg
              className="w-5 h-5 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M1 6l2 2 4-4m5 15a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          ) : (
            <span className="text-muted-foreground">{step}</span>
          )}
        </button>
      </div>

      <div className="space-y-3">
        <div className="prose prose-md max-w-2xl">
          <h3 className="text-muted-foreground text-xs font-medium mb-1">
            {stepLabels[step] || label}
          </h3>
          <p className="text-muted-foreground">
            {data?.description || `Step ${step} description`}
          </p>
        </div>
      </div>
    </div>
  );
}