"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SideNavProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const SideNav = React.forwardRef<HTMLDivElement, SideNavProps>(
  ({ className, children, ...props }, ref) => (
    <aside
      ref={ref}
      className={cn(
        "fixed inset-y-0 left-0 z-[40] w-64 border-r border-border bg-card shadow-sm",
        className
      )}
      {...props}
    >
      {children}
    </aside>
  )
);
SideNav.displayName = "SideNav";

export interface SideNavHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const SideNavHeader = React.forwardRef<HTMLDivElement, SideNavHeaderProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex items-center gap-2 px-6 py-5", className)}
      {...props}
    >
      {children}
    </div>
  )
);
SideNavHeader.displayName = "SideNavHeader";

export interface SideNavContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const SideNavContent = React.forwardRef<HTMLDivElement, SideNavContentProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn("flex-1 px-4 py-4", className)} {...props}>
      {children}
    </div>
  )
);
SideNavContent.displayName = "SideNavContent";

export interface SideNavGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  label?: string;
}

export const SideNavGroup = React.forwardRef<HTMLDivElement, SideNavGroupProps>(
  ({ className, label, children, ...props }, ref) => (
    <div ref={ref} className={cn("space-y-1 px-3 mb-4", className)} {...props}>
      {label ? (
        <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </h3>
      ) : null}
      {children}
    </div>
  )
);
SideNavGroup.displayName = "SideNavGroup";

export interface SideNavItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  active?: boolean;
  disabled?: boolean;
}

export const SideNavItem = React.forwardRef<HTMLButtonElement, SideNavItemProps>(
  ({ children, className, active, disabled, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      aria-selected={active}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        disabled ? "text-muted-foreground pointer-events-none" : "text-foreground hover:bg-muted",
        active ? "bg-accent/60 text-foreground" : "bg-transparent",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
);
SideNavItem.displayName = "SideNavItem";

export interface SideNavSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const SideNavSection = React.forwardRef<HTMLDivElement, SideNavSectionProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn("space-y-1 px-3", className)} {...props}>
      {children}
    </div>
  )
);
SideNavSection.displayName = "SideNavSection";

export interface SideNavFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const SideNavFooter = React.forwardRef<HTMLDivElement, SideNavFooterProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn("px-6 py-4 border-t border-border", className)} {...props}>
      {children}
    </div>
  )
);
SideNavFooter.displayName = "SideNavFooter";