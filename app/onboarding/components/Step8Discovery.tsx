"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { discoveryPreferencesSchema } from "@/lib/validations";

export function Step8Discovery({ onNext, onBack, step, isActive, isCompleted, data }: any) {
  const [formData, setFormData] = useState<{ discover_local: boolean; discover_global: boolean }>({
    discover_local: true,
    discover_global: false,
  });

  return (
    <div className="space-y-3">
      <div className="prose prose-md max-w-2xl">
        <h3 className="text-muted-foreground text-xs font-medium mb-1">
          Set discovery preferences
        </h3>
        <p className="text-muted-foreground">
          Choose where you'd like to discover other students.
        </p>
      </div>

      <form className="mt-6 space-y-4">
        <div>
          <p className="text-sm text-muted-foreground/60 mb-4">
            Where can other students find you?
          </p>

          <div className="space-y-3">
            <label
              className={cn(
                "flex items-start items-center gap-3 cursor-pointer select-none",
                "group"
              )}
            >
              <input
                type="radio"
                value="local"
                checked={formData.discover_local}
                onChange={() => setFormData({ ...formData, discover_local: true, discover_global: false })}
                className="w-4 h-4 rounded border-flex flex-shrink-0 cursor-pointer"
              />
              <div className="flex-1">
                <p className="text-sm font-medium">Local students</p>
                <p className="text-xs text-muted-foreground/60">
                  Students near your location
                </p>
              </div>
            </label>

            <label
              className={cn(
                "flex items-start items-center gap-3 cursor-pointer select-none",
                "group"
              )}
            >
              <input
                type="radio"
                value="global"
                checked={formData.discover_global}
                onChange={() => setFormData({ ...formData, discover_local: false, discover_global: true })}
                className="w-4 h-4 rounded border-flex flex-shrink-0 cursor-pointer"
              />
              <div className="flex-1">
                <p className="text-sm font-medium">Global students</p>
                <p className="text-xs text-muted-foreground/60">
                  Students worldwide
                </p>
              </div>
            </label>
          </div>

          {formData.discover_local && formData.discover_global && (
            <p className="text-xs text-primary">
              You've selected both local and global discovery
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            try {
              discoveryPreferencesSchema.parse(formData);
              onNext();
            } catch (error) {
              // Schema validation
            }
          }}
          disabled={!formData.discover_local && !formData.discover_global}
          className={cn(
            "w-full py-3 rounded-md transition-colors duration-300",
            "bg-primary text-background hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            data?.isValid === false ? "opacity-50 cursor-not-allowed" : ""
          )}
          aria-label={formData.discover_local || formData.discover_global ? "Step 8 submitted" : "Select discovery preferences"}
        >
          {isCompleted ? (
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M1 6l2 2 4-4m5 15a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          ) : (
            <span className="text-muted-foreground">Step 8</span>
          )}
        </button>
      </form>
    </div>
  );
}