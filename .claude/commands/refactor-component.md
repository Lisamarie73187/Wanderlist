Refactor the component given by the user (or the currently open file) into the WanderList component module pattern:

1. Create a folder `src/components/ComponentName/`
2. Split into exactly these files:
   - `index.tsx` — JSX only, imports everything from sibling files
   - `styles.ts` — all style objects as exported `React.CSSProperties` constants
   - `types.ts` — props interface and any local types
   - `useComponentName.ts` — all state, handlers, data fetching, derived values

Rules:
- No inline style objects in JSX — every style must be imported from styles.ts
- No useState/useEffect/handlers in index.tsx — everything goes in the hook
- The hook returns exactly what the component needs to render
- Update any imports in other files that referenced the old component path
- Run `npm run build` at the end to verify no TypeScript errors
- Do not change any visible behavior or UI
