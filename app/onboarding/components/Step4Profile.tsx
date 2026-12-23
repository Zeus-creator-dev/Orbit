"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { basicProfileSchema } from "@/lib/validations";

export function Step4Profile({ onNext, onBack, step, isActive, isCompleted, data }: any) {
  const [formData, setFormData] = useState<{
    display_name: string;
    username: string;
    education_stage?: string;
    country_code?: string;
    city_region?: string;
  }>({
    display_name: "",
    username: "",
    education_stage: "university",
  });
  const [errors, setErrors] = useState<{ display_name?: string; username?: string }>({});

  const handleSubmit = () => {
    try {
      basicProfileSchema.parse(formData);
      onNext();
    } catch (error: any) {
      const err: any = {};
      error.issues.forEach((issue: any) => {
        if (issue.path && issue.path[0]) {
          err[issue.path[0]] = issue.message;
        }
      });
      setErrors(err);
    }
  };

  return (
    <div className="space-y-3">
      <div className="prose prose-md max-w-2xl">
        <h3 className="text-muted-foreground text-xs font-medium mb-1">
          Create your profile
        </h3>
        <p className="text-muted-foreground">
          Let other students find you by sharing a bit about who you are.
        </p>
      </div>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm font-medium mb-2">
            Display name
          </label>
          <input
            value={formData.display_name}
            onChange={(e) =>
              setFormData({ ...formData, display_name: e.target.value })
            }
            placeholder="Your name"
            className={cn(
              "block w-full rounded-md border px-3 py-2 text-base ring-offset-background transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
              errors.display_name ? "border-red-500 text-red-600" : ""
            )}
            aria-invalid={!!errors.display_name}
            aria-describedby={errors.display_name ? "display-name-error" : undefined}
          />
          {errors.display_name && (
            <p className="mt-1 text-xs text-red-600" id="display-name-error">
              {errors.display_name}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Username
          </label>
          <input
            value={formData.username}
            onChange={(e) =>
              setFormData({ ...formData, username: e.target.value })
            }
            placeholder="john_doe"
            className={cn(
              "block w-full rounded-md border px-3 py-2 text-base ring-offset-background transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
              errors.username ? "border-red-500 text-red-600" : ""
            )}
            aria-invalid={!!errors.username}
            aria-describedby={errors.username ? "username-error" : undefined}
          />
          {errors.username && (
            <p className="mt-1 text-xs text-red-600" id="username-error">
              {errors.username}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Education stage
            </label>
            <select
              value={formData.education_stage ?? "university"}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  education_stage: e.target.value as
                    | "high_school"
                    | "university"
                    | "other",
                })
              }
              className={cn(
                "block w-full rounded-md border px-3 py-2 text-base ring-offset-background transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              )}
              aria-label="Education stage"
            >
              <option value="high_school">High school</option>
              <option value="university">University</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Country
            </label>
            <select
              value={formData.country_code ?? ""}
              onChange={(e) =>
                setFormData({ ...formData, country_code: e.target.value || undefined })
              }
              className={cn(
                "block w-full rounded-md border px-3 py-2 text-base ring-offset-background transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              )}
              aria-label="Country"
            >
              <option value="">Select country</option>
              <option value="US">United States</option>
              <option value="CA">Canada</option>
              <option value="GB">United Kingdom</option>
              <option value="AU">Australia</option>
              <option value="DE">Germany</option>
              <option value="JP">Japan</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            City or region
          </label>
          <input
            value={formData.city_region ?? ""}
            onChange={(e) =>
              setFormData({ ...formData, city_region: e.target.value || undefined })
            }
            placeholder="New York, London, Tokyo..."
            className={cn(
              "block w-full rounded-md border px-3 py-2 text-base ring-offset-background transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            )}
            aria-label="City or region"
          />
        </div>

        <button
          type="submit"
          disabled={
            !formData.display_name ||
            !formData.username ||
            !formData.education_stage
          }
          className={cn(
            "w-full py-3 rounded-md transition-colors duration-300",
            "bg-primary text-background hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            data?.isValid === false ? "opacity-50 cursor-not-allowed" : ""
          )}
          aria-label={formData.display_name && formData.username ? "Step 4 submitted" : "Fill in profile details"}
        >
          {isCompleted ? (
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M1 6l2 2 4-4m5 15a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          ) : (
            <span className="text-muted-foreground">Step 4</span>
          )}
        </button>
      </form>
    </div>
  );
}