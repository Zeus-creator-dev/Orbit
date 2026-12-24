"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  StepHeading,
  Button,
  Field,
  TextInput,
  ErrorNote,
} from "@/app/onboarding/components/ui";
import { cn } from "@/lib/utils";

/**
 * Standalone sign-in. On success, routes the user to the correct place:
 * /discover if onboarding is already done, otherwise /onboarding to resume.
 */
export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok || json.error) {
        setError(json.error || "Sign in failed. Check your details.");
        setBusy(false);
        return;
      }
      // Decide where to land based on onboarding progress.
      const statusRes = await fetch("/api/onboarding/status", { cache: "no-store" });
      const status = (await statusRes.json()) as {
        onboardingCompleted: boolean;
        step: number | null;
      };
      router.push(status.onboardingCompleted ? "/discover" : "/onboarding");
    } catch {
      setError("Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto py-8 px-4">
      <Card>
        <StepHeading eyebrow="Orbit" title="Sign in" description="Welcome back. Sign in to continue." />

        <div className="space-y-4">
          <Field label="Email" htmlFor="signin-email">
            <TextInput
              id="signin-email"
              type="email"
              autoComplete="email"
              placeholder="you@school.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Password" htmlFor="signin-password">
            <TextInput
              id="signin-password"
              type="password"
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
        </div>

        {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

        <div className={cn("mt-8 flex items-center justify-between gap-3")}>
          <a href="/" className="text-sm font-medium text-foreground hover:text-primary">
            Home
          </a>
          <Button
            type="button"
            onClick={submit}
            disabled={busy || !email || !password}
          >
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to Orbit?{" "}
          <a href="/onboarding" className="font-medium text-foreground hover:text-primary">
            Create an account
          </a>
        </p>
      </Card>
    </div>
  );
}
