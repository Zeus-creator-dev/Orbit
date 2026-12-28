"use client";

import * as React from "react";
import { cn } from "./utils";

export function Card({
  className,
  children,
}: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-5 sm:p-7 shadow-[0_1px_2px_rgba(26,30,26,0.04),0_8px_24px_-12px_rgba(26,30,26,0.10)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
}: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col space-y-1.5 sm:space-y-2", className)}>
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
}: { className?: string; children: React.ReactNode }) {
  return (
    <h3
      className={cn(
        "text-lg font-semibold tracking-tight text-ink",
        className,
      )}
    >
      {children}
    </h3>
  );
}

export function CardDescription({
  className,
  children,
}: { className?: string; children: React.ReactNode }) {
  return (
    <p
      className={cn("text-sm text-muted-foreground", className)}
    >
      {children}
    </p>
  );
}

export function CardContent({
  className,
  children,
}: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("mt-2", className)}>{children}</div>
  );
}

export function CardFooter({
  className,
  children,
}: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn("mt-5 flex items-center gap-2 border-t border-border pt-3", className)}
    >
      {children}
    </div>
  );
}