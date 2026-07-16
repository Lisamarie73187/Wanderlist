import type { BudgetPanelProps } from './types';
import { useBudgetPanel } from './useBudgetPanel';
import {
  containerStyle, headerStyle, headerTopRowStyle, backButtonStyle, headerTitleStyle,
  addButtonStyle, bodyStyle, sectionHeaderStyle,
  expenseRowStyle, expenseInfoStyle, expenseDescStyle, expenseMetaStyle,
  expenseAmountStyle, iconButtonStyle, emptyStyle,
  settlementsSectionStyle, settlementsTitleStyle, settlementRowStyle, noSettlementsStyle,
  formStyle, formTitleStyle, fieldStyle, labelStyle, inputStyle,
  checkboxRowStyle, formActionsStyle, submitButtonStyle, cancelButtonStyle,
} from './styles';

export function BudgetPanel({ tripId, places, members, currentUserId, onBack }: BudgetPanelProps) {
  const {
    expenses, settlements, showForm, editingExpense,
    form, setForm, handleOpenAdd, handleOpenEdit, handleCloseForm,
    handleSubmit, handleDelete, toggleSplitMember,
  } = useBudgetPanel({ tripId, members, currentUserId });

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
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div style={headerTopRowStyle}>
          <button onClick={onBack} style={backButtonStyle}>← Back</button>
          <h1 style={headerTitleStyle}>💰 Budget</h1>
        </div>
        <button onClick={handleOpenAdd} style={addButtonStyle}>+ Add Expense</button>
      </div>

      <div style={bodyStyle}>
        {showForm && (
          <div style={formStyle}>
            <div style={formTitleStyle}>{editingExpense ? 'Edit Expense' : 'New Expense'}</div>
            <form onSubmit={handleSubmit}>
              <div style={fieldStyle}>
                <label style={labelStyle}>Description</label>
                <input
                  style={inputStyle}
                  type="text"
                  placeholder="e.g. Dinner at Nobu"
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  required
                />
              </div>
              <div style={fieldStyle}>
                <label style={labelStyle}>Amount (USD)</label>
                <input
                  style={inputStyle}
                  type="number"
                  placeholder="0.00"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                  required
                />
              </div>
              <div style={fieldStyle}>
                <label style={labelStyle}>Place (optional)</label>
                <select
                  style={inputStyle}
                  value={form.placeId}
                  onChange={(e) => setForm((prev) => ({ ...prev, placeId: e.target.value }))}
                >
                  <option value="">None</option>
                  {places.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div style={fieldStyle}>
                <label style={labelStyle}>Split with</label>
                {members.map((m) => (
                  <label key={m.user_id} style={checkboxRowStyle}>
                    <input
                      type="checkbox"
                      checked={form.splitWith.includes(m.user_id)}
                      onChange={() => toggleSplitMember(m.user_id)}
                    />
                    {m.email}
                  </label>
                ))}
              </div>
              <div style={formActionsStyle}>
                <button type="submit" style={submitButtonStyle}>
                  {editingExpense ? 'Save' : 'Add'}
                </button>
                <button type="button" onClick={handleCloseForm} style={cancelButtonStyle}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {expenses.length === 0 && !showForm && (
          <div style={emptyStyle}>No expenses yet. Tap "+ Add Expense" to get started.</div>
        )}

        {sections.map(({ key, label, items }) => (
          <div key={key}>
            <div style={sectionHeaderStyle}>{label}</div>
            {items.map((exp) => {
              const isOwner = exp.paidBy === currentUserId;
              return (
                <div key={exp.id} style={expenseRowStyle}>
                  <div style={expenseInfoStyle}>
                    <div style={expenseDescStyle}>{exp.description}</div>
                    <div style={expenseMetaStyle}>
                      Paid by {exp.paidByEmail} · split {exp.splitWith.length} ways
                    </div>
                  </div>
                  <div style={expenseAmountStyle}>${exp.amount.toFixed(2)}</div>
                  {isOwner && (
                    <>
                      <button onClick={() => handleOpenEdit(exp)} style={iconButtonStyle} title="Edit">✏️</button>
                      <button onClick={() => handleDelete(exp.id)} style={iconButtonStyle} title="Delete">🗑️</button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        ))}

        <div style={settlementsSectionStyle}>
          <div style={settlementsTitleStyle}>Settlements</div>
          {settlements.length === 0 ? (
            <div style={noSettlementsStyle}>Everyone is even.</div>
          ) : (
            settlements.map((s, i) => (
              <div key={i} style={settlementRowStyle}>
                {s.fromEmail} owes {s.toEmail} <strong>${s.amount.toFixed(2)}</strong>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
