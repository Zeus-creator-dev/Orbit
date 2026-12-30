"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const CardRoot = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-3xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(36,41,35,0.04),0_8px_24px_-12px_rgba(36,41,35,0.12)] sm:p-8",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);
CardRoot.displayName = "Card";

export const Card = CardRoot;

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col space-y-1.5 sm:space-y-2", className)} {...props} />
  )
);
CardHeader.displayName = "CardHeader";

export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3 ref={ref} className={cn("text-xl font-semibold tracking-tight text-foreground sm:text-2xl", className)} {...props} />
));
CardTitle.displayName = "CardTitle";

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("max-w-prose text-sm leading-relaxed text-muted-foreground", className)} {...props} />
));
CardDescription.displayName = "CardDescription";

export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("mt-2 max-w-prose text-sm leading-relaxed text-foreground", className)} {...props} />
  )
);
CardContent.displayName = "CardContent";

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("mt-6 flex items-center gap-4 border-t border-border pt-6 sm:mt-8 sm:pt-8", className)} {...props} />
  )
);
CardFooter.displayName = "CardFooter";

export type CardVariant = "default" | "elevated" | "interactive";

export const cardVariantStyles = {
  default: "border border-border bg-card shadow-[0_1px_2px_rgba(36,41,35,0.04)]",
  elevated:
    "border border-border bg-card shadow-[0_1px_2px_rgba(36,41,35,0.04),0_8px_24px_-12px_rgba(36,41,35,0.12)]",
  interactive:
    "border border-border bg-background hover:bg-accent transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
};