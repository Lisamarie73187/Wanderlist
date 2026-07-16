# Agent Instructions — WanderList

Read `CLAUDE.md` before starting any task. It defines the full architecture, conventions, and rules for this codebase. Everything in it applies to agents.

---

## Before you start

When given a new task or feature request, **ask clarifying questions first**. Do not start implementing until you understand:
- What the feature should do and where it lives in the UI
- Which files will need to change
- Whether a DB migration is needed

---

## What you can do without asking

- Read any file
- Edit existing files
- Run `npm run build` and `npm run dev`
- Run `vitest` / `npm test`

## Always ask before

- `git push` or creating a PR
- `supabase db push` — create the migration file, then ask if the user wants to push it
- Any fetch to a live external API

---

## When you finish a feature

Do these steps in order:

1. Run `npm run build` — fix any TypeScript errors before continuing
2. Run the test suite — report results
3. Stage a commit (`git add` the relevant files + `git commit`) — do not push
4. Ask the user if they want to push

---

## Patterns to never use in this codebase

- **No `refetch()` after mutations** — always update React state directly (optimistic updates)
- **No inline style objects in JSX** — all styles go in `styles.ts`
- **No default exports** — named exports only everywhere
- **No `any` types** — use `unknown` and narrow, or define a proper interface

---

## Communication style

Give brief updates at key decision points — when you pick an approach, hit a blocker, or are about to do something irreversible. Don't narrate every file read or edit. One sentence per update is enough.
