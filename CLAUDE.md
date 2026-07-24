# WanderList

React + TypeScript + Vite + Supabase + Mapbox travel itinerary app.

## Commands

```bash
npm run dev        # start dev server (port 5173) — plain Vite, NOT vercel dev
npm run build      # production build + type check
```

Always run `npm run build` before committing to catch TypeScript errors.

---

## Architecture

```
src/
  components/
    ui/           # design-system primitives (Page, Stack, Row, Text, Card, Field,
                   # Input, TextArea, Select, Button) — see Design System below
    TripLayout/   # shared split-pane shell (GuestTripPage + TripPage)
    ...           # feature components, each in its own folder (styles.ts convention)
  hooks/          # shared custom hooks (useTrip, useAuth, useDistances)
  pages/          # route-level components (TripPage, DashboardPage, GuestTripPage,
                   # InvitePage, StyleguidePage) — built from ui/ primitives
  lib/            # singleton clients (supabase.ts, placesApi.ts)
  styles/
    tokens.css    # design tokens as CSS custom properties — imported once in main.tsx
  types.ts        # shared TypeScript types (Trip, Place)
api/              # Vercel serverless functions — service role key only
  collaborators/
  _lib/           # supabaseAdmin.ts — never import in browser code
supabase/
  migrations/     # SQL migrations — apply with `supabase db push`
```

---

## Design System

All new UI — pages first, feature components as they're touched — should be built from the primitives in `src/components/ui/`, not raw `<div>`s with inline styles.

- **Tokens** live in `src/styles/tokens.css` as CSS custom properties (`--space-*`, `--font-size-*`, `--weight-*`, `--color-*`, `--radius-*`, `--shadow-*`), imported once in `main.tsx`. Every primitive's CSS references a token — never a raw px/hex value.
- **Primitives**: `Page` (shell — `background`, `align`, `title`/`subtitle`), `Stack`/`Row` (flex layout — `gap`/`align`/`justify`), `Text` (all text — `variant`: title/heading/subheading/body/caption/label, plus `tone` and `weight`), `Card` (surface — `tone`/`radius`/`padding`/`elevation`), `Field` (label + control + helper/error, wires `htmlFor`/`aria-describedby`/`aria-invalid` automatically), `Input`/`TextArea`/`Select`, `Button` (`variant`: primary/secondary, `loading`).
- **Each primitive** is `ComponentName.tsx` + co-located `ComponentName.css`, forwards `ref`, extends the native element's props, accepts `className`/`style` (both applied after the base class/token styles so callers can still override), renders variants as `data-*` attributes — never conditional className strings.
- **`/styleguide` route** renders every primitive and every variant — check it after changing a primitive.
- **`TripLayout`** (`src/components/TripLayout/`) is the shared split-pane shell for `GuestTripPage` and `TripPage` — same container/left-panel/map-pane/mobile-nav, different left-panel content and modals passed as props/children. Reach for it (or extend it) rather than re-implementing a split-pane page.
- **Feature components** (modals, panels, `PlaceCard`, `ItineraryList`, `MapView`, etc.) still use the `styles.ts` convention below — they haven't been migrated to `ui/` primitives yet. Prefer primitives for new UI inside them where it fits without a big rewrite; don't block unrelated work on migrating them.

---

## Component Conventions

This section covers **feature components** (modals, panels, cards — anything under `src/components/` other than `ui/` and `TripLayout/`). Pages are built directly from `ui/` primitives and have no `styles.ts` — see Design System above.

Every feature component lives in its own folder with exactly these files:

```
src/components/ComponentName/
  index.tsx             # JSX — may hold simple local UI logic; data fetching lives in the hook
  styles.ts             # all style objects as exported React.CSSProperties constants
  types.ts              # props interface and any component-local types
  useComponentName.ts   # data fetching and service calls (Supabase, API, Mapbox)
```

- **Named exports only** — no default exports
- **Max 200 lines per file** — split into a new file if exceeded
- **No inline style objects in JSX** — import from `styles.ts`
- **Import styles as a namespace** — `import * as styles from './styles'`, then reference `styles.pageStyle`. Never destructure named style exports (`import { pageStyle } from './styles'`).
- **Data fetching and service calls belong in the hook** — Supabase, API routes, and Mapbox calls go through `useComponentName.ts`, never inline in `index.tsx`. Plain UI helpers and simple handlers don't need to be in a hook.
- **Props interface named `{Component}Props`** — e.g. `PlaceCardProps`
- **Destructure props** in the function signature

```tsx
// index.tsx — Good
import * as styles from './styles';

export function PlaceCard({ place, onSelect, isSelected = false }: PlaceCardProps) {
  const { handleClick } = usePlaceCard({ place, onSelect, isSelected });
  return <div style={styles.card} onClick={handleClick}>{place.name}</div>;
}
```

---

## State Management

