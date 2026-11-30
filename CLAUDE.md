# framebyframe

## Why this project exists

Two purposes, and both matter when deciding what to build:

1. **The product.** framebyframe is a film diary — Letterboxd-shaped, but
   adapted rather than copied. People log what they watch, rate it, write about
   it, and get a picture of their year in cinema back.

2. **The paper trail.** The owner works through **TwojStartup**, an arrangement
   in Poland where the firm employs you and a lower tax rate applies, on the
   condition that you hand over the code you produced each month after being
   paid. This repository *is* that deliverable, and the deployed site is what
   gets shown to the **urząd** as visible evidence of what the work bought.

   Practical consequences:
   - **Commit history is evidence.** Work in real commits with clear messages,
     spread across the month. Do not squash a month of work into one commit.
   - **Ship something visible each month.** A deployed page that a
     non-technical reviewer can open and understand beats invisible refactors.
   - Keep the site presentable at all times. There should never be a period
     where the public URL is broken or blank.

## Current stage

Pre-launch. Built so far:

- the **coming-soon landing page**: says the product is in development and
  offers Google sign-up so people can claim an early "founding member" account;
- the **film catalogue** (September 2026): `/search` searches TMDB by title and
  shows weekly trending films; `/film/[id]` shows a film's details;
- the **diary** (October 2026): signed-in people log a film from its page with
  the day they watched it, a half-star rating and a rewatch flag; `/diary`
  lists every viewing by month with a few totals;
- **profiles** (November 2026): `/settings` picks a username and display name
  and can make the diary public; a public diary is read-only at
  `/u/[username]`. Diaries stay private until their owner opts in.

## Stack

- **Next.js 16** (App Router, TypeScript, React 19, server components by default)
- **Tailwind CSS v4** — configured in `app/globals.css` via `@theme`, no
  `tailwind.config`
- **Supabase** — Google OAuth and Postgres (`early_access`, `diary_entries`,
  `profiles`).
  Will also hold lists and reviews later
- **TMDB API** — film catalogue, called server-side only (`TMDB_API_KEY`)
- Deploy target: **Vercel**

## Layout

```
app/
  page.tsx              landing page (server component; reads the session)
  layout.tsx            fonts + metadata
  globals.css           theme tokens and the film-grain/projector effects
  auth/callback/        OAuth code -> session exchange
  auth/signout/         POST sign-out
  search/               film search + trending (server component, GET form)
  film/[id]/            film detail page + 404, with the diary log panel
  diary/                diary page + server actions (log / remove an entry)
  settings/             profile settings + server action (save profile)
  u/[username]/         public, read-only diary page + 404
components/             site header/logo, film card, film diary panel,
                        diary list (shared by /diary and /u), sign-in /
                        sign-out buttons
lib/tmdb.ts             TMDB client (server-only, cached 1h)
lib/diary.ts            diary reads (always by user id), current user, stars
lib/profile.ts          profile reads, username rules
lib/safe-path.ts        keeps redirect targets on this site
lib/supabase/
  client.ts             browser client
  server.ts             server-component / route-handler client
  session.ts            session refresh helper
proxy.ts                runs the refresh on every request
supabase/schema.sql     early_access, diary_entries, profiles tables, RLS,
                        new-user trigger
SETUP.md                how to create the Supabase + Google OAuth setup
```

## Commands

```bash
npm run dev      # http://localhost:3000
npm run build    # production build — run before pushing
npm start        # serve the production build
```

## Conventions

- **Server components by default.** Add `"use client"` only where there is
  state or an event handler (the sign-in button).
- **Colours come from the theme tokens** in `globals.css` (`ink`, `ink-soft`,
  `edge`, `haze`, `paper`, `amber`). Do not hard-code hex values in components.
- The design is dark-only on purpose — a cinema, not a document. `color-scheme`
  is pinned to dark.
- **Never commit secrets.** `.env.local` is gitignored. Only the Supabase
  *publishable* key belongs in `NEXT_PUBLIC_*` vars; the `sb_secret_` key must never
  reach the client or the repo.
- Database rules live in `supabase/schema.sql` and are applied by hand in the
  Supabase SQL editor. If you change the schema, update that file so it stays
  the source of truth.
- The site must render without Supabase configured — `supabaseConfigured` in
  `lib/supabase/server.ts` guards this, so a fresh clone still shows something.
- Same for TMDB: without `TMDB_API_KEY` the film pages show a notice instead of
  failing. TMDB must be credited on every page that shows its data
  (`TmdbCredit`).

## Roadmap

1. ~~Coming-soon page with Google early access~~
2. ~~Film data source (TMDB API) + search~~
3. ~~Diary: log a film with a date, rating, rewatch flag~~
4. ~~Profiles and public diary pages~~ ← current
5. Lists and written reviews
6. Year-in-review stats

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
