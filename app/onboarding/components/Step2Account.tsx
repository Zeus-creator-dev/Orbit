"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, StepHeading, Button, Field, TextInput, ErrorNote } from "./ui";
import type { StepProps } from "./types";

export interface Step2AccountProps extends StepProps {
  /** Fired for a brand-new user; orchestrator posts to /api/auth/signup. */
  onRegister: (email: string, password: string) => Promise<void>;
  /** Fired for a returning user with credentials; posts to /api/auth/signin. */
  onSignIn: (email: string, password: string) => Promise<void>;
}

/**
 * Step 2 — Account.
 *
 * New users: creates the Supabase Auth account. When GoTrue has email
 * confirmation enabled, registration returns no session — the confirmation
 * email is handled entirely by Supabase's auth email hook, never by this app.
 * Returning users (session exists, e.g. resumed from another tab): sign in
 * to establish this browser's session.
 */
export function Step2Account({
  onBack,
  saving,
  error,
  authenticated,
  onRegister,
  onSignIn,
}: Step2AccountProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [registered, setRegistered] = useState(false);

  const shown = localError || error || null;
  const canSubmit =
    email.length > 0 && password.length >= 6 && confirm === password && !saving;

  const submit = async () => {
    setLocalError(null);
    if (password.length < 6) {
      setLocalError("Password must be at least 6 characters.");
      return;
    }
    if (confirm !== password) {
      setLocalError("Passwords do not match.");
      return;
    }
    try {
      if (authenticated && email && password) {
        await onSignIn(email, password);
        return; // orchestrator advances on success
      }
      await onRegister(email, password);
      setRegistered(true);
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    }
  };

  return (
    <Card>
      <StepHeading
        eyebrow="Your account"
        title="Create your account"
        description="We'll use this email to verify you and keep your profile secure."
      />

      {registered ? (
        <div className="rounded-xl bg-accent border border-primary/40 p-4 text-sm text-foreground">
          <p className="font-medium">Check your inbox</p>
          <p className="mt-1 text-muted-foreground leading-relaxed">
            We sent a confirmation link to <span className="text-foreground">{email}</span>.
            Open it to activate your account, then come back here to sign in and
            continue.
          </p>
          <button
            type="button"
            onClick={submit}
            disabled={saving}
            className="mt-3 text-sm font-medium text-foreground underline underline-offset-2 hover:no-underline"
          >
            I've confirmed — sign in to continue
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <Field label="Email" htmlFor="onb-email">
            <TextInput
              id="onb-email"
              type="email"
              autoComplete="email"
              placeholder="you@school.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Password" htmlFor="onb-password">
            <TextInput
              id="onb-password"
              type="password"
              autoComplete={authenticated ? "current-password" : "new-password"}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <Field label="Confirm password" htmlFor="onb-confirm">
            <TextInput
              id="onb-confirm"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat your password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </Field>
        </div>
      )}

      {shown ? <div className="mt-4"><ErrorNote>{shown}</ErrorNote></div> : null}

      <div className={cn("mt-8 flex items-center justify-between gap-3")}>
        <Button variant="ghost" type="button" onClick={onBack} disabled={saving}>
          Back
        </Button>
        <Button type="button" onClick={submit} disabled={!canSubmit}>
          {saving
            ? "Saving…"
            : registered
              ? "Sign in"
              : authenticated
                ? "Sign in to continue"
                : "Register"}
        </Button>
      </div>
    </Card>
  );
}
