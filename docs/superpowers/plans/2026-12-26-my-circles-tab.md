# My Circles Tab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A fifth Discover tab, "My Circles", listing only the circles the student has joined, each with a Chat button that opens the `/circles/[id]` chat interface (members list + history + realtime).

**Architecture:** Client-side filter of the existing `/api/circles` payload (`joined: true`) — no new API, no new DB objects. Renders the same circle cards as the "Circles" tab via `CircleAction` (already shows "Chat" when `joined`).

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, existing DiscoverPage state.

**Spec:** User request 2026-12-26: "a tab where you can view the communities and circles that a student is a part of and see the chat interface."

## Global Constraints

- One file touched: `app/discover/page.tsx`.
- Reuse existing state (`circles`, `circlesLoading`, `circleBusy`, `loadCircles`, `joinCircle`), `CircleAction`, `EmptyState`, `InfoNote`.
- No new dependencies, no new API routes.
- Existing tabs (orbit/around/elsewhere/circles) behavior unchanged.

## Review Focus

- Joined list empty → empty state must invite, not error.
- Joining from "Circles" tab must appear in "My Circles" without refetch (`joined` flag is shared state).
- `loadCircles` effect must fire for BOTH `circles` and `mine` tabs or the tab shows stale/empty.
- Chat route is client-gated: `/circles/[id]` verifies membership server-side; a user who left the circle (future leave feature) lands on an error note, not a crash.
- Tab order/label matches app tone: "My Circles" with the existing icon style.

---

### Task 1: Add "My Circles" tab to DiscoverPage

**Files:**
- Modify: `app/discover/page.tsx`

**Interfaces:**
- Consumes: `circles: Circle[]`, `loadCircles`, `CircleAction`, `EmptyState`
- Produces: tab id `"mine"` in `Tab` union; `TABS` entry; filtered render branch

- [ ] **Step 1: Extend `Tab` type and `TABS`**

`type Tab = "orbit" | "around" | "elsewhere" | "circles" | "mine";` Add to `TABS`: `{ id: "mine", label: "My Circles", icon: MessagesSquare }` (import `MessagesSquare` from lucide-react, keep `MessageCircle` for Circles). Position after `circles`.

- [ ] **Step 2: Make circle loading + gating cover the new tab**

In the two effects that gate on `tab === "circles"` / `tab !== "circles"` (load effect + loadStudents skip), treat `"mine"` identically to `"circles"`:
- `useEffect` for `loadCircles`: `if (!ready || (tab !== "circles" && tab !== "mine")) return;`
- `loadStudents` skip effect: `if (!ready || tab === "circles" || tab === "mine") return;`
- The page-wide loading gate `if (!ready || (loading && students.length === 0 && tab !== "circles" && tab !== "elsewhere"))` — add `&& tab !== "mine"` so the tab renders its own loading state.
- Error retry button: `(tab === "circles" || tab === "mine" ? loadCircles() : loadStudents())`.

- [ ] **Step 3: Render branch for the new tab**

In the circles render block, add `tab === "mine" ? ( … ) : ( existing circles block )`:
- `joined = circles.filter(c => c.joined)`
- Loading → same "Loading circles…" line; `circlesLoading` drives it.
- `joined.length === 0` → `EmptyState`-style block: title "No circles yet", note "Join a Connection Circle from the Circles tab — it'll show up here." plus a `Button`/link that calls `setTab("circles")`.
- Else: same card markup as Circles tab (topic, description, prompt, member count, `CircleAction` with `router`) — because every card is joined, `CircleAction` renders the "Chat" button → `/circles/${c.id}`.

- [ ] **Step 4: Verify**

Run `npx tsc --noEmit` then `npm run build`. Both pass, no new lint errors.

- [ ] **Step 5: Commit**

```bash
git add app/discover/page.tsx
git commit -m "feat(discover): add My Circles tab listing joined circles with chat entry"
```
