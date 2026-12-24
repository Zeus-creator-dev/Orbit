# confirm-signup — Supabase-side email-confirmation hook

A GoTrue **mailer hook** that automatically confirms a user when they sign up,
so you can complete onboarding in local development **without SMTP**.

Deploy it **only to projects that have no SMTP configured** (development).
In production, leave the mailer hook unset and configure real SMTP — users
then confirm through the standard in-email link and this function is never
involved.

## Why this lives in Supabase, not the app

The application has **zero** part in enabling or triggering this flow. The
decision to auto-confirm lives entirely in Supabase project settings (the
mailer-hook URL + this function's env vars). A production project simply does
not set them. That is what makes the bypass dev-only **by construction**: it
cannot be switched on from the app, so it cannot leak into production through
the app.

## How it stays safe

- GoTrue signs every hook request with the project's **GoTrue secret**. The
  function verifies the HMAC signature in the `x-supabase-signature` header
  (`t=<unix>,v1=<hex>`) and rejects anything not signed by GoTrue, or older
  than 5 minutes (replay window).
- It **fails closed**: if `GOTRUE_SECRET` is not set, it returns `500` and
  confirms nothing.
- It only acts on confirmation events (`user_confirmation` /
  `send_confirmation`); any other mailer-hook event returns `404` so GoTrue
  skips it.
- The service-role key is used **only inside the Supabase-hosted function**.
  It is never shipped to, or referenced by, the client app.

## Deploy (Deno edge function)

From the repo root:

```bash
# 1. Create the function (copies this index.ts into the project)
supabase functions create confirm-signup
supabase functions deploy confirm-signup
```

For a **local dev project**, start it locally instead of deploying:

```bash
supabase functions serve confirm-signup
```

### Function environment variables

Set these on the function (Dashboard → Functions → confirm-signup →
Settings → Secrets, or `supabase config`):

| Variable | Source | Notes |
| --- | --- | --- |
| `GOTRUE_SECRET` | Project Settings → API → GoTrue Secret (JWT secret) | Required; the hook fails closed without it |
| `SUPABASE_URL` | Project Settings → API | Your project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API | Service role key — **secret**, keep it only here |

> For a local dev project, `supabase functions serve` wires these
> automatically from `.env` / `supabase/config.toml`. For a deployed
> (hosted) function you must set them explicitly.

## Point GoTrue at the hook

Dashboard → **Authentication → Email Templates → Confirm signup** (or the
equivalent mailer-hook setting) → set the **Mailer Hook URL** to:

```
<your-project-url>/functions/v1/confirm-signup
```

Now, on that project, signing up confirms the user immediately (no email),
and the app's sign-in (which blocks unconfirmed users) works right away.

## Production

Do **not** set a mailer-hook URL on production projects, and do **not** deploy
this function there. Configure real SMTP instead, so confirmation happens via
the emailed link. Nothing on the app side can enable the bypass — that is the
whole point of keeping it here.
