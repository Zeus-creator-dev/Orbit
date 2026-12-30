"use client";

import { useRef } from "react";
import { OrbitGlobe, type OrbitGlobeHandle } from "./OrbitGlobe";

/**
 * The hero: a warm, light stage with the outlined 3D globe as the
 * centrepiece and a staggered headline entrance. Continents are off-white
 * with charcoal outlines and charcoal connection lines — clean, Apple-style
 * restraint. No city labels, no floating chips, no scroll-cue clutter.
 */
export function Hero() {
  const globeRef = useRef<OrbitGlobeHandle>(null);

  return (
    <section className="relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden bg-background">
      {/* Top spacing for the fixed nav */}
      <div className="h-16" aria-hidden="true" />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
        <div className="relative flex w-full flex-col items-center text-center">
          {/* Staggered headline block */}
          <div className="relative z-10 max-w-2xl">
            <p
              className="hero-rise text-xs font-semibold uppercase tracking-[0.24em] text-primary-foreground"
              style={{ ["--hero-delay" as string]: "0ms" }}
            >
              A new way to find your people
            </p>
            <h1
              className="hero-rise mt-4 text-4xl font-semibold leading-[1.05] tracking-tight text-foreground sm:text-6xl"
              style={{ ["--hero-delay" as string]: "120ms" }}
            >
              Elsewhere
              <span className="block bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
                starts here.
              </span>
            </h1>
            <p
              className="hero-rise mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base"
              style={{ ["--hero-delay" as string]: "260ms" }}
            >
              Orbit connects curious students across the planet — match on shared
              interests and ambitions, and make real friends on the other side of
              the world. No GPS, no pressure. Just the wide open world.
            </p>

            {/* CTAs */}
            <div
              className="hero-rise mt-8 flex flex-wrap items-center justify-center gap-3"
              style={{ ["--hero-delay" as string]: "400ms" }}
            >
              <a
                href="/onboarding"
                className="group inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-transform duration-200 hover:scale-[1.03] hover:bg-foreground/90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Get started
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </a>
              <a
                href="/sign-in"
                className="rounded-full border border-border px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Sign in
              </a>
            </div>
          </div>

          {/* The globe centrepiece — outlined continents, black connection lines,
              no background box, no city labels, no drag caption. */}
          <div
            className="hero-rise relative mt-6 w-full max-w-4xl sm:mt-10"
            style={{ ["--hero-delay" as string]: "520ms" }}
          >
            <OrbitGlobe ref={globeRef} />
          </div>
        </div>
      </div>
    </section>
  );
}
