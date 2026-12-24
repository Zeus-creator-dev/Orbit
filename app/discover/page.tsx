"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Search, Users } from "lucide-react";
import { Card, StepHeading, Button, TextInput, ErrorNote } from "@/app/onboarding/components/ui";
import { cn, truncateWords } from "@/lib/utils";

type DiscoverStudent = {
  id: string;
  display_name: string | null;
  username: string | null;
  bio: string | null;
  education_stage: string | null;
  country_code: string | null;
  city_region: string | null;
  shared_interests: string[];
  shared_ambitions: string[];
  connection: "none" | "requested" | "connected" | "requested_you";
};

type Scope = "all" | "local";

const EDU_LABEL: Record<string, string> = {
  high_school: "High school",
  university: "University",
  other: "Not studying",
};

/**
 * The "Elsewhere" destination after onboarding.
 *
 * This is a real discovery surface, not a placeholder: it lists *other*
 * discoverable students returned by `GET /api/discover` (backed by the
 * `profiles_public` view, which never exposes private columns such as the
 * age band). You can narrow by "near me" vs. "everywhere", search by name,
 * see which interests/ambitions you share with each person, and send a
 * connection request (or accept one). The age-eligibility rule that decides
 * who you may connect with is enforced server-side by Postgres RLS, so the
 * UI showing a button is not what makes it work.
 */
export default function DiscoverPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);

  const [students, setStudents] = useState<DiscoverStudent[]>([]);
  const [scope, setScope] = useState<Scope>("all");
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<Set<string>>(new Set());

  // Entry gate: must be authenticated AND have finished onboarding.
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

  // Load the discoverable students whenever the scope or search changes.
  const reload = useCallback(async (q: string, s: Scope) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (s === "local") params.set("local", "1");
      const trimmed = q.trim();
      if (trimmed) params.set("q", trimmed);
      const res = await fetch(`/api/discover?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(await (res.json().then((j) => j.error ?? "Request failed").catch(() => "Request failed")));
      const json = (await res.json()) as { students: DiscoverStudent[] };
      setStudents(json.students ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    reload(query, scope);
  }, [ready, query, scope, reload]);

  // Debounce the search box into `query`.
  const [draft, setDraft] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setQuery(draft), 250);
    return () => clearTimeout(t);
  }, [draft]);

  const act = async (
    method: "connect" | "accept",
    targetId: string
  ) => {
    setPending((prev) => {
      const next = new Set(prev);
      next.add(targetId);
      return next;
    });
    setError(null);
    try {
      // connect → POST /api/discover ; accept → POST /api/discover/accept
      const url = method === "connect" ? "/api/discover" : "/api/discover/accept";
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_id: targetId }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Could not update the connection.");
      // Refresh the list so the connection state reflects the change.
      await reload(query, scope);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update the connection.");
    } finally {
      setPending((prev) => {
        const next = new Set(prev);
        next.delete(targetId);
        return next;
      });
    }
  };

  const signOut = async () => {
    await fetch("/api/auth/signout", { method: "POST" });
    router.replace("/");
  };

  const hasFilters = scope === "local" || query.trim() !== "";
  const filteredCount = useMemo(() => students.length, [students]);

  if (!ready || loading && students.length === 0) {
    return (
      <div className="w-full max-w-2xl mx-auto py-16 px-4">
        <p className="text-sm text-muted-foreground text-center">Loading Orbit…</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto py-8 px-4">
      <Card>
        <StepHeading
          eyebrow="Elsewhere starts here"
          title="Students to discover"
          description="Real students who have completed onboarding and are discoverable. Age and location stay private — only broad location and your shared interests are shown."
        />

        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
              aria-hidden="true"
            />
            <TextInput
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Search by name…"
              className="pl-10"
              aria-label="Search students by name"
            />
          </div>
          <div className="flex gap-1.5">
            <ScopeButton active={scope === "all"} onClick={() => setScope("all")}>
              <Users className="w-3.5 h-3.5" aria-hidden="true" /> Everywhere
            </ScopeButton>
            <ScopeButton active={scope === "local"} onClick={() => setScope("local")}>
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" /> Near me
            </ScopeButton>
          </div>
        </div>

        {error ? <div className="mb-4"><ErrorNote>{error}</ErrorNote></div> : null}

        {students.length === 0 ? (
          <div className="text-center py-10">
            <Users className="w-8 h-8 mx-auto text-muted-foreground mb-3" aria-hidden="true" />
            <p className="text-sm font-medium text-foreground">
              {hasFilters ? "No students match these filters yet." : "No discoverable students yet."}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {hasFilters
                ? "Try a different search or switch to “Everywhere”."
                : "Check back soon as more students finish onboarding."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              {filteredCount} student{filteredCount === 1 ? "" : "s"}
            </p>
            {students.map((s) => (
              <StudentCard
                key={s.id}
                student={s}
                busy={pending.has(s.id)}
                onConnect={() => act("connect", s.id)}
                onAccept={() => act("accept", s.id)}
              />
            ))}
          </div>
        )}

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-5">
          <a
            href="/onboarding"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-primary"
          >
            Review your profile
          </a>
          <Button variant="ghost" type="button" onClick={signOut} className="border border-transparent hover:bg-muted">
            Sign out
          </Button>
        </div>
      </Card>
    </div>
  );
}

function ScopeButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-medium transition-colors border",
        active
          ? "bg-primary text-background border-primary"
          : "bg-background text-foreground border-border hover:bg-muted"
      )}
    >
      {children}
    </button>
  );
}

function StudentCard({
  student,
  busy,
  onConnect,
  onAccept,
}: {
  student: DiscoverStudent;
  busy: boolean;
  onConnect: () => void;
  onAccept: () => void;
}) {
  const shared = [
    ...student.shared_interests.map((n) => `interest · ${n}`),
    ...student.shared_ambitions.map((n) => `ambition · ${n}`),
  ].slice(0, 4);

  const location =
    [student.city_region, student.country_code]
      .filter(Boolean)
      .join(", ") || null;

  const primaryAction = (() => {
    switch (student.connection) {
      case "none":
        return (
          <Button type="button" onClick={onConnect} disabled={busy}>
            {busy ? "Sending…" : "Connect"}
          </Button>
        );
      case "requested":
        return (
          <Button type="button" variant="secondary" disabled>
            Request sent
          </Button>
        );
      case "connected":
        return (
          <Button type="button" variant="secondary" disabled>
            Connected
          </Button>
        );
      case "requested_you":
        return (
          <Button type="button" onClick={onAccept} disabled={busy}>
            {busy ? "Accepting…" : "Accept request"}
          </Button>
        );
    }
  })();

  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">
            {student.display_name || student.username || "Student"}
            {student.username ? <span className="text-muted-foreground font-normal"> @{student.username}</span> : null}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {student.education_stage ? <span>{EDU_LABEL[student.education_stage]}</span> : null}
            {location ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" aria-hidden="true" />
                {location}
              </span>
            ) : null}
          </div>
        </div>
        {primaryAction}
      </div>

      {student.bio ? (
        <p className="mt-2 text-sm text-foreground/90">{truncateWords(student.bio, 20)}</p>
      ) : null}

      {shared.length ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {shared.map((label) => (
            <span
              key={label}
              className="inline-flex items-center rounded-full bg-accent border border-border px-2.5 py-0.5 text-[11px] text-foreground"
            >
              {label}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
