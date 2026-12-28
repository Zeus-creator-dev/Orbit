"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn, focusRing } from "./utils";

export function Chip({
  selected = false,
  onToggle,
  children,
  className,
}: {
  selected?: boolean;
  onToggle?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors",
        focusRing,
        selected
          ? "border-foreground bg-ink text-background"
          : "border-border bg-background text-ink hover:border-muted-700/40 hover:bg-accent/50",
        className,
      )}
    >
      {selected ? <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export function ChipGroup({
  value: _value,
  onChange: _onChange,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap gap-2">{children}</div>
  );
}

ChipGroup.Item = function ChipGroupItem({
  value,
  label,
  selected,
  onChange,
}: {
  value: string;
  label: string;
  selected?: boolean;
  onChange: (v: string) => void;
}) {
  const isSelected = selected ?? value === selected;
  return (
    <Chip
      selected={isSelected}
      onToggle={() => onChange(value)}
    >
      {label}
    </Chip>
  );
};