"use client";

import * as React from "react";
import Link from "next/link";
import { Spinner } from "./Spinner";
import { cn, focusRing } from "./utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive";

export function Button({
  variant = "primary",
  className,
  loading,
  disabled,
  children,
  asChild,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  loading?: boolean;
  asChild?: boolean;
}) {
  const base = "inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50";
  const variants: Record<ButtonVariant, string> = {
    primary: "bg-ink text-background hover:bg-ink/90",
    secondary: "border border-border bg-background text-ink hover:bg-muted",
    ghost: "text-ink hover:bg-muted",
    destructive: "border border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive",
  };

  if (asChild) {
    const child = React.Children.only(children) as React.ReactElement;
    return React.cloneElement(child, {
      className: cn(
        base,
        variants[variant],
        className,
        child.props.className,
      ),
    });
  }

  return (
    <button
      className={cn(base, focusRing, variants[variant], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}
