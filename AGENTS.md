# AGENTS.md

## Cursor Cloud specific instructions

Cofoundr is a single Next.js 14 (App Router) + TypeScript app backed by **Supabase**
(Postgres, Auth, RLS, Realtime). Supabase is the only backend — there is no separate
API server. Standard commands live in `package.json` (`dev`, `build`, `start`, `lint`,
`typecheck`) and the setup flow is documented in `README.md`.

### Services

| Service | How to run | Notes |
| --- | --- | --- |
| Next.js dev server | `npm run dev` → http://localhost:3000 | Reads `.env.local`. |
| Local Supabase stack | `supabase start` | API `127.0.0.1:54321`, Studio `54323`, Mailpit (email) `54324`, Postgres `54322`. Migrations in `supabase/migrations/` are applied on start. |

Docker and the Supabase CLI are pre-installed in the VM snapshot; only `npm install`
runs on startup via the update script.

### Non-obvious startup caveats

- **Start the Docker daemon manually.** There is no systemd here, so `docker` won't
  work until the daemon is running. Start it once per VM (e.g. in a tmux session):
  `sudo dockerd &`. If you hit `permission denied ... docker.sock`, run
  `sudo chmod 666 /var/run/docker.sock` (the daemon resets ownership on restart).
- **`supabase start` is required for any real testing.** The app cannot render the
  authenticated area (discover/matches/chat) without a reachable Supabase.
- **Grants gotcha (important).** Recent Supabase is "secure by default": new tables in
  the `public` schema only get `Dxtm` for `anon`/`authenticated`/`service_role`, not
  `SELECT/INSERT/UPDATE/DELETE`. Without the DML grants the app and seed script fail
  with `permission denied for table profiles`. `supabase/seed.sql` (auto-run after
  migrations on `supabase start` / `supabase db reset`) applies these grants for local
  dev, mirroring hosted behavior. It is local-only — `supabase db push` never sends it
  to a remote project.
- **`.env.local`** (gitignored) must point at the local stack. Use the `API_URL`,
  `ANON_KEY`, and `SERVICE_ROLE_KEY` printed by `supabase start` for
  `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
  `SUPABASE_SERVICE_ROLE_KEY` respectively.
- **Email confirmation is off locally** (`enable_confirmations = false` in
  `supabase/config.toml`), so signups log in immediately. Confirmation emails (if
  enabled) land in Mailpit at `54324`, not a real inbox.
- **Seed demo founders** (optional, makes the discover feed non-empty):
  `node --env-file=.env.local scripts/seed.mjs`. Log in as any demo account
  (e.g. `ada@cofoundr.dev`) with password `password123`. Re-run after a `db reset`.
