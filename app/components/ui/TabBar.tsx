"use client";

import * as React from "react";
import { cn } from "./utils";

export function TabBar({
  tabs,
  activeId,
  onSelect,
  className,
}: {
  tabs: Array<{ id: string; label: string; icon?: React.ReactNode }>;
  activeId: string;
  onSelect: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex gap-1 overflow-x-auto pb-1 -mx-1 px-1", className)} role="tablist" aria-label="Navigation tabs">
      {tabs.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={activeId === id}
          onClick={() => onSelect(id)}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
            activeId === id
              ? "bg-ink text-background border-ink"
              : "border-border text-ink hover:bg-muted",
          )}
        >
          {icon}
          {label}
        </button>
      ))}
    </div>
  );
}

export function TabBarSection({ label, children, className }: { label?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-2", className)}>
      {label ? <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p> : null}
      {children}
    </div>
  );
}

export function TabBarSectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-[10px] font-semibold uppercase tracking-wider text-muted-foreground", className)}>{children}</p>;
}