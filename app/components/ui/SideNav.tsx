"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "./utils";

export function SideNav({
  className,
}: { className?: string }) {
  return (
    <aside className={cn("hidden lg:flex lg:w-64 flex-col border-r border-border bg-card", className)}>
      <div className="flex flex-col gap-1.5 p-4">
        <nav className="space-y-1">
          <a href="/discover" className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-ink bg-accent">
            <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px]">D</span>
            Discover
          </a>
          <a href="/messages" className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted">
            <span className="w-5 h-5 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-[10px]">M</span>
            Messages
          </a>
          <a href="/circles" className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted">
            <span className="w-5 h-5 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-[10px]">C</span>
            Circles
          </a>
        </nav>
        <div className="mt-auto border-t border-border pt-4">
          <a href="/onboarding?review=1" className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-ink hover:bg-muted">
            Profile
          </a>
        </div>
      </div>
    </aside>
  );
}

export function SideNavHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex items-center gap-2 p-4", className)}>{children}</div>;
}
export function SideNavContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex-1 space-y-1 p-4", className)}>{children}</div>;
}
export function SideNavGroup({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1 px-3 py-2", className)}>
      <h3 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</h3>
      {children}
    </div>
  );
}
export function SideNavItem({
  active,
  href,
  children,
  className,
}: { active?: boolean; href?: string; children: React.ReactNode; className?: string }) {
  const LinkComponent = href ? React.forwardRef(function LinkComp(props: any, ref: any) {
    return React.createElement("a", { ...props, ref, href });
  }) : React.forwardRef(function DivComp(props: any, ref: any) {
    return React.createElement("button", { ...props, ref, type: "button" });
  });
  return (
    <LinkComponent
      className={cn(
        "flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors",
        active ? "bg-accent text-ink" : "text-muted-foreground hover:bg-muted",
        className,
      )}
    >
      <span className="w-5 h-5 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-[10px]">
        <ChevronRight className="h-3 w-3" />
      </span>
      {children}
    </LinkComponent>
  );
}
export function SideNavSection({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("space-y-1 px-3 py-2", className)}>{children}</div>;
}
export function SideNavFooter({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("border-t border-border pt-4 px-4", className)}>{children}</div>;
}