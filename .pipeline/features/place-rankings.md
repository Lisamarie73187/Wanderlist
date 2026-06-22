Add a place ranking feature to WanderList. Any visitor — including anonymous users who arrive via a shared link with no account — can rank each place card with one of three options: "Let's do it" (rank 1), "Like it" (rank 2), or "Maybe next time" (rank 3).

**User experience:**
- Three small pill-style toggle buttons appear at the bottom of each `PlaceCard`
- The user clicks a button to assign that rank to the place; clicking the same button again deselects it
- The selected button highlights using the day's accent color; unselected buttons appear as muted outlines
- Rankings persist across page refreshes for that visitor
- No login or account required — rankings are personal and local to the visitor's browser
- The ranking UI is visible to all visitors: owner, collaborator, or anonymous shared-link user

**Technical approach:**
- Store rankings in `localStorage` as a JSON object keyed by place ID: `{ [placeId]: 1 | 2 | 3 }`
- Create `src/hooks/useRankings.ts` — a shared hook that reads and writes localStorage, keeps rankings in React state so the UI updates immediately, and exports `getRank(placeId: string): 1 | 2 | 3 | null` and `setRank(placeId: string, rank: 1 | 2 | 3 | null): void`
- Add ranking UI to `src/components/PlaceCard/index.tsx` — wire logic through `src/components/PlaceCard/usePlaceCard.ts`, add button styles to `src/components/PlaceCard/styles.ts`, add any new prop or local types to `src/components/PlaceCard/types.ts`
- The `accentColor` prop is already available in `PlaceCard` — use it for the active button highlight
- Button labels: "Let's do it", "Like it", "Maybe next time"
- No database changes, no Supabase writes, no API routes — rankings are entirely client-side and private to each visitor's browser

**Constraints:**
- Follow the component module pattern: no inline styles in JSX, no logic or state in `index.tsx`, all state and handlers in the hook file
- No default exports, no `any` types
- Split any file that exceeds 200 lines after the change

Run `npm run build` at the end to confirm no TypeScript errors.
