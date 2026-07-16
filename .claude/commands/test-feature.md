Write tests for the feature the user names (or for the place-rankings feature if no argument is given), then run the suite and confirm everything passes.

## Project test setup

- **Runner**: Vitest with `globals: true`, environment `node`
- **Config**: `vitest.config.ts` at root — `@vitejs/plugin-react` plugin, setup file at `src/test/setup.ts`
- **Run command**: `npx vitest run`
- **Existing test**: `src/hooks/useRankings.test.ts`

## Place-rankings feature context

The feature is entirely client-side. Read `src/hooks/useRankings.ts` before writing tests — the actual implementation uses **localStorage**, not Supabase (ignore the Supabase mocks in the existing test file, which are stale).

Key behaviour to verify:
1. `getRank(placeId)` returns `null` when nothing is stored
2. `setRank(placeId, rank)` persists the rank to localStorage and the hook reflects it immediately
3. Clicking the same rank again (`setRank(placeId, null)`) removes the entry
4. Switching ranks replaces the previous value
5. Rankings survive a hook re-initialisation (simulate by reading from localStorage again)

## How to write tests for this project

- Test files live next to the thing they test or in `src/hooks/` for hooks
- Use `describe` / `it` blocks and Vitest's `expect`
- For hooks: test the **state logic directly** (no `renderHook`, no DOM) — call the function that sets state and assert the resulting state object
- Mock `localStorage` with `vi.stubGlobal` or a `Map`-backed fake if needed; restore with `vi.unstubAllGlobals()`
- Do **not** mock Supabase unless the implementation actually calls it
- Do **not** add `@testing-library/react` or `jsdom` — the env is `node`
- No `any` types in test files

## Steps

1. Read `src/hooks/useRankings.ts` to understand the current implementation
2. Read `src/hooks/useRankings.test.ts` to see what already exists
3. Determine which cases are missing or incorrect given the real implementation
4. Update or replace `src/hooks/useRankings.test.ts` so the tests match the actual code
5. Run `npx vitest run` and fix any failures
6. Report: how many tests pass, what was added or changed, and any edge cases left uncovered
