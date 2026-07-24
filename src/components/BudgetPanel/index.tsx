import { useState } from 'react';
import { ArrowLeft, Wallet, Pencil, Trash2 } from 'lucide-react';
import { Text, Row, Stack, Card, Field, Input, Select, Button, Icon } from '../ui';
import type { Expense } from '../../types';
import type { BudgetPanelProps, ExpenseFormState } from './types';
import { useBudgetPanel } from './useBudgetPanel';
import * as styles from './styles';

const EMPTY_FORM: ExpenseFormState = {
  description: '',
  amount: '',
  placeId: '',
  splitWith: [],
};

export function BudgetPanel({ tripId, places, members, currentUserId, onBack }: BudgetPanelProps) {
  const { expenses, settlements, saveExpense, deleteExpense } = useBudgetPanel({ tripId, members });

  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [form, setForm] = useState<ExpenseFormState>(EMPTY_FORM);

  const handleOpenAdd = () => {
    setEditingExpense(null);
    setForm({ ...EMPTY_FORM, splitWith: members.map((m) => m.user_id) });
    setShowForm(true);
  };

  const handleOpenEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setForm({
      description: expense.description,
      amount: String(expense.amount),
      placeId: expense.placeId ?? '',
      splitWith: expense.splitWith,
    });
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingExpense(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (saveExpense(form, currentUserId, editingExpense)) {
      handleCloseForm();
    }
  };

  const handleDelete = (id: string) => {
    deleteExpense(id);
  };

  const toggleSplitMember = (userId: string) => {
    setForm((prev) => ({
      ...prev,
      splitWith: prev.splitWith.includes(userId)
        ? prev.splitWith.filter((id) => id !== userId)
        : [...prev.splitWith, userId],
    }));
  };

  const placeMap = new Map(places.map((p) => [p.id, p.name]));

  const grouped = new Map<string, typeof expenses>();
  for (const exp of expenses) {
    const key = exp.placeId ?? '__other__';
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(exp);
  }

  const sections: Array<{ label: string; key: string; items: typeof expenses }> = [];
  for (const [key, items] of grouped.entries()) {
    sections.push({
      key,
      label: key === '__other__' ? 'Other' : (placeMap.get(key) ?? 'Other'),
      items,
    });
  }
  sections.sort((a, b) => a.label === 'Other' ? 1 : b.label === 'Other' ? -1 : a.label.localeCompare(b.label));

  return (
    <div style={styles.containerStyle}>
      <div style={styles.headerStyle}>
        <Row align="center" gap={3}>
          <button onClick={onBack} style={styles.backButtonStyle}><Icon icon={ArrowLeft} size="sm" /> Back</button>
          <Text variant="heading" tone="on-accent" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Icon icon={Wallet} size="lg" /> Budget</Text>
        </Row>
        <button onClick={handleOpenAdd} style={styles.addButtonStyle}>+ Add Expense</button>
      </div>

      <div style={styles.bodyStyle}>
        {showForm && (
          <Card tone="surface" radius="md" padding="none" elevation="none" style={{ border: '1px solid #e9d5ff', padding: '16px', marginBottom: '16px' }}>
            <Text variant="body" weight="bold" style={{ marginBottom: '12px' }}>
              {editingExpense ? 'Edit Expense' : 'New Expense'}
            </Text>
            <form onSubmit={handleSubmit}>
              <Field label="Description" style={{ marginBottom: '10px' }}>
                <Input
                  type="text"
                  placeholder="e.g. Dinner at Nobu"
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  required
                />
              </Field>
              <Field label="Amount (USD)" style={{ marginBottom: '10px' }}>
                <Input
                  type="number"
                  placeholder="0.00"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                  required
                />
              </Field>
              <Field label="Place (optional)" style={{ marginBottom: '10px' }}>
                <Select
                  value={form.placeId}
                  onChange={(e) => setForm((prev) => ({ ...prev, placeId: e.target.value }))}
                >
                  <option value="">None</option>
                  {places.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </Select>
              </Field>
              <div style={{ marginBottom: '10px' }}>
                <Text as="span" variant="label" tone="muted">Split with</Text>
                {members.map((m) => (
                  <label key={m.user_id} style={styles.checkboxRowStyle}>
                    <input
                      type="checkbox"
                      checked={form.splitWith.includes(m.user_id)}
                      onChange={() => toggleSplitMember(m.user_id)}
                    />
                    {m.email}
                  </label>
                ))}
              </div>
              <Row gap={2} style={{ marginTop: '14px' }}>
                <Button type="submit" style={{ flex: 1, padding: '9px', borderRadius: '8px', fontSize: '14px' }}>
                  {editingExpense ? 'Save' : 'Add'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleCloseForm}
                  style={{ padding: '9px 16px', borderRadius: '8px', fontSize: '14px', border: '1px solid #d1d5db' }}
                >
                  Cancel
                </Button>
              </Row>
            </form>
          </Card>
        )}

        {expenses.length === 0 && !showForm && (
          <Text variant="body" tone="subtle" style={{ textAlign: 'center', padding: '24px 0' }}>
            No expenses yet. Tap "+ Add Expense" to get started.
          </Text>
        )}

        {sections.map(({ key, label, items }) => (
          <div key={key}>
            <Text
              variant="body"
              weight="bold"
              style={{ color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '20px 0 8px' }}
            >
              {label}
            </Text>
            {items.map((exp) => {
              const isOwner = exp.paidBy === currentUserId;
              return (
                <Card key={exp.id} tone="surface" radius="lg" padding="sm" elevation="none" style={{ border: '1px solid #e9d5ff', marginBottom: '6px' }}>
                  <Row align="start" gap={2}>
                    <Stack gap={0} style={{ flex: 1, minWidth: 0 }}>
                      <Text variant="body" weight="semibold" style={{ marginBottom: '2px' }}>{exp.description}</Text>
                      <Text variant="caption" tone="muted">
                        Paid by {exp.paidByEmail} · split {exp.splitWith.length} ways
                      </Text>
                    </Stack>
                    <Text variant="body" weight="bold" style={{ color: 'var(--color-accent)', flexShrink: 0 }}>
                      ${exp.amount.toFixed(2)}
                    </Text>
                    {isOwner && (
                      <>
                        <button onClick={() => handleOpenEdit(exp)} style={styles.iconButtonStyle} title="Edit" aria-label="Edit"><Icon icon={Pencil} size="sm" /></button>
                        <button onClick={() => handleDelete(exp.id)} style={styles.iconButtonStyle} title="Delete" aria-label="Delete"><Icon icon={Trash2} size="sm" /></button>
                      </>
                    )}
                  </Row>
                </Card>
              );
            })}
          </div>
        ))}

        <div style={{ marginTop: '28px', paddingTop: '20px', borderTop: '1px solid #e9d5ff' }}>
          <Text variant="body" weight="bold" style={{ marginBottom: '10px' }}>Settlements</Text>
          {settlements.length === 0 ? (
            <Text variant="body" tone="subtle" style={{ fontStyle: 'italic' }}>Everyone is even.</Text>
          ) : (
            settlements.map((s, i) => (
              <Card key={i} tone="success-wash" radius="md" padding="sm" elevation="none" style={{ border: '1px solid #bbf7d0', marginBottom: '6px' }}>
                <Text as="span" variant="body" tone="muted">
                  {s.fromEmail} owes {s.toEmail} <strong>${s.amount.toFixed(2)}</strong>
                </Text>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
