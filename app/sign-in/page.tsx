"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  StepHeading,
  Field,
  TextInput,
  PasswordInput,
  ErrorNote,
} from "@/app/onboarding/components/ui";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/app/components/ui";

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
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-8">
      <Card className="w-full max-w-md">
        <div className="flex flex-col items-center text-center py-8 sm:py-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent mb-4">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <StepHeading
            eyebrow="Orbit"
            title="Welcome back"
            description="Sign in to continue your journey."
          />
        </div>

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
            <PasswordInput
              id="signin-password"
              type="password"
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
        </div>

        {error ? (
          <div className="mt-4"><ErrorNote>{error}</ErrorNote></div>
        ) : null}

        <div className="mt-8 flex items-center justify-between gap-3">
          <a href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            Home
          </a>
          <Button
            type="button"
            onClick={submit}
            disabled={busy || !email || !password}
            className="w-auto"
          >
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          New to Orbit?{" "}
          <a
            href="/onboarding"
            className="font-medium text-foreground hover:text-primary"
          >
            Create an account
          </a>
        </p>
      </Card>
    </div>
  );
}

