"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TabBarProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const TabBar = React.forwardRef<HTMLDivElement, TabBarProps>(
  ({ className, children, ...props }, ref) => (
    <nav
      ref={ref}
      className={cn(
        "fixed bottom-0 left-0 right-0 z-[50] border-t border-border bg-background/80 backdrop-blur",
        className
      )}
      {...props}
    >
      {children}
    </nav>
  )
);
TabBar.displayName = "TabBar";

export interface TabBarSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const TabBarSection = React.forwardRef<HTMLDivElement, TabBarSectionProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex items-center gap-4 px-4 py-2", className)}
      {...props}
    >
      {children}
    </div>
  )
);
TabBarSection.displayName = "TabBarSection";

export interface TabBarSectionLabelProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
  className?: string;
}

export const TabBarSectionLabel = React.forwardRef<
  HTMLHeadingElement,
  TabBarSectionLabelProps
>(({ children, className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("px-2 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground", className)}
    {...props}
  >
    {children}
  </h3>
));
TabBarSectionLabel.displayName = "TabBarSectionLabel";