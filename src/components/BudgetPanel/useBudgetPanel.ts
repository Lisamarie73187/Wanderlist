import { useExpenses } from '../../hooks/useExpenses';
import type { Expense } from '../../types';
import type { BudgetPanelProps, ExpenseFormState } from './types';

export const useBudgetPanel = ({
  tripId, members,
}: Pick<BudgetPanelProps, 'tripId' | 'members'>) => {
  const { expenses, addExpense, updateExpense, deleteExpense, settlements } = useExpenses(tripId, members);

  const saveExpense = (
    form: ExpenseFormState,
    currentUserId: string,
    editingExpense: Expense | null,
  ) => {
    const amount = parseFloat(form.amount);
    if (!form.description.trim() || isNaN(amount) || amount <= 0 || form.splitWith.length === 0) return false;

    if (editingExpense) {
      updateExpense(editingExpense.id, {
        description: form.description.trim(),
        amount,
        placeId: form.placeId || null,
        splitWith: form.splitWith,
      });
    } else {
      addExpense({
        tripId,
        paidBy: currentUserId,
        description: form.description.trim(),
        amount,
        placeId: form.placeId || null,
        splitWith: form.splitWith,
      });
    }

    return true;
  };

  return {
    expenses,
    settlements,
    saveExpense,
    deleteExpense,
  };
};
