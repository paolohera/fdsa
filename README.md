# FDSA Website and Admin Portal

Public website and admin dashboard for the FDSA Flight Dynamics School of
Aeronautics. Built with Next.js 16 (App Router), React 19, Supabase and
Tailwind CSS 4.

## Layout

- `src/app/(site)/` — public pages
- `src/app/admin/` — login and dashboard
- `src/lib/supabase/` — browser, server, static and session clients
- `src/proxy.ts` — rate limiting, security headers, session refresh and
  `/admin` protection
- `supabase/migrations/` — SQL migrations. These do not create the whole
  database from scratch.

## Setup

1. Copy `.env.local.example` to `.env.local` and fill in every value
   (Supabase, Upstash Redis and Cloudflare Turnstile).
2. Run `npm install`, then `npm run dev`.
3. Visit `/admin/login`.

## Roles

The dashboard and admin server actions require a signed-in user with a row in
`profiles` whose `role` is not `viewer`. Some actions, such as editing program
content, are stricter. Row-level security in Supabase should enforce the same
rules on the database and storage.
