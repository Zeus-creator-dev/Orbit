# Elsewhere: 3D Globe & Country Exploration Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Elsewhere experience (PRD §7, ELSE-01…ELSE-06): a 3D globe with country selection, search and connection arcs, plus a country exploration panel showing aggregate activity statistics and the People / Communities / Circles tabs.

**Architecture:** Aggregation happens server-side in a Postgres security-definer RPC (`geo_aggregate`), so the browser never sees raw locations; the new `GET /api/elsewhere` route wraps that RPC and serves arcs. The People tab reuses the existing gated `/api/discover?country=…` pipeline (age eligibility, blocking, discoverability, matching) — no new matching code. The Circles tab reuses `/api/circles`. The globe is `react-globe.gl`, dynamically imported with `ssr: false`.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, `react-globe.gl` (new dep), Supabase local stack for RPC verification, vitest.

**Spec:** PRD attached in thread (`prd for orbit.txt`), sections §7 (globe), §8 (geographic privacy), §9 (circles), §11 (ELSE-01…06, CIR-01), §18 (definition of done).

## Global Constraints

- PRD §8: public globe responses contain aggregate information only. No individual coordinates, addresses, user IDs or precise location records ever reach the browser.
- PRD §8 display policy: <10 users → suppress the count; 10–24 → broad activity indicator; 25–49 → rounded count; 50+ → rounded count. Rounding: to the nearest 5.
- PRD §14: all access control and geographic aggregation enforced server-side. No service-role keys in the browser.
- The globe is the only map interface — no 2D map toggle.
- No GPS or exact location is ever collected or displayed.
- ESLint errors block the Vercel build: `npm run lint` must pass at the end of every task that touches shared files.
- Demo content is identified as fictional via the existing `is_demo` badge on `ProfileCard`.
- Scope decision (recorded, not silent): the `communities` table does not exist in the schema. The Communities tab shows a restrained "coming soon" note — no fake community counts are surfaced anywhere.

## Review Focus

