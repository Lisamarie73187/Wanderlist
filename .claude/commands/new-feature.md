Implement the feature described by the user. Follow these rules from CLAUDE.md:

- State updates must be optimistic — update React state directly, never call refetch() after a mutation
- Any new component over 200 lines must be split into the module pattern (folder with index.tsx, styles.ts, types.ts, hook file)
- Logic and data fetching go in a hook, not the component
- Style objects go in styles.ts, not inline in JSX
- Google Places API calls go browser-side via src/lib/placesApi.ts
- Only use /api/ serverless routes if the Supabase service role key is required
- Use proper TypeScript types — no `any`
- Run `npm run build` at the end to verify no errors
