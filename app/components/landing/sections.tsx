"use client";

import { Compass, EyeOff, Lock, MessagesSquare, Shield, Users } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { variantStyles, sizeStyles } from "@/app/components/ui/Button";
import { Reveal } from "./Reveal";

// Plain <a> styled exactly like Button (Button renders a <button> and cannot link).
function ButtonLink({
  href,
  variant = "primary",
  size = "lg",
  children,
}: {
  href: string;
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex items-center justify-center rounded-full font-medium text-sm transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        variantStyles[variant],
        sizeStyles[size]
      )}
    >
      {children}
    </a>
  );
}

function SectionHeader({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <Reveal>
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          {eyebrow}
        </p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
        {sub ? (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {sub}
          </p>
        ) : null}
      </div>
    </Reveal>
  );
}

function CardShell({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-border bg-card p-5 sm:p-6 transition-transform duration-300 hover:-translate-y-1 hover:shadow-md",
        className
      )}
    >
      {children}
    </div>
  );
}

export function HowItWorksSection() {
  const steps = [
    {
      icon: Users,
      title: "Build your profile",
      body: "Interests, ambitions, where you are in your journey. Age-aware fields, nothing more.",
    },
    {
      icon: Compass,
      title: "Get matched",
      body: "Server-side ranking by shared interests and stage. Always age-gated.",
    },
    {
      icon: MessagesSquare,
      title: "Connect in circles",
      body: "Small interest-led groups with real-time chat. No swiping, no pressure.",
    },
  ];

  return (
    <section id="how-it-work" className="bg-background py-20 sm:py-24">
      <SectionHeader
        eyebrow="How it works"
        title="Three steps. No noise."
        sub="Orbit matches students on what they care about, not how fast they can scroll."
      />
      <ul className="mx-auto mt-10 grid w-full max-w-6xl gap-4 px-4 sm:grid-cols-3 sm:px-6">
        {steps.map((step, i) => {
          const Icon = step.icon;
          return (
            <Reveal key={step.title} delay={i * 100} as="li">
              <CardShell className="h-full">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Step {i + 1}
                </p>
                <h3 className="mt-1 text-lg font-semibold tracking-tight">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </CardShell>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}

export function WorldSection() {
  const stats = [
    { value: "60+ countries", label: "across every time zone" },
    { value: "1,200 connections", label: "illustrated for this page" },
    { value: "24h around the clock", label: "someone is always up" },
  ];

  return (
    <section id="world" className="bg-background py-20 sm:py-24">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Global by design
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Discover students across time zones.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            Orbit is built around countries, not streets. You see where people are from at a
            country level, so you can reach across time zones and cultures without ever sharing
            precise locations.
          </p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            No GPS. No map pings. Just classmates of the planet.
          </p>
        </Reveal>
        <Reveal delay={100}>
          <CardShell>
            <ul className="flex flex-col gap-4">
              {stats.map((s) => (
                <li key={s.value} className="flex flex-wrap items-end justify-between gap-4 min-w-0 border-b border-border pb-4 last:border-b-0 last:pb-0">
                  <div>
                    <p className="text-2xl font-semibold tracking-tight">{s.value}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    sample data
                  </span>
                </li>
              ))}
            </ul>
          </CardShell>
        </Reveal>
      </div>
    </section>
  );
}

export function PrivacySection() {
  const items = [
    {
      icon: Shield,
      title: "Age-aware, server-side",
      body: "Age bands are enforced on the server, not the client. A 14-year-old never sees 26+ matches.",
    },
    {
      icon: Lock,
      title: "Country only, never precise",
      body: "Location is stored at country level. We do not collect GPS or street-level data, and never will.",
    },
    {
      icon: EyeOff,
      title: "You control discoverability",
      body: "Turn off matching entirely, hide from circles, or stay read-only. Quiet is a setting, not a bug.",
    },
  ];

  return (
    <section id="privacy" className="bg-background py-20 sm:py-24">
      <SectionHeader
        eyebrow="Quiet by default"
        title="Privacy is the default, not the opt-out."
        sub="Short and honest: these are the limits, and they are on purpose."
      />
      <div className="mx-auto mt-10 grid w-full max-w-6xl gap-4 px-4 sm:grid-cols-3 sm:px-6">
        {items.map((item, i) => {
          const Icon = item.icon;
          return (
            <Reveal key={item.title} delay={i * 100}>
              <CardShell className="h-full">
                <Icon className="h-5 w-5" />
                <h3 className="mt-4 text-base font-semibold tracking-tight">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </CardShell>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export function FinalCtaSection() {
  return (
    <section className="bg-background py-20 sm:py-28">
      <Reveal>
        <div className="mx-auto w-full max-w-6xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Elsewhere starts here.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            A quieter way to meet students who care about the same things you do.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <ButtonLink href="/onboarding">Get started</ButtonLink>
            <ButtonLink href="/sign-in" variant="secondary">
              Sign in
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="w-full border-t border-border bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 sm:p-6 px-4 py-10 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <span className="text-lg font-semibold tracking-tight">Orbit</span>
          <nav className="flex items-center gap-5 text-sm">
            <a
              href="/sign-in"
              className="text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Sign in
            </a>
            <a
              href="/onboarding"
              className="text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Get started
            </a>
          </nav>
        </div>
        <p className="text-sm text-muted-foreground">
          Age-aware discovery. No precise locations, ever.
        </p>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Orbit
        </p>
      </div>
    </footer>
  );
}
