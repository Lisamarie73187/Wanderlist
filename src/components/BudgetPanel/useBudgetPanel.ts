import { useState } from 'react';
import { useExpenses } from '../../hooks/useExpenses';
import type { Expense } from '../../types';
import type { BudgetPanelProps, ExpenseFormState, UseBudgetPanelReturn } from './types';

const EMPTY_FORM: ExpenseFormState = {
  description: '',
  amount: '',
  placeId: '',
  splitWith: [],
};

export function useBudgetPanel({
  tripId, members, currentUserId,
}: Pick<BudgetPanelProps, 'tripId' | 'members' | 'currentUserId'>): UseBudgetPanelReturn {
  const { expenses, addExpense, updateExpense, deleteExpense, settlements } = useExpenses(tripId, members);

  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [form, setForm] = useState<ExpenseFormState>(EMPTY_FORM);

  function handleOpenAdd() {
    setEditingExpense(null);
    setForm({ ...EMPTY_FORM, splitWith: members.map((m) => m.user_id) });
    setShowForm(true);
  }

  function handleOpenEdit(expense: Expense) {
    setEditingExpense(expense);
    setForm({
      description: expense.description,
      amount: String(expense.amount),
      placeId: expense.placeId ?? '',
      splitWith: expense.splitWith,
    });
    setShowForm(true);
  }

  function handleCloseForm() {
    setShowForm(false);
    setEditingExpense(null);
    setForm(EMPTY_FORM);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!form.description.trim() || isNaN(amount) || amount <= 0 || form.splitWith.length === 0) return;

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
    handleCloseForm();
  }

  function handleDelete(id: string) {
    deleteExpense(id);
  }

  function toggleSplitMember(userId: string) {
    setForm((prev) => ({
      ...prev,
      splitWith: prev.splitWith.includes(userId)
        ? prev.splitWith.filter((id) => id !== userId)
        : [...prev.splitWith, userId],
    }));
  }

  return {
    expenses,
    settlements,
    showForm,
    editingExpense,
    form,
    setForm,
    handleOpenAdd,
    handleOpenEdit,
    handleCloseForm,
    handleSubmit,
    handleDelete,
    toggleSplitMember,
  };
}
