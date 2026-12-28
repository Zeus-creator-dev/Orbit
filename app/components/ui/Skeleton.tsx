"use client";

import * as React from "react";
import { cn } from "./utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "h-full w-full animate-pulse rounded-full bg-accent",
        className,
      )}
      aria-hidden="true"
    />
  );
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <span key={i} className="h-3 w-full rounded-lg bg-accent animate-pulse" aria-hidden="true" />
      ))}
    </div>
  );
}

export function SkeletonAvatar({ className }: { className?: string }) {
  return (
    <span className={cn("h-11 w-11 shrink-0 rounded-full bg-accent animate-pulse", className)} aria-hidden="true" />
  );
}

export function SkeletonBadge({ className }: { className?: string }) {
  return (
    <span className={cn("h-6 w-20 rounded-full bg-accent animate-pulse", className)} aria-hidden="true" />
  );
}