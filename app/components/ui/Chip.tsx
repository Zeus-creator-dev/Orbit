"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
  selected?: boolean;
  onToggle?: () => void;
  size?: "sm" | "md";
  check?: boolean;
}

export const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(
  ({ className, selected, onToggle, size = "md", check = true, ...props }, ref) => {
    const sizeStyles = {
      sm: "min-h-7 px-2 text-[10px]",
      md: "min-h-9 px-3 text-sm",
    };

    const styles = selected
      ? "border-foreground bg-foreground text-background hover:bg-foreground/90"
      : "border-border bg-background text-foreground hover:bg-accent/50 hover:border-muted-700/40";

    return (
      <button
        type="button"
        ref={ref}
        aria-pressed={selected}
        onClick={onToggle}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-3 text-center transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:pointer-events-none disabled:opacity-60",
          sizeStyles[size],
          styles,
          className
        )}
        {...props}
      >
        {selected && check ? <Check className="h-3 w-3 stroke-[2px]" strokeWidth={3} aria-hidden="true" /> : null}
        {props.children}
      </button>
    );
  }
);
Chip.displayName = "Chip";

export interface ChipGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const ChipGroup = React.forwardRef<HTMLDivElement, ChipGroupProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-wrap gap-2", className)}
      {...props}
    >
      {children}
    </div>
  )
);
ChipGroup.displayName = "ChipGroup";