"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TooltipProps {
  children: React.ReactNode;
  content: string;
  className?: string;
  side?: "top" | "right" | "bottom" | "left";
  delay?: number;
}

export const Tooltip = React.forwardRef<
  HTMLDivElement,
  TooltipProps & React.HTMLAttributes<HTMLDivElement>
>(({ children, content, className, side = "top", delay = 100, ...props }, ref) => {
  const [open, setOpen] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const sideStyles: Record<string, string> = {
    top: "-bottom-8 left-1/2 -translate-x-1/2 mb-2",
    right: "-left-8 top-1/2 -translate-y-1/2 ml-2",
    bottom: "-top-8 left-1/2 -translate-x-1/2 mt-2",
    left: "-right-8 top-1/2 -translate-y-1/2 mr-2",
  };

  const arrowStyles: Record<string, string> = {
    top: "bottom-[-6px] left-1/2 -translate-x-1/2 rotate-180",
    right: "left-[-6px] top-1/2 -translate-y-1/2 rotate-270",
    bottom: "top-[-6px] left-1/2 -translate-x-1/2",
    left: "right-[-6px] top-1/2 -translate-y-1/2 rotate-90",
  };

  const handleMouseEnter = () => {
    timerRef.current = setTimeout(() => setOpen(true), delay);
  };

  const handleMouseLeave = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setOpen(false);
  };

  const arrow = sideStyles[side];
  const arrowStyle = arrowStyles[side];

  return (
    <div
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn("relative inline-block", className)}
      {...props}
    >
      {children}
      {open && (
        <div
          className={cn(
            "absolute z-[50] max-w-xs rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground shadow-[0_1px_2px_rgba(36,41,35,0.04),0_8px_24px_-12px_rgba(36,41,35,0.12)] animate-fade",
            arrow
          )}
          role="tooltip"
        >
          {content}
          <div className={cn("absolute h-3 w-3 bg-background rotate-45 border-t border-l border-border", arrowStyle)} />
        </div>
      )}
    </div>
  );
});
Tooltip.displayName = "Tooltip";

export interface TooltipTriggerProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
}

export const TooltipTrigger = React.forwardRef<HTMLSpanElement, TooltipTriggerProps>(
  ({ children, ...props }, ref) => <span ref={ref} {...props}>{children}</span>
);
TooltipTrigger.displayName = "TooltipTrigger";

export interface TooltipContentProps extends React.HTMLAttributes<HTMLDivElement> {
  side?: "top" | "right" | "bottom" | "left";
  className?: string;
}

export const TooltipContent = React.forwardRef<HTMLDivElement, TooltipContentProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("relative", className)} {...props} />
  )
);
TooltipContent.displayName = "TooltipContent";

export interface TooltipProviderProps {
  children: React.ReactNode;
}

export const TooltipProvider: React.FC<TooltipProviderProps> = ({ children }) => <>{children}</>;
TooltipProvider.displayName = "TooltipProvider";