"use client";

import * as React from "react";
import { useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Orbit onboarding — shared UI kit.
 *
 * Design language: warm off-white ground, ink (#242923) as the confident
 * interactive fill (buttons, selected chips), muted sage reserved for
 * state (progress, focus rings, selected tints). Restrained, spacious,
 * Linear-grade calm without the cold blue.
 */

/** Consistent visible focus for every control. */
export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/* ------------------------------------------------------------------ */
/* Brand                                                               */
/* ------------------------------------------------------------------ */

/** The Orbit mark: a ring with a satellite on the path. */
export function OrbitMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("text-foreground", className)}
    >
      <circle cx="24" cy="24" r="15" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
      <circle cx="24" cy="24" r="22" stroke="currentColor" strokeWidth="1.5" opacity="0.15" />
      <circle cx="24" cy="24" r="4.5" fill="currentColor" />
      <circle cx="37.5" cy="10.5" r="3" fill="currentColor" opacity="0.9" />
    </svg>
  );
}

export function BrandMark({ withWordmark = true, className }: { withWordmark?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <OrbitMark className="h-8 w-8" />
      {withWordmark ? (
        <span className="text-lg font-semibold tracking-tight text-foreground">Orbit</span>
      ) : null}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Surfaces                                                            */
/* ------------------------------------------------------------------ */

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(36,41,35,0.04),0_8px_24px_-12px_rgba(36,41,35,0.12)] sm:p-8",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function StepHeading({
  eyebrow,
  title,
  description,
  optional,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  /** Marks the step as skippable (Step 7). */
  optional?: boolean;
}) {
  return (
    <header className="mb-6">
      <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {eyebrow}
        {optional ? (
          <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium normal-case tracking-normal text-muted-foreground">
            Optional
          </span>
        ) : null}
      </p>
      <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

export function Spinner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={cn("h-4 w-4 animate-spin", className)}>
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="2" opacity="0.25" />
      <path d="M14.5 8a6.5 6.5 0 0 0-6.5-6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost";

export function Button({
  variant = "primary",
  className,
  loading,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  /** Shows an inline spinner and disables the button. */
  loading?: boolean;
}) {
  const base = cn(
    "inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
    focusRing,
  );
  const variants: Record<ButtonVariant, string> = {
    // Ink: the confident primary action.
    primary: "bg-foreground text-background hover:bg-foreground/90",
    secondary: "border border-border bg-background text-foreground hover:bg-muted",
    ghost: "text-foreground hover:bg-muted",
  };
  return (
    <button
      className={cn(base, variants[variant], className)}
      disabled={props.disabled || loading}
      {...props}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Form primitives                                                     */
/* ------------------------------------------------------------------ */

export function Field({
  label,
  hint,
  htmlFor,
  error,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  /** Inline field-level error (text, not colour alone). */
  error?: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
          {label}
        </label>
        {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
      {error ? (
        <p className="flex items-center gap-1.5 text-xs text-destructive" role="alert">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputClass = cn(
  "w-full rounded-xl border border-input bg-background px-3.5 h-11 text-sm text-foreground",
  "placeholder:text-muted-foreground/60 transition",
  "focus:outline-none focus:border-transparent focus:ring-2 focus:ring-ring",
  "disabled:cursor-not-allowed disabled:opacity-60",
);

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { className, ...rest } = props;
  return <input className={cn(inputClass, className)} {...rest} />;
}

export function PasswordInput({
  className,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        type={show ? "text" : "password"}
        className={cn(inputClass, "pr-11", className)}
        {...rest}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className={cn(
          "absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground",
          focusRing,
        )}
      >
        {show ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { className, ...rest } = props;
  return <textarea className={cn(inputClass, "h-auto py-2.5 leading-relaxed", className)} {...rest} />;
}

export function Checkbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn("flex items-start gap-3 rounded-xl p-1 text-left -m-1 cursor-pointer", focusRing)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
          checked ? "border-foreground bg-foreground text-background" : "border-input bg-background",
        )}
      >
        {checked ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : null}
      </span>
      <span className="text-sm leading-relaxed text-foreground">{children}</span>
    </button>
  );
}

export function Select({
  className,
  children,
  ...rest
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        className={cn(inputClass, "appearance-none pr-9 cursor-pointer", className)}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Selection primitives                                                */
/* ------------------------------------------------------------------ */

/** Small selectable pill — interests / skills / projects tags. */
export function Chip({
  selected,
  onToggle,
  children,
  className,
}: {
  selected: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors",
        focusRing,
        selected
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-background text-foreground hover:border-muted-700/40 hover:bg-accent/50",
        className,
      )}
    >
      {selected ? <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

/** Large tap-target option row/card — age bands, ambitions, visibility. */
export function OptionCard({
  selected,
  onSelect,
  title,
  note,
  icon,
  className,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  note?: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors",
        focusRing,
        selected
          ? "border-foreground bg-accent/60"
          : "border-border bg-background hover:border-muted-700/40 hover:bg-accent/40",
        className,
      )}
    >
      {icon ? (
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors",
            selected ? "bg-foreground text-background" : "bg-accent text-foreground",
          )}
          aria-hidden="true"
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 pt-0.5">
        <span className="block text-sm font-semibold text-foreground">{title}</span>
        {note ? <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{note}</span> : null}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
          selected ? "border-foreground bg-foreground text-background" : "border-input bg-background",
        )}
      >
        {selected ? <Check className="h-3 w-3" strokeWidth={3.5} /> : null}
      </span>
    </button>
  );
}

export function Toggle({
  label,
  description,
  icon,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  icon?: React.ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-colors",
        focusRing,
        checked ? "border-foreground/25 bg-accent/40" : "border-border bg-background hover:bg-accent/30",
      )}
    >
      {icon ? (
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
            checked ? "bg-foreground text-background" : "bg-accent text-foreground",
          )}
          aria-hidden="true"
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-foreground">{label}</span>
        {description ? <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{description}</span> : null}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "relative h-6 w-10 shrink-0 rounded-full transition-colors",
          checked ? "bg-foreground" : "bg-muted-300",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-card shadow-sm transition-transform",
            checked ? "translate-x-[18px]" : "translate-x-0.5",
          )}
        />
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Notes & feedback                                                    */
/* ------------------------------------------------------------------ */

/** Soft callout for privacy / reassurance copy. */
export function InfoNote({
  icon,
  children,
  className,
}: {
  icon?: "lock" | "shield" | "info";
  children: React.ReactNode;
  className?: string;
}) {
  const icons = {
    lock: <Lock className="h-4 w-4" aria-hidden="true" />,
    shield: <ShieldCheck className="h-4 w-4" aria-hidden="true" />,
    info: <AlertCircle className="h-4 w-4" aria-hidden="true" />,
  };
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-2xl border border-border bg-muted/50 p-4 text-xs leading-relaxed text-muted-700",
        className,
      )}
    >
      <span className="mt-0.5 shrink-0 text-muted-foreground">{icons[icon ?? "shield"]}</span>
      <div>{children}</div>
    </div>
  );
}

