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
  components/     # reusable UI components, each in its own folder
  hooks/          # shared custom hooks (useTrip, useAuth, useDistances)
  pages/          # route-level components (TripPage, DashboardPage, LandingPage)
  lib/            # singleton clients (supabase.ts, placesApi.ts)
  types.ts        # shared TypeScript types (Trip, Place)
api/              # Vercel serverless functions — service role key only
  collaborators/
  _lib/           # supabaseAdmin.ts — never import in browser code
supabase/
  migrations/     # SQL migrations — apply with `supabase db push`
```

---

## Component Conventions

Every component lives in its own folder with exactly these files:

```
src/components/ComponentName/
  index.tsx             # JSX only — imports from sibling files, no logic
  styles.ts             # all style objects as exported React.CSSProperties constants
  types.ts              # props interface and any component-local types
  useComponentName.ts   # all state, handlers, derived values, data fetching
```

- **Named exports only** — no default exports
- **Max 200 lines per file** — split into a new file if exceeded
- **No inline style objects in JSX** — import from `styles.ts`
- **No `useState`/`useEffect`/handlers in `index.tsx`** — everything in the hook
- **Props interface named `{Component}Props`** — e.g. `PlaceCardProps`
- **Destructure props** in the function signature

```tsx
// index.tsx — Good
export function PlaceCard({ place, onSelect, isSelected = false }: PlaceCardProps) {
  const { handleClick, cardStyle } = usePlaceCard({ place, onSelect, isSelected });
  return <div style={cardStyle} onClick={handleClick}>{place.name}</div>;
}
```

---

## State Management

- **Local state**: `useState` / `useReducer` in hooks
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
- Do not use inline style objects in JSX — define in `styles.ts`
- Do not use default exports
- Do not use `any` without a justifying comment
- Do not use `vercel dev` for local development — use `npm run dev`
- Do not add Tailwind, TanStack Query, Zustand, or Redux
