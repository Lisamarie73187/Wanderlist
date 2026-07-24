import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import type { Expense, Settlement } from '../types';

interface Member {
  user_id: string;
  email: string;
}

interface ExpenseRow {
  id: string;
  trip_id: string;
  place_id: string | null;
  paid_by: string;
  amount: number;
  description: string;
  split_with: string[];
  created_at: string;
}

const rowToExpense = (row: ExpenseRow, members: Member[]): Expense => {
  const member = members.find((m) => m.user_id === row.paid_by);
  return {
    id: row.id,
    tripId: row.trip_id,
    placeId: row.place_id,
    paidBy: row.paid_by,
    paidByEmail: member?.email ?? row.paid_by,
    amount: Number(row.amount),
    description: row.description,
    splitWith: row.split_with,
    createdAt: row.created_at,
  };
};

const computeSettlements = (expenses: Expense[], members: Member[]): Settlement[] => {
  const balances = new Map<string, number>();
  for (const m of members) balances.set(m.user_id, 0);

  for (const exp of expenses) {
    const share = exp.amount / exp.splitWith.length;
    for (const uid of exp.splitWith) {
      if (uid === exp.paidBy) continue;
      balances.set(uid, (balances.get(uid) ?? 0) - share);
      balances.set(exp.paidBy, (balances.get(exp.paidBy) ?? 0) + share);
    }
  }

  const debtors = Array.from(balances.entries())
    .filter(([, b]) => b < -0.005)
    .map(([uid, b]) => ({ uid, balance: b }))
    .sort((a, b) => a.balance - b.balance);

  const creditors = Array.from(balances.entries())
    .filter(([, b]) => b > 0.005)
    .map(([uid, b]) => ({ uid, balance: b }))
    .sort((a, b) => b.balance - a.balance);

  const settlements: Settlement[] = [];
  let di = 0;
  let ci = 0;

  while (di < debtors.length && ci < creditors.length) {
    const debtor = debtors[di];
    const creditor = creditors[ci];
    const amount = Math.min(-debtor.balance, creditor.balance);

    if (amount > 0.005) {
      const fromMember = members.find((m) => m.user_id === debtor.uid);
      const toMember = members.find((m) => m.user_id === creditor.uid);
      if (fromMember && toMember) {
        settlements.push({
          fromEmail: fromMember.email,
          toEmail: toMember.email,
          amount: Math.round(amount * 100) / 100,
        });
      }
    }

    debtor.balance += amount;
    creditor.balance -= amount;
    if (Math.abs(debtor.balance) < 0.005) di++;
    if (Math.abs(creditor.balance) < 0.005) ci++;
  }

  return settlements;
};

export const useExpenses = (tripId: string, members: Member[]) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    if (!tripId) return;
    supabase
      .from('trip_expenses')
      .select('*')
      .eq('trip_id', tripId)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (data) setExpenses((data as ExpenseRow[]).map((r) => rowToExpense(r, members)));
      });
  }, [tripId, members]);

  const settlements = useMemo(() => computeSettlements(expenses, members), [expenses, members]);

  const addExpense = (data: Omit<Expense, 'id' | 'createdAt' | 'paidByEmail'>) => {
    const optimistic: Expense = {
      ...data,
      id: crypto.randomUUID(),
      paidByEmail: members.find((m) => m.user_id === data.paidBy)?.email ?? data.paidBy,
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [...prev, optimistic]);

    supabase.from('trip_expenses').insert({
      trip_id: data.tripId,
      place_id: data.placeId,
      paid_by: data.paidBy,
      amount: data.amount,
      description: data.description,
      split_with: data.splitWith,
    }).select().single().then(({ data: row }) => {
      if (row) {
        setExpenses((prev) => prev.map((e) => e.id === optimistic.id ? rowToExpense(row as ExpenseRow, members) : e));
      }
    });
  };

  const updateExpense = (id: string, data: Partial<Omit<Expense, 'id' | 'createdAt'>>) => {
    setExpenses((prev) => prev.map((e) => e.id === id ? {
      ...e,
      ...data,
      paidByEmail: data.paidBy ? (members.find((m) => m.user_id === data.paidBy)?.email ?? data.paidBy) : e.paidByEmail,
    } : e));

    const dbData: Record<string, unknown> = {};
    if (data.tripId !== undefined) dbData.trip_id = data.tripId;
    if (data.placeId !== undefined) dbData.place_id = data.placeId;
    if (data.paidBy !== undefined) dbData.paid_by = data.paidBy;
    if (data.amount !== undefined) dbData.amount = data.amount;
    if (data.description !== undefined) dbData.description = data.description;
    if (data.splitWith !== undefined) dbData.split_with = data.splitWith;

    supabase.from('trip_expenses').update(dbData).eq('id', id);
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    supabase.from('trip_expenses').delete().eq('id', id);
  };

  return { expenses, addExpense, updateExpense, deleteExpense, settlements };
};
