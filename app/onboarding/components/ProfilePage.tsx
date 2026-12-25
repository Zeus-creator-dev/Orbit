"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  MapPin,
  GraduationCap,
  Pencil,
  X,
  Sparkles,
  Wrench,
  Target,
  Compass,
} from "lucide-react";
import {
  Card,
  Button,
  TextInput,
  TextArea,
  Select,
  Checkbox,
  InfoNote,
  ErrorNote,
  Spinner,
} from "@/app/onboarding/components/ui";
import { CatalogMultiSelect } from "@/app/onboarding/components/CatalogMultiSelect";
import { COUNTRY_OPTIONS } from "@/lib/countries";
import { cn } from "@/lib/utils";
import type { Catalog, ReviewData } from "@/app/onboarding/components/types";

const EDU_LABEL: Record<string, string> = {
  high_school: "High school",
  university: "University",
  other: "Not studying",
};

function humanize(name: string): string {
  return name
    .split(/[-_]/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

/** A section that shows read-only in view mode and an editor in edit mode. */
function Section({
  title,
  icon,
  editing,
  onToggleEdit,
  children,
  view,
}: {
  title: string;
  icon: ReactNode;
  editing: boolean;
  onToggleEdit: () => void;
  children: ReactNode;
  view: ReactNode;
}) {
  return (
    <section className="border-t border-border py-4 first:border-t-0 first:pt-0">
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          {icon}
          {title}
        </h3>
        <button
          type="button"
          onClick={onToggleEdit}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-foreground hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Pencil className="h-3 w-3" /> {editing ? "Cancel" : "Edit"}
        </button>
      </div>
      {editing ? (
        <div className="rounded-xl border border-border bg-background p-3">{children}</div>
      ) : (
        view
      )}
    </section>
  );
}

function ChipList({ items, empty }: { items: string[]; empty: string }) {
  if (!items.length) return <p className="text-sm text-muted-foreground/70">{empty}</p>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((it) => (
        <span
          key={it}
          className="inline-flex items-center rounded-full bg-accent border border-border px-2.5 py-1 text-xs text-foreground"
        >
          {humanize(it)}
        </span>
      ))}
    </div>
  );
}

