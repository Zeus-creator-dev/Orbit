"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DropdownProps {
  children: React.ReactNode;
  className?: string;
}

export interface DropdownTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
}

export interface DropdownContentProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  side?: "top" | "bottom";
  align?: "start" | "end";
}

export interface DropdownItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export interface DropdownSeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export interface DropdownGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export interface DropdownLabelProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
  className?: string;
}

export const Dropdown = React.forwardRef<HTMLDivElement, DropdownProps>(
  ({ className, children }, ref) => (
    <div ref={ref} className={cn("relative inline-block", className)}>
      {children}
    </div>
  )
);
Dropdown.displayName = "DropdownMenu";

export const DropdownTrigger = React.forwardRef<HTMLButtonElement, DropdownTriggerProps>(
  ({ children, className, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-input bg-background px-3 py-2 text-sm text-foreground transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
      {...props}
    >
      {children}
      <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
    </button>
  )
);
DropdownTrigger.displayName = "DropdownTrigger";

export const DropdownContent = React.forwardRef<HTMLDivElement, DropdownContentProps>(
  ({ className, side = "bottom", align = "start", ...props }, ref) => {
    const positionClasses = {
      bottom: "bottom-full",
      top: "top-full",
    };
    const alignClasses = {
      start: "left-0",
      end: "right-0",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "absolute z-[50] w-56 rounded-xl border border-border bg-background px-2 py-2 shadow-[0_1px_2px_rgba(36,41,35,0.04),0_24px_48px_-16px_rgba(36,41,35,0.12)] animate-step",
          positionClasses[side],
          alignClasses[align],
          className
        )}
        {...props}
      />
    );
  }
);
DropdownContent.displayName = "DropdownContent";

export const DropdownItem = React.forwardRef<HTMLButtonElement, DropdownItemProps>(
  ({ children, className, disabled, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-left transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        disabled ? "text-muted-foreground pointer-events-none" : "text-foreground hover:bg-muted hover:text-foreground",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
);
DropdownItem.displayName = "DropdownItem";

export const DropdownSeparator = React.forwardRef<HTMLDivElement, DropdownSeparatorProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("mx-2 my-1 h-px bg-border", className)} {...props} />
  )
);
DropdownSeparator.displayName = "DropdownSeparator";

export const DropdownGroup = React.forwardRef<HTMLDivElement, DropdownGroupProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn("space-y-1 px-2 py-2", className)} {...props}>
      {children}
    </div>
  )
);
DropdownGroup.displayName = "DropdownGroup";

export const DropdownLabel = React.forwardRef<HTMLHeadingElement, DropdownLabelProps>(
  ({ children, className, ...props }, ref) => (
    <h3 ref={ref} className={cn("px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground", className)} {...props}>
      {children}
    </h3>
  )
);
DropdownLabel.displayName = "DropdownLabel";