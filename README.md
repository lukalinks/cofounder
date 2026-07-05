# Cofoundr ⚡

A complete cofounder-matching web app — think "dating app for founders". Create
a founder profile, swipe through other founders, match when the interest is
mutual, and chat in real time to start building together.

Built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and
**Supabase** (Postgres, Auth, Row Level Security, and Realtime).

---

## Features

- 🔐 **Email/password auth** via Supabase Auth (with email-confirmation support)
- 🧩 **Rich founder profiles** — role, skills, industries, stage, commitment,
  what you're looking for, links, and bio
- 🔥 **Swipe-based discovery** — like/pass through candidate founders, with the
  feed automatically excluding people you've already seen
- 🤝 **Mutual matching** — a Postgres trigger creates a match the moment two
  founders like each other, with an "It's a match!" moment in the UI
- 💬 **Realtime chat** — message your matches with live updates via Supabase
  Realtime
- 🛡️ **Secure by default** — Row Level Security policies enforce that users can
  only see/modify their own data and only chat inside their matches

---

## Project structure

```
app/
  (app)/              # authenticated area (requires login + onboarding)
    discover/         # swipe feed
    matches/          # matches list + [matchId] chat thread
    profile/          # edit your profile
  auth/callback/      # Supabase email-confirmation redirect handler
  login/ · signup/    # auth pages
  onboarding/         # first-run profile setup
  page.tsx            # public landing page
components/           # UI: SwipeDeck, Chat, ProfileForm, ProfileCard, ...
lib/
  supabase/           # browser, server, and middleware Supabase clients
  database.types.ts   # typed schema (keep in sync with SQL)
supabase/migrations/  # SQL schema, RLS policies, triggers, RPCs
scripts/seed.mjs      # optional demo-data seeder
```

---

## Getting started

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com), create a project, and grab your
**Project URL** and **anon public key** from **Project Settings → API**.

### 2. Run the database migrations

In the Supabase dashboard, open the **SQL Editor** and run the files in
`supabase/migrations/` in order:

1. `0001_init.sql` — tables, triggers, RLS policies, realtime
2. `0002_candidates.sql` — the discovery-feed function

> Prefer the CLI? With the [Supabase CLI](https://supabase.com/docs/guides/cli)
> linked to your project, run `supabase db push`.

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

### 4. Install dependencies and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. (Optional) Seed demo founders

So the discovery feed isn't empty, add your **service role key** to
`.env.local` (server-side only — never expose it to the browser):

```
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Then:

```bash
node --env-file=.env.local scripts/seed.mjs
```

This creates six demo founders. Log in as any of them with the password
`password123` (e.g. `ada@cofoundr.dev`).

---

## Auth configuration notes

- By default Supabase requires **email confirmation**. During local development
  you can disable it under **Authentication → Providers → Email** ("Confirm
  email" off) so signups log in immediately.
- If you keep confirmation on, set your site URL and redirect URLs under
  **Authentication → URL Configuration** to include
  `http://localhost:3000/auth/callback` (and your production URL). The app
  already sends users to `/auth/callback` after they click the email link.

## Data model

| Table      | Purpose                                                             |
| ---------- | ------------------------------------------------------------------- |
| `profiles` | One row per user (auto-created on signup via trigger)               |
| `swipes`   | A directional `like`/`pass` from one user about another            |
| `matches`  | Created automatically by a trigger when two users like each other   |
| `messages` | Chat messages, scoped to a match                                    |

Row Level Security ensures:

- profiles are readable by any authenticated user, writable only by their owner
- users can only create/read **their own** swipes
- users can only see matches they belong to
- users can only read/send messages within their own matches

## Testing

The core matching logic (signup → profile trigger, discovery feed, mutual-match
trigger, and all Row Level Security policies) is covered by SQL tests in
`supabase/tests/`.

They run against any Postgres — the `prelude.sql` script stands up a minimal
Supabase-like environment (an `auth` schema, `auth.uid()`, the `authenticated`
role, and the `supabase_realtime` publication) so the real migrations apply
unchanged:

```bash
# with a local postgres running as the `postgres` superuser
createdb cofoundr_test
psql -d cofoundr_test -f supabase/tests/prelude.sql
psql -d cofoundr_test -f supabase/migrations/0001_init.sql -f supabase/migrations/0002_candidates.sql
psql -d cofoundr_test -f supabase/tests/run_tests.sql
```

The suite verifies: profiles are auto-created on signup, the discovery feed
excludes already-swiped users, a match is created only on a mutual like (never
on a pass) and stored as an ordered pair, and that RLS prevents users from
seeing others' matches/messages or acting on another user's behalf.

## Deploying

Deploy to any Node host (e.g. **Vercel**). Set `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_ANON_KEY` as environment variables, and add your deployed
URL to Supabase's allowed redirect URLs.

```bash
npm run build
npm start
```
