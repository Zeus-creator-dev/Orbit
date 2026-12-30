"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TopNavProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const TopNav = React.forwardRef<HTMLDivElement, TopNavProps>(
  ({ className, children, ...props }, ref) => (
    <nav
      ref={ref}
      className={cn(
        "fixed top-0 left-0 right-0 z-[50] border-b border-border bg-background/80 backdrop-blur",
        className
      )}
      {...props}
    >
      {children}
    </nav>
  )
);
TopNav.displayName = "TopNav";

export interface TopNavBrandProps extends React.HTMLAttributes<HTMLAnchorElement> {
  children: React.ReactNode;
  className?: string;
  href?: string;
}

export const TopNavBrand = React.forwardRef<HTMLAnchorElement, TopNavBrandProps>(
  ({ children, className, href, ...props }, ref) => (
    <a
      ref={ref}
      href={href}
      className={cn("flex items-center gap-2 px-3 py-2 text-lg font-semibold tracking-tight text-foreground", className)}
      {...props}
    >
      {children}
    </a>
  )
);
TopNavBrand.displayName = "TopNavBrand";

export interface TopNavLinksProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const TopNavLinks = React.forwardRef<HTMLDivElement, TopNavLinksProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex items-center gap-4 hidden md:flex", className)}
      {...props}
    >
      {children}
    </div>
  )
);
TopNavLinks.displayName = "TopNavLinks";

export interface TopNavActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const TopNavActions = React.forwardRef<HTMLDivElement, TopNavActionsProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex items-center gap-2 ml-auto md:ml-4", className)}
      {...props}
    >
      {children}
    </div>
  )
);
TopNavActions.displayName = "TopNavActions";

export interface TopNavMobileTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
}

export const TopNavMobileTrigger = React.forwardRef<HTMLButtonElement, TopNavMobileTriggerProps>(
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
TopNavMobileTrigger.displayName = "TopNavMobileTrigger";