- A `country_code` with no centroid in `COUNTRY_CENTROIDS` (user picked a country the globe can't center on) → search still resolves; the globe keeps its current view and the panel opens with aggregates.
- A country with 1–9 eligible orbiters → count suppressed ("too few to show"), no per-filter counting that would reveal the exact number.
- Viewer unauthenticated or onboarding incomplete on `/discover` → existing redirect to `/sign-in` / `/onboarding` must still fire before any globe or panel code runs.
- WebGL unavailable (headless/low-end browser) → `next/dynamic` with `ssr: false` must show a static fallback message, and the search select + panel must remain fully usable without the globe.
- Repeated filtered queries (e.g. a rare interest + one country) → the People list is the existing capped, gated discover pipeline; aggregates are viewer-independent, so filter churn cannot triangulate individual membership.

---

### Task 1: Aggregate display rules & country centroids (`lib/geo.ts`)

**Files:**
- Create: `lib/geo.ts`
- Test: `lib/__tests__/geo.test.ts`

**Interfaces:**
- Consumes: nothing (pure module).
- Produces:
  - `aggregateLabel(count: number): { kind: "hidden" | "active" | "rounded"; label: string }` — implements the PRD §8 thresholds.
  - `COUNTRY_CENTROIDS: Readonly<Record<string, [number, number]>>` — ISO 3166-1 alpha-2 → `[lat, lng]` for every code in `lib/countries.ts` `COUNTRIES` (51 codes).
  - `centroidFor(code: string): [number, lng] | null` — lookup, null for unknown codes.

- [ ] **Step 1: Write the failing tests**

`lib/__tests__/geo.test.ts` (vitest, same style as `lib/__tests__/match.test.ts`):

```ts
import { describe, expect, it } from "vitest";
import { aggregateLabel, centroidFor, COUNTRY_CENTROIDS } from "../geo";
import { COUNTRIES } from "../countries";

describe("aggregateLabel (PRD §8 thresholds)", () => {
  it("suppresses counts below 10", () => {
    for (const n of [0, 1, 9]) {
      const out = aggregateLabel(n);
      expect(out.kind).toBe("hidden");
    }
  });
  it("shows a broad activity indicator for 10-24", () => {
    for (const n of [10, 15, 24]) {
      expect(aggregateLabel(n).kind).toBe("active");
    }
  });
  it("rounds counts of 25+ to the nearest 5", () => {
    expect(aggregateLabel(25)).toEqual({ kind: "rounded", label: "25+" });
    expect(aggregateLabel(48).label).toBe("45+");
    expect(aggregateLabel(52).label).toBe("50+");
  });
});

describe("centroids", () => {
  it("covers every country code the app offers", () => {
    for (const c of COUNTRIES) expect(COUNTRY_CENTROIDS[c.code], c.code).toBeDefined();
  });
  it("US is roughly the middle of the country", () => {
    const [lat, lng] = centroidFor("US")!;
    expect(lat).toBeGreaterThan(25);
    expect(lat).toBeLessThan(50);
    expect(lng).toBeLessThan(-70);
  });
  it("returns null for unknown codes", () => {
    expect(centroidFor("XX")).toBeNull();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- lib/__tests__/geo.test.ts`
Expected: FAIL — `Cannot find module '../geo'`.

- [ ] **Step 3: Implement `lib/geo.ts`**

- `aggregateLabel(n)`: `n < 10` → `{ kind: "hidden", label: "Too few to show" }`; `n < 25` → `{ kind: "active", label: "Active" }`; else `{ kind: "rounded", label: `${Math.round(n / 5) * 5}+` }`.
- `COUNTRY_CENTROIDS`: one `[lat, lng]` entry per code in `COUNTRIES` (approximate national centroids are fine; e.g. `US: [39.8, -98.6]`).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- lib/__tests__/geo.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/geo.ts lib/__tests__/geo.test.ts
git commit -m "add geographic aggregate thresholds and country centroids"
```

---

### Task 2: `geo_aggregate` RPC (migration 008)

**Files:**
- Create: `supabase/migrations/008_geo_aggregate.sql`

**Interfaces:**
- Consumes: `profiles`, `auth.users` (server-side join).
- Produces: SQL function `geo_aggregate() returns set of geo_aggregate_row` where
  `geo_aggregate_row(country_code text, orbiters bigint, last_refreshed_at timestamptz)`.
  One row per country with ≥1 eligible Orbiter. Eligibility mirrors the discover gate cohort but is **viewer-independent**: `onboarding_completed = true`, `discover_global = true`, email confirmed, and the profile's `country_code` is not null. No per-viewer age/band filtering, so repeated queries cannot triangulate individuals.

- [ ] **Step 1: Write the migration**

`supabase/migrations/008_geo_aggregate.sql`:

```sql
-- 008_geo_aggregate.sql — server-side country aggregation (PRD §8, ELSE-03)
create or replace function public.geo_aggregate()
returns table (country_code text, orbiters bigint, last_refreshed_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.country_code,
    count(*)::bigint,
    now()
  from public.profiles p
  join auth.users a on a.id = p.id
  where p.country_code is not null
    and p.onboarding_completed
    and p.discover_global
    and a.email_confirmed_at is not null
  group by p.country_code
$$;

grant execute on function public.geo_aggregate() to anon, authenticated;
```

- [ ] **Step 2: Apply and verify against seed data**

Run:
```bash
supabase start
supabase db reset
```
Then verify the RPC returns the seeded demo countries and nothing else (no user IDs, no coordinates):
Run: `supabase db execute "set role authenticated; select country_code, orbiters from public.geo_aggregate() order by country_code;"`
Expected: one row per demo country from `supabase/seed.sql`; demo users are 5, so expect `orbiters = 5` across their country(ies).

- [ ] **Step 3: Commit**

```bash
git add supabase/migrations/008_geo_aggregate.sql
git commit -m "add geo_aggregate RPC for server-side country statistics"
```

---

### Task 3: `GET /api/elsewhere` route

**Files:**
- Create: `app/api/elsewhere/route.ts`

**Interfaces:**
- Consumes: `geo_aggregate()` (Task 2), `aggregateLabel` / `centroidFor` (Task 1), `createServerSupabaseClient` (`lib/supabase.ts`).
- Produces: `GET /api/elsewhere` → `{ countries: CountryStat[], arcs: Arc[] }` where
  `CountryStat = { code: string; label: string; kind: "hidden" | "active" | "rounded"; centroid: [number, number] | null }`
  and `Arc = { from: { code: string; lat: number; lng: number }; to: { code: string; lat: number; lng: number }; weight: number }`.
  Auth: 401 when no session (same pattern as `app/api/discover/route.ts`).

- [ ] **Step 1: Implement the route**

- Authenticate via `createServerSupabaseClient()` + `supabase.auth.getUser()`; 401 on missing user.
- `const rows = await supabase.rpc("geo_aggregate")` → map each row to `CountryStat` with `aggregateLabel(Number(r.orbiters))` (from the RPC result; the RPC has no `error` field to check here — if `rows.error` is set, return 500 `"Failed to load globe statistics"`).
- `centroid` = `centroidFor(code)`.
- `Arc`: deterministic aggregate connection lines (PRD §7.3) — pair up to 8 country pairs by `Math.sqrt(a.orbiters * b.orbiters)` descending, only among centroids that exist; `weight` = that product, capped at 1. No individual locations, no realtime data.
- Do **not** return per-country exact counts: `orbiters` is consumed only through `aggregateLabel`; drop the raw number from the response.

- [ ] **Step 2: Verify**

Run: `npm run typecheck && npm run lint`
Expected: PASS.
Manual (dev server + seeded account): `GET /api/elsewhere` returns 200 with `countries` labels per the threshold table and ≥0 arcs; `curl` with no auth returns 401.

- [ ] **Step 3: Commit**

```bash
git add app/api/elsewhere/route.ts
git commit -m "add /api/elsewhere aggregate globe statistics endpoint"
```

---

### Task 4: Globe component (`ElsewhereGlobe.tsx`)

**Files:**
- Create: `public/countries.geojson` (Natural Earth 110m admin-0 countries; ~100–200 KB; copy from `three-globe/example/img` datasets or `naturalearth` — one-time download, commit the file)
- Create: `app/discover/components/ElsewhereGlobe.tsx`

**Interfaces:**
- Consumes: `CountryStat`, `Arc` shapes from Task 3; `COUNTRY_CENTROIDS` (Task 1) not needed here — centroids travel in the stats payload.
- Produces: `<ElsewhereGlobe countries={CountryStat[]} arcs={Arc[]} onCountrySelect={(code: string) => void} onReturnToGlobal={() => void} />` and a named hook `useGlobeRef`-style ref exposing `pointOfView({ lat, lng, altitude }, ms)` via `forwardRef`. The parent (Task 6) mounts it with `next/dynamic(..., { ssr: false })`.

- [ ] **Step 1: Install the dependency**

Run: `npm i react-globe.gl`
Expected: adds `react-globe.gl` to `dependencies`.

- [ ] **Step 2: Implement the component**

- `"use client"`. Fetch `/countries.geojson` once (`useState` + `useEffect`), pass `.features` to `polygonsData`.
- Polygon hover: `polygonAltitude` lifts the hovered country (`0.12` vs `0.02`), `polygonsTransitionDuration={300}`; `onPolygonClick` → `onCountrySelect(properties.ISO_A2)`.
- Auto-rotation: `controls().autoRotate = true`, `autoRotateSpeed = 0.3` (PRD §7.1 "slowly rotating"); pause on first interaction.
- Search/fly-to: when `flyTo: { lat, lng } | null` prop changes, call `globeEl.current.pointOfView({ lat, lng, altitude: 1.5 }, 1000)` (PRD §7.2 smooth rotate+zoom).
- Arcs: `arcsData` with thin, low-opacity styling (`arcDashLength 0.35`, `arcDashGap 0.2`, `arcDashAnimateTime 4000`, `arcsTransitionDuration 0`); endpoints from `Arc.from/to` lat/lng (PRD §7.3 restrained lines).
- Export: `export default Globe` usage inside; forward a ref so the parent can call `pointOfView`.

- [ ] **Step 3: Verify**

Run: `npm run typecheck && npm run lint && npm run build`
Expected: PASS. Build must pass because ESLint blocks Vercel deploys.

- [ ] **Step 4: Commit**

```bash
git add public/countries.geojson package.json package-lock.json app/discover/components/ElsewhereGlobe.tsx
git commit -m "add Elsewhere 3D globe component with country polygons and arcs"
```

---

### Task 5: Exploration panel (`ElsewherePanel.tsx`)

**Files:**
- Create: `app/discover/components/ElsewherePanel.tsx`
- Modify: `app/discover/page.tsx` (type export only, see Step 1)

**Interfaces:**
- Consumes: `CountryStat` (Task 3), `Circle` interface exported from `app/discover/page.tsx` (existing, line 34), `ProfileCard` + `DiscoverStudent` from `app/discover/components/ProfileCard.tsx` (existing), `Button/Select/TextInput/InfoNote` from `@/app/onboarding/components/ui`.
- Produces: `<ElsewherePanel country={CountryStat | null} students={DiscoverStudent[]} onConnect={fn} onAccept={fn} pending={Set<string>} />` with internal tabs `people | communities | circles`. People tab: the aggregate label + `ProfileCard` grid (reused as-is). Circles tab: fetches `/api/circles` itself and renders the same circle rows the discover page already renders. Communities tab: one `InfoNote` — "Communities launch after circles. Explore the circles in the meantime." (Global Constraints scope decision.)

- [ ] **Step 1: Export the `Circle` type**

In `app/discover/page.tsx`, change `interface Circle {` to `export interface Circle {`.

- [ ] **Step 2: Implement the panel**

- Tabs are buttons styled like the discover page's tab chips; "People" is default.
- People tab shows `country.label` under the country name, then the student grid. When `country.kind === "hidden"` show `InfoNote` "There aren't many Orbiters here yet — counts are hidden to protect small groups." (PRD §8).
- Contextual filters (PRD §7.5): reuse the existing discover params from the parent (search box + interest + stage selects stay in the page, filtered to the selected country) — the panel renders `students` only; filtering state stays in `DiscoverPage` (Task 6), no new fetch logic here.
- Circles tab: `useState` + `useEffect` fetch of `/api/circles` (copy the load shape from `DiscoverPage.loadCircles`); render rows with member count / eligibility / join-disabled states — same markup as the circles tab in `DiscoverPage` minus the join action (join happens from the Circles tab there; the panel's circle rows are browse-only to avoid duplicating the join flow).

- [ ] **Step 3: Verify**

Run: `npm run typecheck && npm run lint`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add app/discover/components/ElsewherePanel.tsx app/discover/page.tsx
git commit -m "add Elsewhere country exploration panel with People, Communities, Circles tabs"
```

---

### Task 6: Wire Elsewhere into the Discover page

**Files:**
- Modify: `app/discover/page.tsx`

**Interfaces:**
- Consumes: `ElsewhereGlobe` (Task 4, via `next/dynamic` + `ssr: false`), `ElsewherePanel` (Task 5), `GET /api/elsewhere` (Task 3), `COUNTRY_OPTIONS` (`lib/countries.ts`), `centroidFor` (Task 1, not needed — centroids come from the API payload).
- Produces: the `elsewhere` tab replaced from a plain student list to globe + search + panel.

- [ ] **Step 1: Add the else-state to `DiscoverPage`**

- State: `globeData: { countries: CountryStat[]; arcs: Arc[] } | null`, `selectedCountry: CountryStat | null`, `searchDraft` (existing search box doubles as country search in the elsewhere tab; match against `COUNTRY_OPTIONS` names + codes).
- On `ready`, `GET /api/elsewhere` once → `globeData`.
- `flyTo` = `selectedCountry?.centroid ?? null`; pass to the globe.
- Students in the elsewhere tab: keep the existing `loadStudents` fetch but add `country=XX` when a country is selected (the param already exists, line 131). Clearing the selection → `onReturnToGlobal` → refetch without the param.
- The entry gate (`ready`) must complete before any else-render: the globe and panel live inside the existing `ready` branch, so the `/sign-in` / `/onboarding` redirects (Review Focus item 3) are untouched.

- [ ] **Step 2: Render the else tab**

- Replace the else-tab list with: `dynamic(() => import("./components/ElsewhereGlobe"), { ssr: false, loading: () => <p>Globe loading…</p>, error: () => static-fallback })` — the fallback keeps the country `Select` (from `COUNTRY_OPTIONS`) and `ElsewherePanel` fully usable when WebGL is unavailable (Review Focus item 4).
- Below the globe: the search input, then `ElsewherePanel` with the current `students` (already gated/capped server-side).

- [ ] **Step 3: Verify end-to-end**

Run: `npm test && npm run typecheck && npm run lint && npm run build`
Expected: all PASS.
Manual with a seeded account (`supabase start`, `npm run dev`): open `/discover` → Elsewhere tab: globe rotates; hover lifts a country; click or search "Japan" flies the globe and opens the panel; panel shows the aggregate label, the People tab lists eligible students for that country, and the Circles tab lists circles. No raw per-country numbers or coordinates are visible in the panel or DevTools `/api/elsewhere` response.

- [ ] **Step 4: Commit**

```bash
git add app/discover/page.tsx
git commit -m "wire Elsewhere globe and exploration panel into discover"
```
