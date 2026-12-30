"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  className?: string;
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  className,
  icon,
  title,
  description,
  action,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-4 text-center py-20 px-6", className)}>
      {icon ? <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-muted-foreground">{icon}</div> : null}
      {title ? <h3 className="text-lg font-semibold text-foreground">{title}</h3> : null}
      {description ? <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p> : null}
      {action ? (
        <div className="flex gap-3">{action}</div>
      ) : actionLabel ? (
        <button
          type="button"
          onClick={onAction}
          className={cn(
            "inline-flex items-center gap-2 rounded-full bg-foreground text-background px-5 py-2 text-sm font-medium hover:bg-foreground/90",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            !onAction && "pointer-events-none opacity-60"
          )}
          disabled={!onAction}
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}