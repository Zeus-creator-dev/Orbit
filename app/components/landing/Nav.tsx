"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "How it works", href: "#how-it-work" },
  { label: "Around the world", href: "#world" },
  { label: "Privacy", href: "#privacy" },
];

/**
 * Fixed landing nav. The whole page is light, so text is always charcoal;
 * a light backdrop with blur is gained once the page scrolls.
 */
export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const onChange = () => { if (mq.matches) setOpen(false); };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = scrolled || open;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        solid ? "border-b border-border bg-background/85 backdrop-blur-md" : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <a
          href="#"
          className={cn(
            "flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground transition-colors hover:text-foreground/70",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          )}
        >
          <span
            aria-hidden="true"
            className="inline-block h-5 w-5 rounded-full border border-foreground/70"
          />
          Orbit
        </a>

        <nav aria-label="Landing" className="hidden items-center gap-1 sm:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {l.label}
            </a>
          ))}
          <div className="ml-2 flex items-center gap-2">
            <a
              href="/sign-in"
              className="rounded-full px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Sign in
            </a>
            <a
              href="/onboarding"
              className={cn(
                "rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background",
                "transition-transform hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
              )}
            >
              Get started
            </a>
          </div>
        </nav>

        {/* Mobile trigger */}
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:hidden"
          )}
        >
          <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true">
            {open ? (
              <path fill="currentColor" d="M6 6l8 8m0-8l-8 8" />
            ) : (
              <path fill="currentColor" d="M2 6h16v1.8H2zm0 4.6h16v1.8H2zm0 4.6h16v1.8H2z" />
            )}
          </svg>
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </div>

      {/* Mobile menu */}
      {open ? (
        <div id="mobile-menu" className="border-t border-border bg-background px-4 pb-5 pt-3 sm:hidden">
          <div className="flex flex-col">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {l.label}
              </a>
            ))}
            <div className="mt-3 flex gap-2 border-t border-border pt-4">
              <a
                href="/sign-in"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-full border border-border px-4 py-2.5 text-center text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Sign in
              </a>
              <a
                href="/onboarding"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-full bg-foreground px-4 py-2.5 text-center text-xs font-semibold text-background hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Get started
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
