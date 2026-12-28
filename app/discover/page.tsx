"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Compass,
  Globe2,
  MapPin,
  MessageCircle,
  MessagesSquare,
  Search,
  Users,
} from "lucide-react";
import { ErrorNote, InfoNote, Select, TextInput, BrandMark } from "@/app/onboarding/components/ui";
import { Button } from "@/app/components/ui/Button";


import { Skeleton } from "@/app/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import { COUNTRIES } from "@/lib/countries";
import { centroidFor } from "@/lib/geo";
import type { CountryStat, Arc } from "@/app/api/elsewhere/route";
import { ProfileCard, type DiscoverStudent } from "./components/ProfileCard";
import { ElsewhereGlobe } from "./components/ElsewhereGlobe";
import { ElsewherePanel } from "./components/ElsewherePanel";

type Tab = "orbit" | "around" | "elsewhere" | "circles" | "mine";

const TABS: Array<{ id: Tab; label: string; icon: typeof Users }> = [
  { id: "orbit", label: "Find Your Orbit", icon: Compass },
  { id: "around", label: "Around Me", icon: MapPin },
  { id: "elsewhere", label: "Elsewhere", icon: Globe2 },
  { id: "circles", label: "Circles", icon: MessageCircle },
  { id: "mine", label: "My Circles", icon: MessagesSquare },
];

export interface Circle {
  id: string;
  topic: string;
  description: string | null;
  member_limit: number;
  age_eligibility: string | null;
  is_demo: boolean;
  conversation_prompts: string[];
  member_count: number;
  is_full: boolean;
  joined: boolean;
  eligible_for_you: boolean;
}

/**
 * The Discover hub — first destination after onboarding (PRD §4). Four ways
 * in: Find Your Orbit (PRD §6 ranking), Around Me (opt-in broad area, §6),
 * Elsewhere (global, §6–§7) and Connection Circles (§9). Every list is real
 * data from the server, already gated by RLS (age eligibility, blocking,
 * discoverability, visibility). This page never re-scores or re-filters by
 * anything it cannot see — ranking and gating happen in /api/discover.
 */