- **Local state**: `useState` / `useReducer` — in a hook when tied to data fetching, otherwise fine in the component
- **Server state**: direct Supabase calls inside custom hooks — always optimistic
- **No TanStack Query, Redux, or Zustand** — do not introduce them

### Optimistic updates — always, never refetch

After any mutation update React state directly. Never call `refetch()` after a mutation — it causes a full reload.

```ts
// ✅ correct
setPlaces((prev) => [...prev, newPlace]);

// ❌ wrong
await supabase.from('places').insert(...);
refetch();
```

---

## Supabase

- Client singleton lives in `src/lib/supabase.ts` — never call `createClient` inline in components
- Use `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` env vars in the browser
- RLS is enforced at the database level — do not replicate access logic in the app
- All Supabase calls go through hooks — never call `supabase` directly in components
- `supabaseAdmin` (service role) lives in `api/_lib/supabaseAdmin.ts` — never import in browser code

---

## Google Places API

- Called **browser-side only** via `src/lib/placesApi.ts` using `VITE_GOOGLE_PLACES_API_KEY`
- Never proxy through an API route
- Returns `PlaceSearchResult[]` with `name`, `address`, `coordinates`, `website`, `phone`, `rating`, `hours`, `photoUrl`, `description`

---

## API Routes (`/api/`)

Only use Vercel serverless functions when the **Supabase service role key** is required (e.g. looking up a user by email for collaborator invite). Everything else is browser-side.

API routes only run in production or `vercel dev` — plain `npm run dev` does not run them.

---

## Mapbox

- Access token set once via `VITE_MAPBOX_TOKEN`
- Map instance managed in `MapView` component with `useRef`
- Place coordinates stored as `[lng, lat]` tuple — `[number, number]`
- Driving distances fetched via Mapbox Directions API in `src/hooks/useDistances.ts`

---

## TypeScript

- Strict mode enabled — do not use `any`; use `unknown` and narrow, or proper types
- Prefer `interface` over `type` for object shapes
- Shared types live in `src/types.ts`
- `rowToPlace(row)` in `useTrip.ts` is the single place that maps DB rows to `Place` objects
- **Use arrow functions** for handlers, helpers, and hooks — assign to a `const` rather than using `function` declarations. React components (`export function ComponentName`) and style factories (`export function get{X}Style`) stay as `function` declarations.

---

## Data Model

### Place
```ts
interface Place {
  id: string;
  tripId: string;
  name: string;
  address: string;
  coordinates: [number, number]; // [lng, lat]
  day: number;
  orderIndex: number;
  website?: string;
  phone?: string;
  rating?: number;
  reviewCount?: number;
  category?: string;
  description?: string;
  longDescription?: string;
  photoUrl?: string;
  menuUrl?: string;       // fallback website URL when Google doesn't provide one
  appointments?: 'Required' | 'Recommended' | 'walk ins';
  hours?: string;
  notes?: string[];       // stored as JSON string in DB, parsed in rowToPlace
  googlePlaceId?: string;
}
```

### Notes field
Stored as a JSON-stringified array in the Supabase `notes` text column. Always serialize with `JSON.stringify(notes)` and parse with a try/catch fallback to a single-item array.

### Day colors (10 days max)
```ts
const DAY_COLORS = [
  '#7c3aed', '#0d9488', '#db2777', '#ea580c', '#2563eb',
  '#16a34a', '#dc2626', '#ca8a04', '#0891b2', '#9333ea',
];
```
Defined in both `ItineraryList` and `MapView` — keep them in sync.

---

## Environment Variables

| Variable | Where used |
|---|---|
| `VITE_SUPABASE_URL` | browser + API routes |
| `VITE_SUPABASE_ANON_KEY` | browser |
| `VITE_MAPBOX_TOKEN` | browser |
| `VITE_GOOGLE_PLACES_API_KEY` | browser |
| `SUPABASE_URL` | API routes (non-VITE alias) |
| `SUPABASE_SERVICE_ROLE_KEY` | API routes only — never in browser |

---

## Git

- Commit messages: short imperative summary + bullet details for larger changesets
- Always run `npm run build` before committing
- Push to `main` triggers Vercel auto-deploy

---

## Do NOT

- Do not call `createClient` outside of `src/lib/supabase.ts`
- Do not call `supabase` directly in components — use hooks
- Do not import `supabaseAdmin` in any browser-side file
- Do not call `refetch()` after mutations — use optimistic state updates
- Do not proxy Google Places API through serverless functions
- Do not build new page UI from raw `<div>`s and inline styles — use the `src/components/ui/` primitives
- In feature components still on the `styles.ts` convention: do not use inline style objects in JSX — define in `styles.ts`
- Do not destructure style imports — use `import * as styles from './styles'` and reference `styles.<name>`
- Do not use default exports
- Do not use `function` declarations for handlers, helpers, or hooks — use arrow functions (components and style factories excepted)
- Do not use `any` without a justifying comment
- Do not use `vercel dev` for local development — use `npm run dev`
- Do not add Tailwind, TanStack Query, Zustand, or Redux
