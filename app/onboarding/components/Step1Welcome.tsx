"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { onboardingStepSchema } from "@/lib/validations";
import { z } from "zod";

export function Step1Welcome({ onNext, onBack, step, isActive, isCompleted, data }: any) {
  const [formData, setFormData] = useState<{ agreed: boolean }>({ agreed: false });

  const handleAgree = () => {
    setFormData({ agreed: true });
  };

  const handleDisagree = () => {
    setFormData({ agreed: false });
  };

  return (
    <div className="space-y-3">
      <div className="prose prose-md max-w-2xl">
        <h3 className="text-muted-foreground text-xs font-medium mb-1">
          Welcome to Orbit
        </h3>
        <p className="text-muted-foreground">
          Create a free account to discover students with shared interests and projects.
        </p>
      </div>

      <form
        className="mt-6 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          try {
            onboardingStepSchema.parse({
              step: 1,
              data: formData,
            });
            onNext();
          } catch (error) {
            console.error("Validation error", error);
          }
        }}
      >
        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.agreed}
              onChange={handleAgree}
              className="border rounded w-4 h-4 cursor-pointer"
            />{" "}
            I agree to the Terms of Service and Privacy Policy
          </label>
          <p className="text-xs text-muted-foreground/60">
            By checking this box, you agree to our <a href="#" className="text-primary hover:underline">Terms of Service</a> and <a href="#" className="text-primary hover:underline">Privacy Policy</a>.
          </p>
        </div>

        <button
          type="submit"
          disabled={!formData.agreed}
          className={cn(
            "w-full py-3 rounded-md transition-colors duration-300",
            "bg-primary text-background hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            data?.isValid === false
              ? "opacity-50 cursor-not-allowed"
              : ""
          )}
          aria-label={formData.agreed ? "Step 1 submitted" : "Please agree to continue"}
        >
          {isCompleted ? (
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M1 6l2 2 4-4m5 15a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          ) : (
            <span className="text-muted-foreground">Step 1</span>
          )}
        </button>
      </form>
    </div>
  );
}