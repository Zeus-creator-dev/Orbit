"use client";

import { useState } from "react";
import { MailCheck } from "lucide-react";
import {
  Card,
  StepHeading,
  Button,
  Field,
  TextInput,
  PasswordInput,
  ErrorNote,
  InfoNote,
  StepFooter,
} from "./ui";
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
  onSave,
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

  const matchError =
    confirm.length > 0 && confirm !== password ? "Passwords do not match yet." : null;

  const canSubmit =
    email.length > 0 &&
    password.length >= 6 &&
    confirm === password &&
    confirm.length > 0 &&
    !saving;

  const submit = async () => {
    setLocalError(null);
    try {
      if (registered) {
        // "Sign in to continue" on the confirm screen: establish this
        // browser's session for the just-created account.
        await onSignIn(email, password);
        return;
      }
      if (password.length < 6) {
        setLocalError("Password must be at least 6 characters.");
        return;
      }
      if (confirm !== password) {
        setLocalError("Passwords do not match.");
        return;
      }
      await onRegister(email, password);
      setRegistered(true);
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    }
  };

  if (registered) {
    return (
      <Card>
        <div className="flex flex-col items-center py-4 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-foreground">
            <MailCheck className="h-7 w-7" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold tracking-tight text-foreground">
            Check your inbox
          </h2>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
            We sent a confirmation link to{" "}
            <span className="font-medium text-foreground">{email}</span>. Open it to
            activate your account, then sign in below to continue.
          </p>
        </div>

        <div className="space-y-4">
          <Field label="Email" htmlFor="onb-email">
            <TextInput
              id="onb-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Password" htmlFor="onb-password">
            <PasswordInput
              id="onb-password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
            />
          </Field>
        </div>

        {shown ? <div className="mt-4"><ErrorNote>{shown}</ErrorNote></div> : null}

        <div className="mt-8 flex justify-end">
          <Button type="button" onClick={submit} loading={saving}>
            {saving ? "Signing in…" : "Sign in to continue"}
          </Button>
        </div>
      </Card>
    );
  }

  // Signed in but stopped at this step (e.g. came back from /sign-in):
  // nothing to fill in — just advance.
  if (authenticated && !registered) {
    return (
      <Card>
        <div className="flex flex-col items-center py-4 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-foreground">
            <MailCheck className="h-7 w-7" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold tracking-tight text-foreground">
            You&apos;re all signed in
          </h2>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Welcome back to Orbit. Jump straight to where you left off.
          </p>
        </div>

        <div className="mt-8 flex justify-end">
          <Button
            type="button"
            onClick={() => {
              setLocalError(null);
              onSave(2, {});
            }}
            loading={saving}
          >
            {saving ? "Continuing…" : "Continue"}
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <StepHeading
        eyebrow="Your account"
        title="Create your account"
        description="We'll use this email to verify you and keep your profile secure."
      />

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
        <Field label="Password" hint="At least 6 characters" htmlFor="onb-password">
          <PasswordInput
            id="onb-password"
            autoComplete={authenticated ? "current-password" : "new-password"}
            placeholder={authenticated ? "Your password" : "Create a password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        {!authenticated && (
          <Field label="Confirm password" htmlFor="onb-confirm" error={matchError}>
            <PasswordInput
              id="onb-confirm"
              autoComplete="new-password"
              placeholder="Repeat your password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </Field>
        )}
      </div>

      {!authenticated && (
        <InfoNote icon="shield" className="mt-5">
          Passwords are encrypted and never shown to other students. You&apos;ll be
          able to change it any time.
        </InfoNote>
      )}

      {shown ? <div className="mt-4"><ErrorNote>{shown}</ErrorNote></div> : null}

      <StepFooter
        onBack={onBack}
        onContinue={submit}
        saving={saving}
        continueDisabled={!canSubmit}
        continueLabel={saving ? "…" : authenticated ? "Sign in to continue" : "Register"}
      />

      {!authenticated && (
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Already joined Orbit?{" "}
          <a
            href="/sign-in"
            className="font-medium text-foreground underline underline-offset-4 hover:no-underline rounded"
          >
            Sign in instead
          </a>
        </p>
      )}
    </Card>
  );
}
