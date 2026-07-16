import type { Place, Expense } from '../../types';

export interface Member {
  user_id: string;
  email: string;
}

export interface BudgetPanelProps {
  tripId: string;
  places: Place[];
  members: Member[];
  currentUserId: string;
  onBack: () => void;
}

export interface ExpenseFormState {
  description: string;
  amount: string;
  placeId: string;
  splitWith: string[];
}

export interface UseBudgetPanelReturn {
  expenses: Expense[];
  settlements: import('../../types').Settlement[];
  showForm: boolean;
  editingExpense: Expense | null;
  form: ExpenseFormState;
  setForm: React.Dispatch<React.SetStateAction<ExpenseFormState>>;
  handleOpenAdd: () => void;
  handleOpenEdit: (expense: Expense) => void;
  handleCloseForm: () => void;
  handleSubmit: (e: React.FormEvent) => void;
  handleDelete: (id: string) => void;
  toggleSplitMember: (userId: string) => void;
}
