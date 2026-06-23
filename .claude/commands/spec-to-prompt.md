The user has given you a rough feature idea. Before writing the prompt, ask clarifying questions to fill in any gaps.

## Step 1 — Ask questions

Read the user's rough input and identify what is ambiguous or underspecified. Ask only the questions that matter for implementation. Good questions to consider (ask only the ones that apply):

- Who can use this feature? (owner only, collaborators, anonymous shared-link visitors, everyone?)
- Should data persist? If so, where — localStorage (no login needed) or Supabase (requires account)?
- What does the UI look like — where does it appear, what does the user click or see?
- Are there any edge cases to handle (empty states, undo, limits)?
- Should this be visible to others or private to each visitor?

Ask all relevant questions in one message. Wait for the user's answers before continuing.

## Step 2 — Write the prompt

Once the user has answered, rewrite their idea into a clear, actionable implementation prompt that another Claude instance could execute directly.

The prompt should include:
- A plain-English description of what the feature does and who uses it
- How it works from the user's perspective (no emojis)
- The technical approach, referencing actual files in this codebase where relevant
- Constraints from CLAUDE.md:
  - Every component lives in its own folder with index.tsx, styles.ts, types.ts, and a hook file
  - No inline style objects in JSX — define in styles.ts
  - No logic or state in index.tsx — everything in the hook
  - Optimistic state updates after mutations — never call refetch()
  - Google Places API is browser-side only via src/lib/placesApi.ts
  - Only use /api/ serverless routes if the Supabase service role key is required
  - No TanStack Query, Zustand, or Redux
  - No default exports
  - No `any` types
  - Max 200 lines per file — split if exceeded
- End with: "Run `npm run build` at the end to confirm no TypeScript errors."

Do NOT implement anything.

## Step 3 — Save the file

After writing the prompt:
1. Derive a short kebab-case feature name from the input (e.g. "place-rankings")
2. Save the prompt to `.pipeline/features/[feature-name].md`
3. Tell the user the file was saved and they can run `/new-feature` with it

User's rough input:
$ARGUMENTS
