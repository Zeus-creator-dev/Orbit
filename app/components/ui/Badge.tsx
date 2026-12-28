"use client";

import * as React from "react";
import { cn } from "./utils";

type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline";

export function Badge({
  variant = "default",
  className,
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  const base = cn(
    "inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors",
  );
  const variants: Record<BadgeVariant, string> = {
    default: "bg-ink text-background",
    secondary: "bg-muted text-ink",
    destructive: "border border-destructive/30 text-destructive",
    outline: "border border-border text-muted-foreground bg-background",
  };
  return (
    <span className={cn(base, variants[variant], className)}>
      {children}
    </span>
  );
}