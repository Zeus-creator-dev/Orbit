# Orbit

Next.js 15 (App Router, TS) + React 19 + Supabase + Tailwind 4 + vitest.

## Commands
- `npm run dev` — dev server
- `npm run build` — production build; ESLint errors block Vercel deploy
- `npm run lint`, `npm run typecheck`, `npm test` (vitest)
- `npm run preview` — starts local Supabase stack

## Gotchas
- Supabase: legacy JWT anon/service keys return 401. Use publishable keys only; the app no longer uses a service-role key.
- `tsconfig.tsbuildinfo` shows as modified — build artifact, ignore.
- Auth: Supabase SSR cookies via `@supabase/ssr` (`lib/createClient`, `lib/createServerSupabaseClient`).
- Globe: `react-globe.gl` loads via `next/dynamic` (`ssr: false`) in `app/discover/components/ElsewhereGlobe.tsx`; its ref type is `MutableRefObject<GlobeMethods | undefined>` and `next/dynamic` has no `error` option in its types (fallback UI lives on the caller).
