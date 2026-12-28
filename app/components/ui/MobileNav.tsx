"use client";

import * as React from "react";
import Link from "next/link";
import { cn, focusRing } from "./utils";

export function MobileNav({
  isOpen,
  onClose,
}: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;
  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex flex-col bg-card border-l border-border shadow-xl animate-fade",
        "transform transition-transform duration-300 translate-x-full sm:translate-x-0",
      )}
    >
      <div className="flex items-center justify-between px-4 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-lg font-semibold tracking-tight text-ink">Orbit</span>
          </Link>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={cn("rounded-full p-1 text-muted-foreground hover:bg-muted", focusRing)}
          aria-label="Close menu"
        >
          <span className="sr-only">Close menu</span>
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        <a href="/discover" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-ink bg-accent">
          Explore
        </a>
        <a href="/messages" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted">
          Messages
        </a>
        <a href="/circles" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted">
          Circles
        </a>
        <a href="/onboarding?review=1" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted">
          Profile
        </a>
      </nav>
      <div className="border-t border-border p-4">
        <button type="button" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/5">
          Sign out
        </button>
      </div>
    </div>
  );
}

export function MobileNavContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("space-y-1 p-4", className)}>{children}</div>;
}
export function MobileNavTrigger({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={cn("relative", focusRing)}>
      <span className="sr-only">Open main menu</span>
      <div className="relative z-10 inline-block">
        <div className="flex h-6 w-6 flex-col items-center gap-1.5 rounded-lg p-1.5">
          <span className="block h-0.5 w-4 bg-ink transition-all"></span>
          <span className="block h-0.5 w-4 bg-ink transition-all"></span>
          <span className="block h-0.5 w-4 bg-ink transition-all"></span>
        </div>
      </div>
    </button>
  );
}