"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { accountSchema } from "@/lib/validations";

export function Step2Account({ onNext, onBack, step, isActive, isCompleted, data }: any) {
  const [formData, setFormData] = useState<{ email: string; password: string }>({
    email: "",
    password: "",
  });
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      accountSchema.parse(formData);
      onNext();
    } catch (error: any) {
      const issues = error.issues;
      if (issues && issues.length > 0) {
        const issue = issues[0];
        if (issue.path && issue.path[0] === "email") {
          setEmailError(issue.message);
        } else if (issue.path && issue.path[0] === "password") {
          setPasswordError(issue.message);
        }
      }
      if (error && !error.issues) {
        setEmailError(error.message || "Invalid input");
      } else if (error && error.issues && (!error.issues || error.issues.length === 0)) {
        setEmailError("Invalid input");
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="prose prose-md max-w-2xl">
        <h3 className="text-muted-foreground text-xs font-medium mb-1">
          Create your account
        </h3>
        <p className="text-muted-foreground">
          Enter your email and password to create your Orbit account.
        </p>
      </div>

      <form
        className="mt-6 space-y-4"
        onSubmit={handleSubmit}
      >
        <div>
          <label className="block text-sm font-medium mb-2">
            Email address
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="you@university.edu"
            className={cn(
              "block w-full rounded-md border px-3 py-2 text-base ring-offset-background transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
              emailError ? "border-red-500 text-red-600" : ""
            )}
            aria-invalid={!!emailError}
            aria-describedby={emailError ? "email-error" : undefined}
          />
          {emailError && (
            <p className="mt-1 text-xs text-red-600" id="email-error">
              {emailError}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Password
          </label>
          <input
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="••••••••"
            className={cn(
              "block w-full rounded-md border px-3 py-2 text-base ring-offset-background transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
              passwordError ? "border-red-500 text-red-600" : ""
            )}
            aria-invalid={!!passwordError}
            aria-describedby={passwordError ? "password-error" : undefined}
          />
          {passwordError && (
            <p className="mt-1 text-xs text-red-600" id="password-error">
              {passwordError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={!(formData.email && formData.password)}
          className={cn(
            "w-full py-3 rounded-md transition-colors duration-300",
            "bg-primary text-background hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            data?.isValid === false ? "opacity-50 cursor-not-allowed" : ""
          )}
          aria-label={formData.email && formData.password ? "Step 2 submitted" : "Enter email and password"}
        >
          {isCompleted ? (
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M1 6l2 2 4-4m5 15a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          ) : (
            <span className="text-muted-foreground">Step 2</span>
          )}
        </button>
      </form>
    </div>
  );
}