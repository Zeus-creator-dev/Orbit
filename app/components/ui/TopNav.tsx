"use client";

import * as React from "react";
import Link from "next/link";
import { cn, focusRing } from "./utils";
import { BrandMark } from "@/app/onboarding/components/ui";

export function TopNav({
  className,
}: { className?: string }) {
  return (
    <nav className={cn("sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-sm", className)}>
      <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <BrandMark className="h-8 w-8" />
          </Link>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <Link href="/discover" className="text-xs font-medium text-ink hover:text-primary">
            Explore
          </Link>
          <Link href="/messages" className="text-xs font-medium text-muted-foreground hover:text-ink">
            Messages
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/onboarding?review=1" className="text-xs font-medium text-ink hover:text-primary">
            Profile
          </Link>
          <button className="text-xs font-medium text-ink hover:text-primary">
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}

export function TopNavBrand({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Link href="/" className="flex items-center gap-2">
        <BrandMark className="h-8 w-8" />
      </Link>
    </div>
  );
}

export function TopNavLinks({ children }: { children: React.ReactNode }) {
  return <div className="hidden sm:flex items-center gap-2">{children}</div>;
}

export function TopNavActions({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-2">{children}</div>;
}

export function TopNavMobileTrigger({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={cn("relative z-20", focusRing)}>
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