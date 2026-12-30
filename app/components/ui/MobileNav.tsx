"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface MobileNavProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export const MobileNav = React.forwardRef<HTMLDivElement, MobileNavProps>(
  ({ open, onOpenChange, children }, ref) => {
    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onOpenChange(false);
      }
    };

    return (
      <>
        {open && (
          <div
            ref={ref}
            onKeyDown={handleKeyDown}
            onClick={(e) => {
              if (e.target === e.currentTarget) onOpenChange(false);
            }}
            className="fixed inset-0 z-[100] flex flex-col"
            role="dialog"
            aria-modal="true"
          >
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
            <div className="relative z-[101] flex-1 w-full border-l border-border bg-card shadow-lg">
              {children}
            </div>
          </div>
        )}
      </>
    );
  }
);
MobileNav.displayName = "MobileNav";

export interface MobileNavContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const MobileNavContent = React.forwardRef<HTMLDivElement, MobileNavContentProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col gap-4 px-6 py-8", className)}
      {...props}
    >
      {children}
    </div>
  )
);
MobileNavContent.displayName = "MobileNavContent";

export interface MobileNavTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
}

export const MobileNavTrigger = React.forwardRef<HTMLButtonElement, MobileNavTriggerProps>(
  ({ children, className, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "flex items-center gap-1 rounded-full border border-border bg-background px-3 py-2 text-sm font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
);
MobileNavTrigger.displayName = "MobileNavTrigger";