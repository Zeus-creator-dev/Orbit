# Orbit

> Existing social environments limit who students meet; niche interests and projects make relevant connections harder to find. Orbit prioritises discovery and genuine interaction over passive consumption and follower counts.

Student discovery and connection platform for high school and university students.

## Getting Started

### Prerequisites

- Node.js 18+ (use [nvm](https://nodejs.org/en/download/package-manager#nodejs-version-manager) or [fnm](https://fnm.vercel.app/))
- Supabase account and project

### Setup

1. **Clone the repo and install dependencies**
   ```bash
   cd /home/ezngi/code/Orbit
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your Supabase credentials
   # Find these at: Supabase Dashboard → Project Settings → API
   ```

3. **Apply database schema**
   ```bash
   # Option A: Via Supabase CLI (recommended for local dev)
   supabase db push           # Pushes migrations to local DB
   supabase db reset          # Reset local DB (for clean slate)

   # Option B: Via Supabase Dashboard SQL editor
   # Run migrations/001_init.sql, then migrations/002_rls.sql
   # Then run seed.sql for demo data
   ```

4. **Start development server**
   ```bash
   npm run dev
   # Open http://localhost:3000
   ```

### Project Structure

```
app/                    # Next.js App Router pages
  onboarding/           # 9-step onboarding wizard (Stage 4)
  discover/             # Around Me / Elsewhere / Find Your Orbit
lib/                    # Shared utilities (supabase client, validations)
supabase/
  migrations/           # Database migrations (idempotent, versioned)
  seed.sql              # Demo data: 5 circles, catalogue, notes
```

### Available Scripts

| Script | Description |
|-------|-------------|
| `npm run dev` | Starts Next.js dev server |
| `npm run build` | Type-checks and builds for production |
| `npm run lint` | Runs ESLint |

### Known Limitations (MVP)

- Age band is self-declared (not verified) — documented limitation
- No GPS or live location
- Demo email verification bypass (server-side env-controlled) — must be **disabled in production**
- Connections require mutual acceptance before messaging
- Under-18 users may only message within same age band

## Architecture

- **Frontend**: Next.js App Router, React 19, TypeScript, Tailwind CSS
- **Database**: Supabase Postgres with RLS policies
- **Auth**: Supabase Auth (email/password only for MVP)
- **Security**: All privacy/age rules enforced server-side via RLS

## Roadmap

See `.claude/projects/-home-ezngi-code-Orbit/memory/repo-assessment.md` for staged implementation plan.