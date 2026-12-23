"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { interestsSchema } from "@/lib/validations";

export function Step5Interests({ onNext, onBack, step, isActive, isCompleted, data }: any) {
  const [formData, setFormData] = useState<{ interests: string[] }>({ interests: [] });

  // Sample interest options (UUIDs or IDs)
  const interestOptions = [
    " interest-1 ",
    " interest-2 ",
    " interest-3 ",
    " interest-4 ",
    " interest-5 ",
    " interest-6 ",
    " interest-7 ",
    " interest-8 ",
    " interest-9 ",
    " interest-10 ",
  ].map((opt) => opt.trim());

  return (
    <div className="space-y-3">
      <div className="prose prose-md max-w-2xl">
        <h3 className="text-muted-foreground text-xs font-medium mb-1">
          Choose your interests
        </h3>
        <p className="text-muted-foreground">
          Select topics you're passionate about to discover like-minded students.
        </p>
      </div>

      <form
        className="mt-6 space-y-4"
      >
        <div>
          <p className="text-sm text-muted-foreground/60 mb-4">
            Pick at least one interest
          </p>
          <div className="grid grid-cols-2 gap-3">
            {interestOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => {
                  if (formData.interests.includes(option)) {
                    setFormData({ ...formData, interests: formData.interests.filter((i) => i !== option) });
                  } else {
                    setFormData({ ...formData, interests: [...formData.interests, option] });
                  }
                }}
                className={cn(
                  "rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                  formData.interests.includes(option)
                    ? "bg-primary text-background border-primary"
                    : "text-primary hover:bg-primary/20 hover:text-primary"
                )}
                aria-pressed={formData.interests.includes(option)}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="mt-3 text-xs text-muted-foreground">
            {formData.interests.length} selected
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            try {
              interestsSchema.parse(formData);
              onNext();
            } catch (error) {
              // Schema will show error if 0 interests selected
            }
          }}
          disabled={formData.interests.length === 0}
          className={cn(
            "w-full py-3 rounded-md transition-colors duration-300",
            "bg-primary text-background hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            data?.isValid === false ? "opacity-50 cursor-not-allowed" : ""
          )}
          aria-label={formData.interests.length > 0 ? "Step 5 submitted" : "Select at least one interest"}
        >
          {isCompleted ? (
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M1 6l2 2 4-4m5 15a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          ) : (
            <span className="text-muted-foreground">Step 5</span>
          )}
        </button>
      </form>
    </div>
  );
}