export function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [review, setReview] = useState<ReviewData | null>(null);
  const [catalog, setCatalog] = useState<Catalog | null>(null);

  // Single save / error surface for the whole page.
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Which section is being edited (mutually exclusive, one at a time).
  const [editing, setEditing] = useState<
    "basics" | "interests" | "ambitions" | "skills" | "discovery" | null
  >(null);

  // Editable form state, seeded from the loaded review.
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [intIds, setIntIds] = useState<string[]>([]);
  const [ambIds, setAmbIds] = useState<string[]>([]);
  const [skillIds, setSkillIds] = useState<string[]>([]);
  const [projects, setProjects] = useState<Array<{ title: string; description: string }>>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [revRes, catRes] = await Promise.all([
        fetch("/api/onboarding/review", { cache: "no-store" }),
        fetch("/api/catalog", { cache: "no-store" }),
      ]);
      if (cancelled) return;
      if (revRes.ok) setReview((await revRes.json()) as ReviewData);
      if (catRes.ok) setCatalog((await catRes.json()) as Catalog);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Seed the editable fields once we have data (once).
  useEffect(() => {
    if (!review || loading || !catalog) return;
    const p = review.profile;
    if (!p) return;
    const set = (k: string, v: string | null | undefined) =>
      setDraft((d) => ({ ...d, [k]: v ?? "" }));
    set("display_name", p.display_name);
    set("username", p.username);
    set("bio", p.bio);
    set("education_stage", p.education_stage);
    set("country_code", p.country_code);
    set("city_region", p.city_region);

    // Map review's display names back to catalogue ids for the multi-selects.
    const nameToId = (c: Catalog, group: "interests" | "ambitions") => {
      const m = new Map<string, string>();
      Object.values(c[group]).forEach((rows) =>
        rows.forEach((r) => m.set(r.name, r.id))
      );
      return m;
    };
    const skillBy = new Map(catalog?.skills.map((s) => [s.name, s.id]) ?? []);
    setIntIds((review.interests ?? []).map((n) => nameToId(catalog!, "interests").get(n)).filter(Boolean) as string[]);
    setAmbIds((review.ambitions ?? []).map((n) => nameToId(catalog!, "ambitions").get(n)).filter(Boolean) as string[]);
    setSkillIds((review.skills ?? []).map((n) => skillBy.get(n)).filter(Boolean) as string[]);
    setProjects(
      (review.projects ?? []).map((pr) => ({
        title: pr.title,
        description: pr.description ?? "",
      }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [review, catalog, loading]);

  const save = useCallback(
    async (step: number, data: Record<string, unknown>) => {
      setSaving(true);
      setError(null);
      setSaved(false);
      try {
        const res = await fetch("/api/onboarding/step", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ step, data }),
        });
        const json = (await res.json()) as { success?: boolean; error?: string };
        if (!res.ok || !json.success) throw new Error(json.error || "Failed to save.");
        setSaved(true);
        // Refresh the review so the view reflects the save.
        const r = await fetch("/api/onboarding/review", { cache: "no-store" });
        if (r.ok) setReview((await r.json()) as ReviewData);
        setEditing(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      } finally {
        setSaving(false);
      }
    },
    []
  );

  const startEdit = (section: NonNullable<typeof editing>) => {
    setEditing((cur) => (cur === section ? null : section));
    setError(null);
    setSaved(false);
  };

  if (loading) {
    return (
      <div className="flex items-center gap-3 py-12 justify-center text-sm text-muted-foreground">
        <Spinner /> Preparing your profile…
      </div>
    );
  }
  if (!review?.profile) {
    return (
      <Card>
        <p className="text-sm text-muted-foreground">We couldn&apos;t load your profile yet.</p>
      </Card>
    );
  }

  const p = review.profile;
  const initials =
    p.display_name?.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() ||
    "O";
  const countryName = p.country_code
    ? COUNTRY_OPTIONS.find((c) => c.code === p.country_code)?.name ?? p.country_code
    : null;
  const locationLine = [countryName, p.city_region].filter(Boolean).join(", ") || null;
  const edu = p.education_stage ? EDU_LABEL[p.education_stage] : null;
  const vis =
    p.profile_visibility === "connections_only" ? "Connections only" : "Visible to everyone";

  // Per-section save payloads.
  const basicsData = {
    display_name: (draft.display_name ?? "").trim(),
    username: (draft.username ?? "").trim(),
    bio: (draft.bio ?? "").trim() || undefined,
    education_stage: (draft.education_stage as string) || "other",
    country_code: (draft.country_code as string) || undefined,
    city_region: (draft.city_region as string) || undefined,
  };

  return (
    <div className="space-y-4">
      <Card>
        {/* Header: photo + identity (Instagram-style). */}
        <div className="flex items-start gap-5">
          <div className="relative shrink-0">
            {p.avatar_url ? (
              <img
                src={p.avatar_url}
                alt=""
                referrerPolicy="no-referrer"
                className="h-20 w-20 rounded-full object-cover bg-accent"
              />
            ) : (
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-accent text-2xl font-semibold text-foreground">
                {initials}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold tracking-tight text-foreground">
                  {p.display_name || "Your name"}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  @{p.username || "username"}
                </p>
              </div>
              <Button
                variant="secondary"
                type="button"
                disabled={saving}
                className="shrink-0 h-8 px-3 text-xs"
                onClick={() => save(4, basicsData)}
              >
                {saving ? "Saving…" : "Save"}
              </Button>
            </div>
            {(locationLine || edu) ? (
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                {locationLine ? (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" aria-hidden="true" /> {locationLine}
                  </span>
                ) : null}
                {edu ? (
                  <span className="inline-flex items-center gap-1">
                    <GraduationCap className="h-3 w-3" aria-hidden="true" /> {edu}
                  </span>
                ) : null}
              </p>
            ) : null}
            {p.bio ? (
              <p className="mt-2.5 text-sm leading-relaxed text-foreground/90">{p.bio}</p>
            ) : null}
          </div>
        </div>

        {/* Inline basics editor. */}
        {editing === "basics" ? (
          <div className="mt-4 grid gap-3 rounded-xl border border-border bg-background p-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Display name</label>
              <TextInput value={draft.display_name ?? ""} onChange={(e) => setDraft({ ...draft, display_name: e.target.value })} maxLength={50} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Username</label>
              <TextInput value={draft.username ?? ""} onChange={(e) => setDraft({ ...draft, username: e.target.value })} maxLength={20} />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Bio</label>
              <TextArea value={draft.bio ?? ""} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} maxLength={200} rows={2} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Education</label>
              <Select value={draft.education_stage ?? "other"} onChange={(e) => setDraft({ ...draft, education_stage: e.target.value })}>
                <option value="high_school">High school</option>
                <option value="university">University</option>
                <option value="other">Not studying</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Country</label>
              <Select value={draft.country_code ?? ""} onChange={(e) => setDraft({ ...draft, country_code: e.target.value })}>
                <option value="">No country</option>
                {COUNTRY_OPTIONS.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-muted-foreground">City / region (optional)</label>
              <TextInput value={draft.city_region ?? ""} onChange={(e) => setDraft({ ...draft, city_region: e.target.value })} maxLength={100} />
            </div>
            <div className="flex items-center justify-between sm:col-span-2">
              <Button type="button" variant="secondary" disabled={saving} onClick={() => setEditing(null)} className="h-8 px-3 text-xs">
                <X className="h-3.5 w-3.5" /> Cancel
              </Button>
              <Button type="button" disabled={saving} onClick={() => save(4, basicsData)} className="h-8 px-4 text-xs">
                {saving ? "Saving…" : "Save profile"}
              </Button>
            </div>
          </div>
        ) : null}

        <div className="mt-3 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">{vis}</p>
          <button
            type="button"
            onClick={() => startEdit("basics")}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-foreground hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Pencil className="h-3 w-3" /> {editing === "basics" ? "Done" : "Edit profile"}
          </button>
        </div>

        {/* Interests */}
        <Section
          title="Interests"
          icon={<Compass className="h-3.5 w-3.5" aria-hidden="true" />}
          editing={editing === "interests"}
          onToggleEdit={() => startEdit("interests")}
          view={<ChipList items={review.interests ?? []} empty="No interests yet." />}
        >
          {catalog ? (
            <CatalogMultiSelect
              groups={catalog.interests}
              value={intIds}
              onChange={setIntIds}
              placeholder="Search interests…"
              compact
            />
          ) : null}
          <SaveRow saving={saving} onCancel={() => setEditing(null)} onSave={() => save(5, { interests: intIds })} />
        </Section>

        {/* Ambitions */}
        <Section
          title="Ambitions"
          icon={<Target className="h-3.5 w-3.5" aria-hidden="true" />}
          editing={editing === "ambitions"}
          onToggleEdit={() => startEdit("ambitions")}
          view={<ChipList items={review.ambitions ?? []} empty="No ambitions yet." />}
        >
          {catalog ? (
            <CatalogMultiSelect
              groups={catalog.ambitions}
              value={ambIds}
              onChange={setAmbIds}
              placeholder="Search ambitions…"
              variant="cards"
              compact
            />
          ) : null}
          <SaveRow saving={saving} onCancel={() => setEditing(null)} onSave={() => save(6, { ambitions: ambIds })} />
        </Section>

        {/* Skills & projects */}
        <Section
          title="Skills & projects"
          icon={<Wrench className="h-3.5 w-3.5" aria-hidden="true" />}
          editing={editing === "skills"}
          onToggleEdit={() => startEdit("skills")}
          view={
            <div className="space-y-2">
              <ChipList items={review.skills ?? []} empty="No skills yet." />
              {review.projects?.length ? (
                <ul className="space-y-1">
                  {review.projects.map((pr) => (
                    <li key={pr.id} className="text-sm text-foreground">
                      <span className="font-medium">{pr.title}</span>
                      {pr.description ? <span className="text-muted-foreground"> — {pr.description}</span> : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground/70">No projects yet.</p>
              )}
            </div>
          }
        >
          {catalog ? (
            <div className="space-y-3">
              <CatalogMultiSelect groups={{ General: catalog.skills }} value={skillIds} onChange={setSkillIds} placeholder="Search skills…" compact />
              <div className="space-y-2">
                {projects.map((pr, i) => (
                  <div key={i} className="flex gap-2">
                    <TextInput
                      value={pr.title}
                      onChange={(e) => setProjects(projects.map((x, xi) => (xi === i ? { ...x, title: e.target.value } : x)))}
                      placeholder="Project title"
                      maxLength={80}
                      className="flex-1"
                    />
                    <TextInput
                      value={pr.description}
                      onChange={(e) => setProjects(projects.map((x, xi) => (xi === i ? { ...x, description: e.target.value } : x)))}
                      placeholder="One line (optional)"
                      maxLength={500}
                      className="flex-[2]"
                    />
                    <Button type="button" variant="ghost" onClick={() => setProjects(projects.filter((_, xi) => xi !== i))} aria-label="Remove project" className="h-10 px-2 text-xs">
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="ghost" onClick={() => setProjects([...projects, { title: "", description: "" }])} className="h-8 px-3 text-xs">
                  + Add project
                </Button>
              </div>
            </div>
          ) : null}
          <SaveRow
            saving={saving}
            onCancel={() => setEditing(null)}
            onSave={() =>
              save(7, {
                skills: skillIds,
                projects: projects.filter((x) => x.title.trim()).map((x) => ({
                  title: x.title.trim(),
                  description: x.description.trim() || undefined,
                })),
              })
            }
          />
        </Section>

        {/* Discovery */}
        <Section
          title="Discovery"
          icon={<Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
          editing={editing === "discovery"}
          onToggleEdit={() => startEdit("discovery")}
          view={
            <div className="flex flex-wrap gap-1.5">
              {p.discover_local && <span className="rounded-full border border-border bg-accent px-2.5 py-1 text-xs">Near me</span>}
              {p.discover_global && <span className="rounded-full border border-border bg-accent px-2.5 py-1 text-xs">Around the world</span>}
              {p.discover_communities !== false && <span className="rounded-full border border-border bg-accent px-2.5 py-1 text-xs">Communities</span>}
              {p.discover_circles !== false && <span className="rounded-full border border-border bg-accent px-2.5 py-1 text-xs">Circles</span>}
            </div>
          }
        >
          <div className="space-y-2">
            <Checkbox checked={p.discover_local} onChange={() => save(8, { ...discData(p), discover_local: !p.discover_local })}>
              Discover me near me (local)
            </Checkbox>
            <Checkbox checked={p.discover_global} onChange={() => save(8, { ...discData(p), discover_global: !p.discover_global })}>
              Discover me globally
            </Checkbox>
            <Checkbox checked={p.discover_communities !== false} onChange={() => save(8, { ...discData(p), discover_communities: p.discover_communities === false })}>
              Communities
            </Checkbox>
            <Checkbox checked={p.discover_circles !== false} onChange={() => save(8, { ...discData(p), discover_circles: p.discover_circles === false })}>
              Circles
            </Checkbox>
          </div>
        </Section>

        {error ? <div className="mt-3"><ErrorNote>{error}</ErrorNote></div> : null}
        {saved && !error ? <div className="mt-3"><InfoNote icon="info">Your changes are saved.</InfoNote></div> : null}

        <InfoNote icon="lock">
          Your age band and exact preferences stay private — they&apos;re never shown to
          other students.
        </InfoNote>
      </Card>
    </div>
  );
}

function discData(p: NonNullable<ReviewData["profile"]>) {
  return {
    discover_local: p.discover_local,
    discover_global: p.discover_global,
    profile_visibility: p.profile_visibility ?? "public",
    // The review API may return null for these; the step-8 schema needs booleans.
    discover_communities: p.discover_communities !== false,
    discover_circles: p.discover_circles !== false,
  };
}

function SaveRow({
  saving,
  onCancel,
  onSave,
}: {
  saving: boolean;
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <div className="mt-3 flex items-center justify-end gap-2">
      <Button type="button" variant="secondary" disabled={saving} onClick={onCancel} className="h-8 px-3 text-xs">
        Cancel
      </Button>
      <Button type="button" disabled={saving} onClick={onSave} className="h-8 px-4 text-xs">
        {saving ? "Saving…" : "Save"}
      </Button>
    </div>
  );
}
