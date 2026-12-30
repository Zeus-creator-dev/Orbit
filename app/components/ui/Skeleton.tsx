"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  variant?: "text" | "circle" | "rect" | "badge";
}

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, variant = "text", ...props }, ref) => {
    const base = "animate-pulse rounded-full bg-muted";

    const variantStyles: Record<string, string> = {
      text: "h-4 w-full min-w-[20%]",
      circle: "h-8 w-8",
      rect: "h-16 w-full",
      badge: "h-6 w-20",
    };

    return (
      <div
        ref={ref}
        className={cn(base, variantStyles[variant], className)}
        {...props}
      />
    );
  }
);
Skeleton.displayName = "Skeleton";

export const SkeletonText = React.forwardRef<HTMLDivElement, { className?: string; lines?: number }>(
  ({ className, lines = 3 }, ref) => (
    <div ref={ref} className={cn("flex flex-col gap-2 w-full", className)}>
      {[...Array(lines)].map((_, i) => (
        <Skeleton key={i} className={i === lines - 1 ? "w-2/3" : "w-full"} />
      ))}
    </div>
  )
);
SkeletonText.displayName = "SkeletonText";

export const SkeletonAvatar = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <Skeleton variant="circle" ref={ref} className={className} {...props} />
  )
);
SkeletonAvatar.displayName = "SkeletonAvatar";

export const SkeletonBadge = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <Skeleton variant="badge" ref={ref} className={className} {...props} />
  )
);
SkeletonBadge.displayName = "SkeletonBadge";