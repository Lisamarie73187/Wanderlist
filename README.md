# WanderList

A collaborative travel itinerary planner. Build a day-by-day trip on a map, add places from Google, share it with friends, and plan the budget together.

**Live demo:** _add your Vercel URL here_

<!-- Add a screenshot or GIF: ![WanderList](docs/demo.gif) -->

## Features

- **Try it without an account.** Guests can build a trip locally, then save it by signing up.
- **Day-by-day itinerary** with drag-and-drop reordering across days.
- **Interactive map** (Mapbox) with route lines and driving times between stops.
- **Place search** via Google Places: photos, hours, ratings and websites.
- **Collaboration.** Invite people by email; owners and collaborators have different permissions.
- **Comments with photos** on each place.
- **Shared budget** with expense splitting.
- **AI place suggestions** per day or for the whole trip.

## Tech stack

React 19, TypeScript (strict), Vite, Supabase (Postgres, Auth, Storage), Mapbox GL, Google Places API, Vercel (hosting + serverless functions), Vitest.

## Architecture highlights

- **Optimistic updates, no refetching.** Mutations update React state immediately and persist in the background. State lives in `useState`/hooks plus a small context; there is deliberately no Redux/Zustand/TanStack Query.
- **Security at the database.** Access rules are enforced with Postgres Row Level Security, not duplicated in the client. The service-role key exists only in `api/` serverless functions (used for collaborator invites) and is never bundled for the browser.
- **Design system.** UI primitives in `src/components/ui/` (Text, Stack, Card, Field, Button, ...) are driven by CSS custom-property tokens. `/styleguide` renders every primitive and variant.
- **Shared trip shell.** `TripLayout` + `useTripView` power both the guest and the signed-in trip pages, so the two share one split-pane layout and one set of selection/modal logic.
- **Code splitting** at the route level.

```
src/
  components/   feature components (own folder: index, styles, types, hook) and ui/ primitives
  hooks/        data fetching and shared state (useTrip, useTripView, useComments, ...)
  pages/        route-level screens
  lib/          singleton clients (Supabase, Places)
api/            Vercel functions that need the service-role key
supabase/       SQL migrations
```

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values below
npm run dev                  # http://localhost:5173
```

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Supabase client (browser) |
| `VITE_MAPBOX_TOKEN` | Map and directions |
| `VITE_GOOGLE_PLACES_API_KEY` | Place search |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | API routes only (production / `vercel dev`) |

Apply database migrations with `supabase db push`.

## Scripts

| Command | |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Type-check and production build |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |
