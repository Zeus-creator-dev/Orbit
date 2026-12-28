"use client";

import * as React from "react";
import { cn } from "./utils";

export function Dropdown({
  children,
}: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function DropdownTrigger({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      {React.cloneElement(React.Children.only(children) as React.ReactElement, {
        onClick: (e: React.MouseEvent) => {
          e.stopPropagation();
          setIsOpen((o) => !o);
        },
      })}
      {isOpen && (
        <DropdownContent className="absolute top-full left-0 mt-2 w-48">
          {React.Children.only(children) as React.ReactElement}
        </DropdownContent>
      )}
    </div>
  );
}

export function DropdownContent({
  children,
  className,
}: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn(
      "z-50 rounded-xl border border-border bg-card p-2 shadow-lg",
      className,
    )}>
      {children}
    </div>
  );
}

export function DropdownItem({
  children,
  className,
}: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn(
      "flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-accent cursor-pointer",
      className,
    )}>
      {children}
    </div>
  );
}

export function DropdownSeparator({ className }: { className?: string }) {
  return <div className={cn("h-px bg-border my-2", className)} />;
}

export function DropdownGroup({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("space-y-1", className)}>{children}</div>;
}

export function DropdownLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex items-center gap-2 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground", className)}>{children}</div>;
}

export function DropdownTriggerSimple({
  children,
  content,
}: {
  children: React.ReactNode;
  content: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <div className="relative inline-block" onClick={(e) => e.stopPropagation()}>
      {React.cloneElement(React.Children.only(children) as React.ReactElement, {
        onClick: () => setIsOpen((o) => !o),
      })}
      {isOpen && (
        <DropdownContent className="absolute right-0 top-full mt-2 w-48">
          {content}
        </DropdownContent>
      )}
    </div>
  );
}