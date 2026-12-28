import Link from "next/link";
import { ArrowRight, Compass, Globe2, Lock, MessageCircle, Sparkles } from "lucide-react";
import { Button } from "@/app/components/ui/Button";
import { Badge } from "@/app/components/ui/Badge";
import { BrandMark } from "@/app/onboarding/components/ui";

const STEPS = [
  {
    n: "01",
    title: "Tell Orbit who you are",
    body: "Nine short steps. Your interests, ambitions, skills and what you're building — nothing more than that.",
  },
  {
    n: "02",
    title: "Sync with your orbit",
    body: "Orbit ranks students by shared interests, ambitions and projects. Not followers, not noise.",
  },
  {
    n: "03",
    title: "Start something together",
    body: "Connect one-to-one or join a Circle — small, interest-led groups with real-time chat.",
  },
];

const LENSES = [
  {
    icon: Compass,
    title: "Find Your Orbit",
    body: "Matches scored on what you actually share, with a plain reason why each person showed up.",
  },
  {
    icon: MessageCircle,
    title: "Around Me",
    body: "Broad country only — opt-in on both sides. Never GPS, never precise location.",
  },
  {
    icon: Globe2,
    title: "Elsewhere",
    body: "Explore the world on a 3D globe. Only aggregate activity is shown, never individuals.",
  },
  {
    icon: Sparkles,
    title: "Circles",
    body: "Small groups around a topic. Join, chat in real time, meet people on the same wavelength.",
  },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden bg-background">
      {/* Nav */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <BrandMark />
        <div className="flex items-center gap-2">
          <Link
            href="/sign-in"
            className="rounded-full px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Sign in
          </Link>
          <Button asChild className="h-9 px-4 text-sm">
            <Link href="/onboarding">Get started</Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative mx-auto w-full max-w-6xl px-5 pt-14 pb-20 sm:px-8 sm:pt-24 sm:pb-28">
        {/* Signature: quiet orbital rings behind the headline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 flex justify-center"
        >
          <svg viewBox="0 0 800 800" className="h-[760px] w-[760px] opacity-[0.5] sm:h-[980px] sm:w-[980px]" fill="none">
            <circle cx="400" cy="400" r="180" stroke="#1A1E1A" strokeWidth="1" opacity="0.14" />
            <circle cx="400" cy="400" r="300" stroke="#1A1E1A" strokeWidth="1" opacity="0.1" />
            <circle cx="400" cy="400" r="400" stroke="#1A1E1A" strokeWidth="1" opacity="0.07" />
            <circle cx="400" cy="220" r="5" fill="#7C8F6B" />
            <circle cx="639" cy="573" r="3.5" fill="#1A1E1A" />
          </svg>
        </div>

        <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
          <Badge variant="outline" className="mb-7 gap-1.5 px-3 py-1 text-xs text-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
            For high school &amp; university students
          </Badge>

          <h1 className="font-[family-name:var(--font-display)] text-[2.75rem] leading-[1.02] tracking-[-0.02em] text-ink sm:text-6xl lg:text-[4.75rem]">
            Find the students
            <br />
            <span className="italic text-primary">who get it.</span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Orbit connects you with students around the world who share your
            interests, ambitions and projects — then gets out of the way.
          </p>

          <div className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild className="h-12 w-full px-7 text-sm sm:w-auto">
              <Link href="/onboarding">
                Start your orbit
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="secondary" className="h-12 w-full px-7 text-sm sm:w-auto">
              <Link href="/sign-in">I already have an account</Link>
            </Button>
          </div>

          <p className="mt-5 text-xs text-muted-foreground">
            Free for students. Private by design — nothing is shared without you choosing it.
          </p>
        </div>
      </section>

      {/* Product preview — abstract orbit card strip */}
      <section className="relative mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 sm:pb-28">
        <div className="rounded-2xl border border-border bg-card p-3 shadow-[0_1px_2px_rgba(26,30,26,0.04),0_24px_60px_-28px_rgba(26,30,26,0.22)] sm:p-4">
          <div className="flex items-center justify-between px-2 pb-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-border" />
              <span className="h-2.5 w-2.5 rounded-full bg-border" />
              <span className="h-2.5 w-2.5 rounded-full bg-border" />
            </div>
            <span className="text-[11px] font-medium text-muted-foreground">orbit — find your orbit</span>
            <span className="w-10" aria-hidden="true" />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                name: "Mei Lin",
                meta: "University · Singapore",
                reason: "Both into robotics and computational design",
                tags: ["robotics", "design"],
              },
              {
                name: "Tomás Ferreira",
                meta: "High school · Portugal",
                reason: "Shares your ambition: build an open-source hardware kit",
                tags: ["hardware", "open source"],
              },
              {
                name: "Amara Okafor",
                meta: "University · Nigeria",
                reason: "Same skills: Python, data viz, public speaking",
                tags: ["Python", "data viz"],
              },
            ].map((p) => (
              <div key={p.name} className="rounded-xl border border-border bg-background p-4 text-left">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-xs font-semibold text-ink">
                    {p.name
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{p.name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{p.meta}</p>
                  </div>
                </div>
                <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-ink">
                  <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
                  {p.reason}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <span key={t} className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-3 text-center text-[11px] text-muted-foreground">Illustrative preview — demo profiles</p>
      </section>

      {/* How it works — real sequence */}
      <section className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 sm:pb-28">
        <div className="max-w-2xl">
          <h2 className="font-[family-name:var(--font-display)] text-3xl leading-tight tracking-[-0.01em] text-ink sm:text-4xl">
            Three steps to your orbit.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            No feed to scroll, no followers to chase. Just the students you&apos;d
            actually get along with.
          </p>
        </div>
        <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="bg-background p-6 sm:p-7">
              <span className="font-[family-name:var(--font-display)] text-2xl text-primary">{s.n}</span>
              <h3 className="mt-4 text-base font-semibold text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Lenses */}
      <section className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 sm:pb-28">
        <div className="max-w-2xl">
          <h2 className="font-[family-name:var(--font-display)] text-3xl leading-tight tracking-[-0.01em] text-ink sm:text-4xl">
            Four ways to find your people.
          </h2>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {LENSES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-ink/20">
              <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
              <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy */}
      <section className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 sm:pb-28">
        <div className="flex flex-col items-start gap-6 rounded-2xl border border-border bg-card p-7 sm:flex-row sm:items-center sm:p-10">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent">
            <Lock className="h-5 w-5 text-ink" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
              Private by design, not by policy.
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Age and privacy rules are enforced on the server. The globe shows
              aggregate activity only — small groups are hidden, counts are
              rounded, and precise locations are never collected.
            </p>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-5 py-20 text-center sm:px-8 sm:py-28">
          <h2 className="font-[family-name:var(--font-display)] text-4xl leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
            Your orbit is
            <br />
            <span className="italic text-primary">already out there.</span>
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            It takes about five minutes to set up. Find the students who share
            your curiosity.
          </p>
          <Button asChild className="mt-8 h-12 px-7 text-sm">
            <Link href="/onboarding">
              Start your orbit
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      <footer className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-xs text-muted-foreground sm:flex-row sm:px-8">
        <BrandMark />
        <p>Student discovery &amp; connection — age and privacy rules enforced on the server.</p>
      </footer>
    </div>
  );
}
