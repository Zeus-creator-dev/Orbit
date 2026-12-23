"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ambitionsSchema } from "@/lib/validations";

export function Step6Ambitions({ onNext, onBack, step, isActive, isCompleted, data }: any) {
  const [formData, setFormData] = useState<{ ambitions: string[] }>({ ambitions: [] });

  // Sample ambition options
  const ambitionOptions = [
    " ambition-1 ",
    " ambition-2 ",
    " ambition-3 ",
    " ambition-4 ",
    " ambition-5 ",
    " ambition-6 ",
    " ambition-7 ",
    " ambition-8 ",
    " ambition-9 ",
    " ambition-10 ",
  ].map((opt) => opt.trim());

  return (
    <div className="space-y-3">
      <div className="prose prose-md max-w-2xl">
        <h3 className="text-muted-foreground text-xs font-medium mb-1">
          Share your ambitions
        </h3>
        <p className="text-muted-foreground">
          What are your goals and aspirations? Help us connect you with relevant opportunities.
        </p>
      </div>

      <form
        className="mt-6 space-y-4"
      >
        <div>
          <p className="text-sm text-muted-foreground/60 mb-4">
            Pick at least one ambition
          </p>
          <div className="grid grid-cols-2 gap-3">
            {ambitionOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => {
                  if (formData.ambitions.includes(option)) {
                    setFormData({ ...formData, ambitions: formData.ambitions.filter((a) => a !== option) });
                  } else {
                    setFormData({ ...formData, ambitions: [...formData.ambitions, option] });
                  }
                }}
                className={cn(
                  "rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                  formData.ambitions.includes(option)
                    ? "bg-primary text-background border-primary"
                    : "text-primary hover:bg-primary/20 hover:text-primary"
                )}
                aria-pressed={formData.ambitions.includes(option)}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="mt-3 text-xs text-muted-foreground">
            {formData.ambitions.length} selected
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            try {
              ambitionsSchema.parse(formData);
              onNext();
            } catch (error) {
              // Schema will show error if 0 ambitions selected
            }
          }}
          disabled={formData.ambitions.length === 0}
          className={cn(
            "w-full py-3 rounded-md transition-colors duration-300",
            "bg-primary text-background hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            data?.isValid === false ? "opacity-50 cursor-not-allowed" : ""
          )}
          aria-label={formData.ambitions.length > 0 ? "Step 6 submitted" : "Select at least one ambition"}
        >
          {isCompleted ? (
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M1 6l2 2 4-4m5 15a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          ) : (
            <span className="text-muted-foreground">Step 6</span>
          )}
        </button>
      </form>
    </div>
  );
}