"use client";

import * as React from "react";
import { cn } from "./utils";

type TooltipContextValue = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const TooltipContext = React.createContext<TooltipContextValue>({
  isOpen: false,
  onOpenChange: () => {},
});

export function TooltipProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen] = React.useState(false);
  return (
    <TooltipContext.Provider value={{ isOpen, onOpenChange: setIsOpen }}>
      {children}
    </TooltipContext.Provider>
  );
}

export function TooltipTrigger({ children }: { children: React.ReactNode }) {
  const ctx = React.useContext(TooltipContext);
  return (
    <span
      onMouseEnter={() => ctx.onOpenChange(true)}
      onMouseLeave={() => ctx.onOpenChange(false)}
    >
      {children}
    </span>
  );
}

export function TooltipContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ctx = React.useContext(TooltipContext);
  if (!ctx.isOpen) return null;
  return (
    <div
      className={cn(
        "fixed z-50 px-2 py-1.5 rounded-lg border border-border bg-ink text-background text-[10px] font-medium shadow-lg pointer-events-none",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Tooltip({
  children,
  content,
}: {
  children: React.ReactNode;
  content: string;
}) {
  const [isOpen] = React.useState(false);
  return (
    <TooltipProvider>
      <TooltipTrigger>
        {children}
        {isOpen && <TooltipContent>{content}</TooltipContent>}
      </TooltipTrigger>
    </TooltipProvider>
  );
}