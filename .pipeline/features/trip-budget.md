Add a shared trip budget and expense-splitting feature to WanderList. Any logged-in trip member (owner or collaborator) can log expenses, tag them optionally to a place in the itinerary, choose which members to split with, and see a settlement summary showing who owes whom at the end of the trip.

## User experience

The left panel (currently always the itinerary list) gains a "Budget" tab. Clicking it swaps the itinerary list for the Budget panel — the map stays visible on the right unchanged. A back arrow in the Budget panel returns to the list. On mobile, "Budget" is added as a third option in the List / Map toggle at the bottom.

Inside the Budget panel:

- A list of all expenses for the trip, grouped by place (place name as section header; expenses with no place tagged appear under "Other").
- Each expense shows: description, who paid, amount, how many people it's split among.
- The payer of an expense sees edit and delete icons on their own rows. Other members see the row read-only.
- An "Add Expense" button opens an inline form with: description (text), amount (USD, numeric), place (dropdown of trip places — optional, defaults to none), split with (checkboxes listing all trip members by email, all checked by default).
- A "Settlements" section at the bottom calculates the minimum transfers to make everyone even. Example: "Sarah owes Lisa $24.00".

## Technical approach

### Database migration
Create `supabase/migrations/TIMESTAMP_add_trip_expenses.sql`:
```sql
CREATE TABLE trip_expenses (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id     uuid REFERENCES trips(id) ON DELETE CASCADE,
  place_id    uuid REFERENCES places(id) ON DELETE SET NULL,  -- nullable
  paid_by     uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  amount      numeric(10,2) NOT NULL CHECK (amount > 0),
  description text NOT NULL,
  split_with  uuid[] NOT NULL,
  created_at  timestamptz DEFAULT now()
);
ALTER TABLE trip_expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "expenses_select" ON trip_expenses FOR SELECT USING (is_trip_member(trip_id));
CREATE POLICY "expenses_insert" ON trip_expenses FOR INSERT WITH CHECK (auth.uid() = paid_by AND is_trip_member(trip_id));
CREATE POLICY "expenses_update" ON trip_expenses FOR UPDATE USING (auth.uid() = paid_by) WITH CHECK (auth.uid() = paid_by);
CREATE POLICY "expenses_delete" ON trip_expenses FOR DELETE USING (auth.uid() = paid_by);
```

### Types (`src/types.ts`)
Add:
```ts
export interface Expense {
  id: string;
  tripId: string;
  placeId: string | null;
  paidBy: string;
  paidByEmail: string;
  amount: number;
  description: string;
  splitWith: string[];
  createdAt: string;
}

export interface Settlement {
  fromEmail: string;
  toEmail: string;
  amount: number;
}
```

### Hook: `src/hooks/useExpenses.ts`
- Accepts `tripId: string` and `members: { user_id: string; email: string }[]`
- Fetches all expenses for the trip from `trip_expenses` on mount
- Maps DB rows to `Expense` objects, joining `paidByEmail` from the members list
- Exports:
  - `expenses: Expense[]`
  - `addExpense(data: Omit<Expense, 'id' | 'createdAt' | 'paidByEmail'>): void` — optimistic insert
  - `updateExpense(id: string, data: Partial<Omit<Expense, 'id' | 'createdAt'>>): void` — optimistic update
  - `deleteExpense(id: string): void` — optimistic delete
  - `settlements: Settlement[]` — computed via the minimum-transfer algorithm:
    1. For each expense, each user in `splitWith` owes `amount / splitWith.length` to `paidBy`
    2. Build a net balance map: positive = owed money, negative = owes money
    3. Greedily match largest debtor to largest creditor until all balances < $0.01
    4. Emit one `Settlement` per transfer

### Component: `src/components/BudgetPanel/`
Follow the module pattern exactly:
- `index.tsx` — JSX only, imports from sibling files
- `styles.ts` — all style objects as exported React.CSSProperties constants, no inline styles in JSX
- `types.ts` — `BudgetPanelProps` interface
- `useBudgetPanel.ts` — all state, handlers, derived values

`BudgetPanelProps`:
```ts
export interface BudgetPanelProps {
  tripId: string;
  places: Place[];
  members: { user_id: string; email: string }[];
  currentUserId: string;
  onBack: () => void;
}
```

The hook (`useBudgetPanel`) calls `useExpenses` internally and manages:
- `showForm: boolean` — add/edit form visibility
- `editingExpense: Expense | null` — which expense is being edited (null = adding new)
- form field state: `description`, `amount`, `placeId`, `splitWith`
- `handleSubmit` — calls `addExpense` or `updateExpense` then closes the form
- `handleDelete(id)` — calls `deleteExpense`

### TripPage / ItineraryList wiring

In `src/hooks/useTripPage.ts`:
- Add `activeLeftPanel: 'list' | 'budget'` state (default `'list'`)
- Fetch collaborators list (already done for CollaboratorsPanel) and expose as `members`

In `src/pages/TripPage.tsx`:
- The left 460px column renders `<ItineraryList>` when `activeLeftPanel === 'list'` and `<BudgetPanel>` when `activeLeftPanel === 'budget'`
- Pass `onOpenBudget={() => setActiveLeftPanel('budget')}` to `ItineraryList`
- Pass `onBack={() => setActiveLeftPanel('list')}` to `BudgetPanel`
- Mobile toggle: add a third "Budget" button alongside List/Map

In `src/components/ItineraryList/index.tsx` and `types.ts`:
- Add optional `onOpenBudget?: () => void` prop
- Add a "Budget" button in the header actions row (only shown when `onOpenBudget` is provided and user is logged in)

## Constraints
- All state and handlers in hook files — none in index.tsx
- No inline style objects in JSX — define in styles.ts
- Optimistic state updates after all mutations — never call refetch()
- No default exports
- No `any` types
- Max 200 lines per file — split into additional files if exceeded

Run `npm run build` at the end to confirm no TypeScript errors.