/** Server / validation error banner. Text is the message, never colour alone. */
export function ErrorNote({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
    >
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step footer — one consistent Back / Skip / Continue bar            */
/* ------------------------------------------------------------------ */

export function StepFooter({
  onBack,
  onContinue,
  continueLabel = "Continue",
  saving,
  continueDisabled,
  skipLabel = "Skip for now",
  onSkip,
  hideBack,
}: {
  onBack: () => void;
  onContinue: () => void;
  continueLabel?: string;
  saving?: boolean;
  continueDisabled?: boolean;
  /** When provided, renders an explicit optional-skip affordance. */
  skipLabel?: string;
  onSkip?: () => void;
  hideBack?: boolean;
}) {
  return (
    <footer className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-5">
      {hideBack ? (
        <span />
      ) : (
        <Button variant="ghost" type="button" onClick={onBack} disabled={saving} className="px-3.5">
          Back
        </Button>
      )}
      <div className="flex items-center gap-3">
        {onSkip ? (
          <button
            type="button"
            onClick={onSkip}
            disabled={saving}
            className={cn("rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground", focusRing)}
          >
            {skipLabel}
          </button>
        ) : null}
        <Button type="button" onClick={onContinue} loading={saving} disabled={continueDisabled}>
          {continueLabel}
        </Button>
      </div>
    </footer>
  );
}