export default function DiscoverPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("orbit");
  const [error, setError] = useState<string | null>(null);

  const [students, setStudents] = useState<DiscoverStudent[]>([]);
  const [pending, setPending] = useState<Set<string>>(new Set());

  // Filters (Find Your Orbit) — all sent to the server; nothing local.
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [interestFilter, setInterestFilter] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [countryFilter, setCountryFilter] = useState("");

  // Combined country selector: the Elsewhere search box doubles as the
  // country dropdown — typing filters the list, picking flies the globe.
  const [countryQuery, setCountryQuery] = useState("");

  // The caller's own interests, for the interest filter chips.
  const [ownInterests, setOwnInterests] = useState<string[]>([]);

  // Elsewhere globe: aggregated country stats + connection arcs (PRD §7).
  const [globe, setGlobe] = useState<{ countries: CountryStat[]; arcs: Arc[] } | null>(null);

  // Circles.
  const [circles, setCircles] = useState<Circle[]>([]);
  const [circlesLoading, setCirclesLoading] = useState(false);
  const [circleBusy, setCircleBusy] = useState<Set<string>>(new Set());

  // Entry gate: authenticated AND onboarding complete (unchanged contract).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const statusRes = await fetch("/api/onboarding/status", { cache: "no-store" });
        const status = (await statusRes.json()) as {
          authenticated: boolean;
          onboardingCompleted: boolean;
        };
        if (cancelled) return;
        if (!status.authenticated) {
          router.replace("/sign-in");
          return;
        }
        if (!status.onboardingCompleted) {
          router.replace("/onboarding");
          return;
        }
        setReady(true);
      } catch {
        if (!cancelled) router.replace("/sign-in");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  // Own interests for the filter chips (owner-scoped review data).
  useEffect(() => {
    if (!ready) return;
    fetch("/api/onboarding/review", { cache: "no-store" })
      .then(async (r) => (r.ok ? ((await r.json()) as { interests?: string[] }) : {}))
      .then((j) => setOwnInterests(j.interests ?? []))
      .catch(() => setOwnInterests([]));
  }, [ready]);

  // Load students whenever the tab or any filter changes.
  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (tab === "around") params.set("local", "1");
      if (tab === "orbit") params.set("sort", "match");
      const q = query.trim();
      if (q) params.set("q", q);
      if (interestFilter) params.set("interest", interestFilter);
      if (stageFilter) params.set("education_stage", stageFilter);
      if (countryFilter) params.set("country", countryFilter);
      const res = await fetch(`/api/discover?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(await res.json().then((j) => j.error ?? "Request failed").catch(() => "Request failed"));
      const json = (await res.json()) as { students: DiscoverStudent[] };
      setStudents(json.students ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [tab, query, interestFilter, stageFilter, countryFilter]);

  useEffect(() => {
    if (!ready || tab === "circles" || tab === "mine") return;
    loadStudents();
  }, [ready, tab, loadStudents]);

  // Debounce the search box into `query`.
  useEffect(() => {
    const t = setTimeout(() => setQuery(draft), 250);
    return () => clearTimeout(t);
  }, [draft]);

  // Load circles when that tab opens (also the retry path).
  const loadCircles = useCallback(async () => {
    setCirclesLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/circles", { cache: "no-store" });
      if (!res.ok) throw new Error(await res.json().then((j) => j.error ?? "Request failed").catch(() => "Request failed"));
      const json = (await res.json()) as { circles: Circle[] };
      setCircles(json.circles ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load circles.");
    } finally {
      setCirclesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!ready || (tab !== "circles" && tab !== "mine")) return;
    loadCircles();
  }, [ready, tab, loadCircles]);

  // Load globe stats once when the Elsewhere tab opens (PRD §7.1).
  useEffect(() => {
    if (!ready || tab !== "elsewhere" || globe) return;
    fetch("/api/elsewhere", { cache: "no-store" })
      .then(async (r) => (r.ok ? ((await r.json()) as { countries?: CountryStat[]; arcs?: Arc[] }) : { countries: [], arcs: [] }))
      .then((j) => setGlobe({ countries: j.countries ?? [], arcs: j.arcs ?? [] }))
      .catch(() => setGlobe({ countries: [], arcs: [] }));
  }, [ready, tab, globe]);

  const act = useCallback(
    async (method: "connect" | "accept", targetId: string) => {
      setPending((prev) => new Set(prev).add(targetId));
      setError(null);
      try {
        const url = method === "connect" ? "/api/discover" : "/api/discover/accept";
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ target_id: targetId }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error ?? "Could not update the connection.");
        await loadStudents();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not update the connection.");
      } finally {
        setPending((prev) => {
          const next = new Set(prev);
          next.delete(targetId);
          return next;
        });
      }
    },
    [loadStudents]
  );

  /** Open a direct conversation with a connected user. */
  const openMessage = useCallback(async (targetId: string) => {
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ member_ids: [targetId] }),
      });
      if (!res.ok) {
        const json = await res.json();
        alert(json.error ?? "Could not start conversation.");
        return;
      }
      const conv = await res.json();
      window.open(`/messages/${conv.id}`, "_blank");
    } catch {
      alert("Could not start conversation.");
    }
  }, []);

  const joinCircle = useCallback(async (circleId: string) => {
    setCircleBusy((prev) => new Set(prev).add(circleId));
    setError(null);
    try {
      const res = await fetch("/api/circles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ circle_id: circleId }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Could not join the circle.");
      setCircles((prev) =>
        prev.map((c) =>
          c.id === circleId ? { ...c, joined: true, member_count: c.member_count + 1 } : c
        )
      );
      // Navigate to the circle's chat page
      router.push(`/circles/${circleId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join the circle.");
    } finally {
      setCircleBusy((prev) => {
        const next = new Set(prev);
        next.delete(circleId);
        return next;
      });
    }
  }, [router]);

  const signOut = async () => {
    await fetch("/api/auth/signout", { method: "POST" });
    router.replace("/");
  };

  const activeFilters = interestFilter !== "" || stageFilter !== "" || countryFilter !== "";

  // Elsewhere: the selected country, resolved against the aggregate stats.
  // A code with no stats row (no orbiters there yet) still resolves, with
  // the suppressed label — the panel opens, the globe keeps its view.
  // Camera target: any selected country code with a known centroid flies
  // there; unknown codes keep the world view.
  const flyTo = countryFilter ? centroidFor(countryFilter) : null;

  const selectedCountry: CountryStat | null =
    countryFilter === ""
      ? null
      : (globe?.countries.find((c) => c.code === countryFilter) ?? {
          code: countryFilter,
          label: "Too few to show",
          kind: "hidden" as const,
          centroid: null,
        });

  if (!ready || (loading && students.length === 0 && tab !== "circles" && tab !== "mine" && tab !== "elsewhere")) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex items-center justify-between">
          <BrandMark />
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
        <div className="mb-6 flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-28 rounded-full" />
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3 rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-11 w-11 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-1/2 rounded-lg" />
                  <Skeleton className="h-3 w-1/3 rounded-lg" />
                </div>
              </div>
              <Skeleton className="h-3 w-full rounded-lg" />
              <Skeleton className="h-3 w-4/5 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("w-full mx-auto py-6 sm:py-10 px-4", tab === "elsewhere" ? "max-w-7xl" : "max-w-2xl")}>
      {/* Top nav: brand + sign out. Tabs below keep the page focused. */}
      <div className="mb-4 flex items-center justify-between">
        <BrandMark />
        <div className="flex items-center gap-2">
          <a href="/onboarding?review=1" className="rounded-full px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
            Review profile
          </a>
          <Button variant="ghost" type="button" onClick={signOut} className="h-8 px-3 text-xs border border-transparent hover:bg-muted">
            Sign out
          </Button>
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-card p-5 sm:p-7 shadow-[0_1px_2px_rgba(36,41,35,0.04),0_8px_24px_-12px_rgba(36,41,35,0.12)]">
        {/* Welcome intro */}
        <header className="mb-5">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
            Your orbit, {tab === "orbit" ? "matched" : tab === "around" ? "near you" : tab === "elsewhere" ? "worldwide" : "in circles"}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Real students who are discoverable, with the age and privacy rules already applied
            on the server. Pick a lens, or filter what you see.
          </p>
        </header>

        {/* Tabs: horizontal chips on mobile, same component everywhere. */}
        <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1" role="tablist" aria-label="Discovery views">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 h-9 text-xs font-medium transition-colors",
                tab === id
                  ? "bg-foreground text-background border-foreground"
                  : "bg-background text-foreground border-border hover:bg-muted"
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {error ? (
          <div className="mb-4 flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <ErrorNote>{error}</ErrorNote>
            </div>
            <Button
              variant="secondary"
              type="button"
              className="shrink-0 h-8 px-3 text-xs"
              onClick={() => (tab === "circles" || tab === "mine" ? loadCircles() : loadStudents())}
            >
              Retry
            </Button>
          </div>
        ) : null}

        {tab === "elsewhere" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="w-full space-y-4 lg:col-span-7">
              <ElsewhereGlobe
                countries={globe?.countries ?? []}
                flyTo={
                  flyTo ? { lat: flyTo[0], lng: flyTo[1] } : null
                }
                selectedCode={countryFilter || null}
                onCountrySelect={(code) => setCountryFilter(code)}
                onReturnToGlobal={() => setCountryFilter("")}
              />
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" aria-hidden="true" />
                <TextInput
                  value={countryQuery}
                  onChange={(e) => setCountryQuery(e.target.value)}
                  onFocus={() => setCountryQuery(countryFilter ? (COUNTRIES.find((c) => c.code === countryFilter)?.name ?? "") : "")}
                  onBlur={() => {
                    // Best name match → select + fly; exact name wins,
                    // otherwise the first filtered result.
                    const q = countryQuery.trim().toLowerCase();
                    const match =
                      COUNTRIES.find((c) => c.name.toLowerCase() === q) ??
                      (q ? COUNTRIES.find((c) => c.name.toLowerCase().includes(q)) : undefined);
                    if (match) setCountryFilter(match.code);
                    setCountryQuery("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const q = countryQuery.trim().toLowerCase();
                      const match =
                        COUNTRIES.find((c) => c.name.toLowerCase() === q) ??
                        (q ? COUNTRIES.find((c) => c.name.toLowerCase().includes(q)) : undefined);
                      if (match) setCountryFilter(match.code);
                      else if (q === "") setCountryFilter("");
                      setCountryQuery("");
                      (e.target as HTMLInputElement).blur();
                    }
                  }}
                  placeholder="Jump to a country…"
                  className="pl-10 h-10"
                  aria-label="Type a country to spin the globe"
                />
                {countryQuery.trim() !== "" ? (
                  <div className="absolute top-12 left-0 right-0 z-10 max-h-56 overflow-y-auto rounded-xl border border-border bg-card p-1 shadow-lg">
                    <button
                      type="button"
                      onClick={() => { setCountryFilter(""); setCountryQuery(""); }}
                      className="w-full rounded-lg px-3 py-2 text-left text-xs text-muted-foreground hover:bg-muted"
                    >
                      World view — every country
                    </button>
                    {COUNTRIES.filter((c) => c.name.toLowerCase().includes(countryQuery.trim().toLowerCase()))
                      .slice(0, 8)
                      .map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => { setCountryFilter(c.code); setCountryQuery(""); }}
                          className={cn(
                            "w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-muted",
                            c.code === countryFilter ? "bg-muted text-foreground" : "text-foreground"
                          )}
                        >
                          {c.name}
                        </button>
                      ))}
                  </div>
                ) : null}
              </div>
            </div>
            <div className="w-full lg:col-span-5">
              <ElsewherePanel
                country={selectedCountry}
                students={students}
                onConnect={(id) => act("connect", id)}
                onAccept={(id) => act("accept", id)}
                pending={pending}
              />
            </div>
          </div>
        ) : tab === "mine" ? (
          /* My Circles tab — only the circles this student has joined */
          <div className="space-y-3">
            {circlesLoading ? (
              <p className="text-sm text-muted-foreground text-center py-8">Loading circles…</p>
            ) : circles.filter((c) => c.joined).length === 0 ? (
              error ? null : (
                <>
                  <EmptyState hasFilters={false} tab="mine" />
                  <div className="flex justify-center">
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={() => setTab("circles")}
                      className="h-8 px-4 text-xs"
                    >
                      Browse circles
                    </Button>
                  </div>
                </>
              )
            ) : (
              circles
                .filter((c) => c.joined)
                .map((c) => (
                  <CircleCard
                    key={c.id}
                    circle={c}
                    busy={circleBusy.has(c.id)}
                    onJoin={() => joinCircle(c.id)}
                    router={router}
                  />
                ))
            )}
            <InfoNote icon="shield">
              These are the circles you're part of. Open a circle to chat
              with its members in real-time.
            </InfoNote>
          </div>
        ) : tab !== "circles" ? (
          <>
            {/* Search + context filters */}
            <div className="mb-4 flex flex-col gap-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" aria-hidden="true" />
                <TextInput
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Search by name…"
                  className="pl-10 h-10"
                  aria-label="Search students by name"
                />
              </div>

              {tab === "orbit" ? (
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <Select value={interestFilter} onChange={(e) => setInterestFilter(e.target.value)} className="w-full sm:w-44" aria-label="Shared interest filter">
                    <option value="">Any shared interest</option>
                    {ownInterests.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </Select>
                  <Select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="w-full sm:w-40" aria-label="Education stage filter">
                    <option value="">Any stage</option>
                    <option value="high_school">High school</option>
                    <option value="university">University</option>
                    <option value="other">Not studying</option>
                  </Select>
                  <Select value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)} className="w-full sm:flex-1" aria-label="Country filter">
                    <option value="">Every country</option>
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                </div>
              ) : null}

              {tab === "around" ? (
                <InfoNote icon="lock">
                  Around Me uses your broad country only — never GPS or precise
                  location. If you switched local discovery off during onboarding, this
                  list stays empty on purpose.
                </InfoNote>
              ) : null}
            </div>

            {students.length === 0 ? (
              error ? null : (
                <EmptyState
                  hasFilters={tab === "orbit" ? activeFilters || query.trim() !== "" : query.trim() !== ""}
                  tab={tab}
                />
              )
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  {students.length} student{students.length === 1 ? "" : "s"}
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {students.map((s) => (
                    <ProfileCard
                      key={s.id}
                      student={s}
                      busy={pending.has(s.id)}
                      onConnect={() => act("connect", s.id)}
                      onAccept={() => act("accept", s.id)}
                      onMessage={() => openMessage(s.id)}
                      showMatch={tab === "orbit"}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          /* Circles tab (PRD §9, CIR-01) */
          <div className="space-y-3">
            {circlesLoading ? (
              <p className="text-sm text-muted-foreground text-center py-8">Loading circles…</p>
            ) : circles.length === 0 ? (
              error ? null : <EmptyState hasFilters={false} tab="circles" />
            ) : (
              circles.map((c) => (
                <CircleCard
                  key={c.id}
                  circle={c}
                  busy={circleBusy.has(c.id)}
                  onJoin={() => joinCircle(c.id)}
                  router={router}
                />
              ))
            )}
            <InfoNote icon="shield">
              Circles are small interest-led groups. Joining respects the age
              eligibility of each circle, checked on the server. Chat with
              other members in real-time.
            </InfoNote>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-5">
          <a
            href="/onboarding?review=1"
            className="text-sm font-medium text-foreground hover:text-primary"
          >
            Review your profile
          </a>
          <p className="text-xs text-muted-foreground">Age &amp; privacy rules enforced on the server</p>
        </div>
      </div>
    </div>
  );
}

function CircleAction({
  circle,
  busy,
  onJoin,
  router,
}: {
  circle: Circle;
  busy: boolean;
  onJoin: () => void;
  router: ReturnType<typeof useRouter>;
}) {
  if (circle.joined) {
    return (
      <Button
        variant="secondary"
        type="button"
        onClick={() => router.push(`/circles/${circle.id}`)}
        className="h-8 px-4 text-xs"
      >
        Chat
      </Button>
    );
  }
  if (circle.is_full) {
    return (
      <Button variant="secondary" type="button" disabled className="h-8 px-4 text-xs">
        Full
      </Button>
    );
  }
  if (!circle.eligible_for_you) {
    return (
      <Button
        variant="secondary"
        type="button"
        disabled
        className="h-8 px-4 text-xs"
        aria-label="You are not eligible to join this circle yet"
      >
        {circle.age_eligibility === "under_18" ? "For under-18s" : "For 18+"}
      </Button>
    );
  }
  return (
    <Button type="button" onClick={onJoin} disabled={busy} className="h-8 px-4 text-xs">
      {busy ? "Joining…" : "Join"}
    </Button>
  );
}

function CircleCard({
  circle,
  busy,
  onJoin,
  router,
}: {
  circle: Circle;
  busy: boolean;
  onJoin: () => void;
  router: ReturnType<typeof useRouter>;
}) {
  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">{circle.topic}</p>
          {circle.description ? (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{circle.description}</p>
          ) : null}
          {circle.conversation_prompts.length ? (
            <p className="mt-2 text-xs text-foreground/80 italic">
              “{circle.conversation_prompts[0]}”
            </p>
          ) : null}
        </div>
        <CircleAction
          circle={circle}
          busy={busy}
          onJoin={onJoin}
          router={router}
        />
      </div>
      <div className="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
        <span>
          {circle.member_count}/{circle.member_limit} members
        </span>
        <span aria-hidden="true">·</span>
        <span>
          {circle.age_eligibility === "under_18"
            ? "For students under 18"
            : circle.age_eligibility === "adults_only"
              ? "For students 18+"
              : "All ages"}
        </span>
      </div>
    </div>
  );
}

function EmptyState({
  hasFilters,
  tab,
}: {
  hasFilters: boolean;
  tab: Tab;
}) {
  const copy =
    tab === "orbit"
      ? {
          title: "No matches yet",
          note: hasFilters
            ? "Nothing fits these filters. Try widening them, or clear the interest filter."
            : "No one in your age group shares your interests yet. Check back as more students join.",
        }
      : tab === "around"
        ? {
            title: "No one near you yet",
            note: "Local discovery is opt-in on both sides. When more students near you join and allow local discovery, they'll appear here.",
          }
        : tab === "elsewhere"
          ? {
              title: "No discoverable students yet",
              note: "Students appear here once they finish onboarding, confirm their email and allow global discovery.",
            }
          : {
              title: "No circles yet",
              note: "Connection circles are being seeded. Check back soon.",
            };

  return (
    <div className="text-center py-10">
      <Users className="w-8 h-8 mx-auto text-muted-foreground mb-3" aria-hidden="true" />
      <p className="text-sm font-medium text-foreground">{copy.title}</p>
      <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto leading-relaxed">{copy.note}</p>
    </div>
  );
}
