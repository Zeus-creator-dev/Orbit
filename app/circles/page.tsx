"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Users } from "lucide-react";
import { Button, InfoNote } from "./components/ui";

type Circle = {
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
};

export default function CirclesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [busy, setBusy] = useState<Set<string>>(new Set());

  // Entry gate: authenticated AND onboarding complete.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const statusRes = await fetch("/api/onboarding/status", { cache: "no-store" });
        const status = (await statusRes.json()) as { authenticated: boolean; onboardingCompleted: boolean };
        if (!status.authenticated || !status.onboardingCompleted) {
          router.replace(status.authenticated ? "/discover" : "/sign-in");
          return;
        }
        loadCircles();
      } catch {
        if (!cancelled) router.replace("/sign-in");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const loadCircles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/circles", { cache: "no-store" });
      if (!res.ok) throw new Error(await res.json().then((j) => j.error ?? "Request failed").catch(() => "Request failed"));
      const json = (await res.json()) as { circles: Circle[] };
      setCircles(json.circles ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load circles.");
    } finally {
      setLoading(false);
    }
  }, []);

  const joinCircle = useCallback(async (circleId: string) => {
    setBusy((prev) => new Set([...prev, circleId]));
    try {
      const res = await fetch("/api/circles/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ circle_id: circleId }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        alert(json.error ?? "Could not join circle");
        return;
      }
      loadCircles();
    } finally {
      setBusy((prev) => {
        const next = new Set(prev);
        next.delete(circleId);
        return next;
      });
    }
  }, [loadCircles]);

  if (loading || circles === null) {
    return (
      <div className="w-full max-w-2xl mx-auto py-16 px-4">
        <p className="text-sm text-muted-foreground text-center">Loading circles…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-2xl mx-auto py-16 px-4">
        <InfoNote>{error}</InfoNote>
      </div>
    );
  }

  if (circles.length === 0) {
    return (
      <div className="w-full max-w-2xl mx-auto py-16 px-4 text-center">
        <Users className="w-8 h-8 mx-auto text-muted-foreground mb-3" aria-hidden="true" />
        <p className="text-sm font-medium text-foreground">No circles yet.</p>
        <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto leading-relaxed">
          Connection circles are being seeded. Check back soon.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto py-10 px-4 space-y-4">
      <h1 className="text-xl font-semibold text-foreground">Circles</h1>
      <div className="space-y-3">
        {circles.map((c) => (
          <div key={c.id} className="rounded-2xl border border-border bg-background p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">{c.topic}</p>
                {c.description ? (
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{c.description}</p>
                ) : null}
                {c.conversation_prompts.length ? (
                  <p className="mt-2 text-xs text-foreground/80 italic">“{c.conversation_prompts[0]}”</p>
                ) : null}
              </div>
              {c.joined ? (
                <Button
                  variant="secondary"
                  onClick={() => router.push(`/circles/${c.id}`)}
                  className="h-8 px-4 text-xs"
                >
                  Chat
                </Button>
              ) : c.is_full ? (
                <Button variant="secondary" disabled className="h-8 px-4 text-xs">
                  Full
                </Button>
              ) : !c.eligible_for_you ? (
                <Button
                  variant="secondary"
                  disabled
                  className="h-8 px-4 text-xs"
                  aria-label="You are not eligible to join this circle yet"
                >
                  {c.age_eligibility === "under_18" ? "For under-18s" : "For 18+"}
                </Button>
              ) : (
                <Button onClick={() => joinCircle(c.id)} disabled={busy.has(c.id)} className="h-8 px-4 text-xs">
                  {busy.has(c.id) ? "Joining…" : "Join"}
                </Button>
              )}
            </div>
            <div className="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
              <span>{c.member_count}/{c.member_limit} members</span>
              <span aria-hidden="true">·</span>
              <span>
                {c.age_eligibility === "under_18"
                  ? "For students under 18"
                  : c.age_eligibility === "adults_only"
                    ? "For students 18+"
                    : "All ages"}
              </span>
            </div>
          </div>
        ))}
      </div>
      <InfoNote>
        Circles are small interest-led groups. Joining respects the age eligibility of each circle,
        checked on the server. Chat with other members in real-time.
      </InfoNote>
    </div>
  );
}
