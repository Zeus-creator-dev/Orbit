"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ageEligibilitySchema } from "@/lib/validations";

export function Step3AgeBand({ onNext, onBack, step, isActive, isCompleted, data }: any) {
  const [formData, setFormData] = useState<{ age_band: string }>({ age_band: "" });
  const [ageError, setAgeError] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      <div className="prose prose-md max-w-2xl">
        <h3 className="text-muted-foreground text-xs font-medium mb-1">
          Select your age band
        </h3>
        <p className="text-muted-foreground">
          This helps us connect you with students in compatible age groups.
        </p>
      </div>

      <form
        className="mt-6 space-y-4"
      >
        <div>
          <label className="block text-sm font-medium mb-2">
            I am between:
          </label>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFormData({ age_band: "13-15" })}
              className={cn(
                "rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                formData.age_band === "13-15"
                  ? "bg-primary text-background border-primary"
                  : "text-muted-foreground/60 border-muted-foreground hover:bg-muted hover:text-primary"
              )}
              aria-pressed={formData.age_band === "13-15"}
            >
              13 - 15
            </button>
            <button
              type="button"
              onClick={() => setFormData({ age_band: "16-17" })}
              className={cn(
                "rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                formData.age_band === "16-17"
                  ? "bg-primary text-background border-primary"
                  : "text-muted-foreground/60 border-muted-foreground hover:bg-muted hover:text-primary"
              )}
              aria-pressed={formData.age_band === "16-17"}
            >
              16 - 17
            </button>
            <button
              type="button"
              onClick={() => setFormData({ age_band: "18-20" })}
              className={cn(
                "rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                formData.age_band === "18-20"
                  ? "bg-primary text-background border-primary"
                  : "text-muted-foreground/60 border-muted-foreground hover:bg-muted hover:text-primary"
              )}
              aria-pressed={formData.age_band === "18-20"}
            >
              18 - 20
            </button>
            <button
              type="button"
              onClick={() => setFormData({ age_band: "21-25" })}
              className={cn(
                "rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                formData.age_band === "21-25"
                  ? "bg-primary text-background border-primary"
                  : "text-muted-foreground/60 border-muted-foreground hover:bg-muted hover:text-primary"
              )}
              aria-pressed={formData.age_band === "21-25"}
            >
              21 - 25
            </button>
            <button
              type="button"
              onClick={() => setFormData({ age_band: "26+" })}
              className={cn(
                "rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                formData.age_band === "26+"
                  ? "bg-primary text-background border-primary"
                  : "text-muted-foreground/60 border-muted-foreground hover:bg-muted hover:text-primary"
              )}
              aria-pressed={formData.age_band === "26+"}
            >
              26+
            </button>
          </div>

          {ageError && (
            <p className="mt-2 text-xs text-red-600">
              {ageError}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            try {
              ageEligibilitySchema.parse(formData);
              onNext();
            } catch (error) {
              setAgeError("Select your age band");
            }
          }}
          disabled={!formData.age_band}
          className={cn(
            "w-full py-3 rounded-md transition-colors duration-300",
            "bg-primary text-background hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            data?.isValid === false ? "opacity-50 cursor-not-allowed" : ""
          )}
          aria-label={formData.age_band ? "Step 3 submitted" : "Select your age band"}
        >
          {isCompleted ? (
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M1 6l2 2 4-4m5 15a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          ) : (
            <span className="text-muted-foreground">Step 3</span>
          )}
        </button>
      </form>
    </div>
  );
}