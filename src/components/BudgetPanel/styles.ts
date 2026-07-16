import type React from 'react';

export const containerStyle: React.CSSProperties = {
  width: '100%',
  height: '100vh',
  overflowY: 'auto',
  backgroundColor: '#fdf4ff',
  borderRight: '1px solid #e9d5ff',
  display: 'flex',
  flexDirection: 'column',
};

export const headerStyle: React.CSSProperties = {
  padding: '20px 20px 14px',
  background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
  position: 'sticky',
  top: 0,
  zIndex: 10,
};

export const headerTopRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
};

export const backButtonStyle: React.CSSProperties = {
  padding: '8px 12px',
  borderRadius: '8px',
  border: '1px solid rgba(255,255,255,0.3)',
  background: 'rgba(255,255,255,0.15)',
  color: '#fff',
  fontSize: '14px',
  fontWeight: '600',
  cursor: 'pointer',
  flexShrink: 0,
};

export const headerTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '18px',
  fontWeight: '700',
  color: '#fff',
};

export const addButtonStyle: React.CSSProperties = {
  marginTop: '12px',
  width: '100%',
  padding: '10px',
  borderRadius: '10px',
  border: '2px dashed rgba(255,255,255,0.5)',
  background: 'rgba(255,255,255,0.1)',
  color: '#fff',
  fontSize: '14px',
  fontWeight: '600',
  cursor: 'pointer',
};

export const bodyStyle: React.CSSProperties = {
  padding: '20px',
  flex: 1,
};

export const sectionHeaderStyle: React.CSSProperties = {
  fontSize: '13px',
  fontWeight: '700',
  color: '#7c3aed',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  margin: '20px 0 8px',
};

export const expenseRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: '8px',
  padding: '10px 12px',
  borderRadius: '10px',
  background: '#fff',
  border: '1px solid #e9d5ff',
  marginBottom: '6px',
};

export const expenseInfoStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
};

export const expenseDescStyle: React.CSSProperties = {
  fontWeight: '600',
  fontSize: '14px',
  color: '#1e1b4b',
  marginBottom: '2px',
};

export const expenseMetaStyle: React.CSSProperties = {
  fontSize: '12px',
  color: '#6b7280',
};

export const expenseAmountStyle: React.CSSProperties = {
  fontWeight: '700',
  fontSize: '15px',
  color: '#7c3aed',
  flexShrink: 0,
};

export const iconButtonStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '4px',
  fontSize: '14px',
  color: '#9ca3af',
  flexShrink: 0,
};

export const emptyStyle: React.CSSProperties = {
  textAlign: 'center',
  color: '#9ca3af',
  padding: '24px 0',
  fontSize: '14px',
};

export const settlementsSectionStyle: React.CSSProperties = {
  marginTop: '28px',
  paddingTop: '20px',
  borderTop: '1px solid #e9d5ff',
};

export const settlementsTitleStyle: React.CSSProperties = {
  fontSize: '15px',
  fontWeight: '700',
  color: '#1e1b4b',
  marginBottom: '10px',
};

export const settlementRowStyle: React.CSSProperties = {
  fontSize: '14px',
  color: '#374151',
  padding: '8px 12px',
  background: '#f0fdf4',
  border: '1px solid #bbf7d0',
  borderRadius: '8px',
  marginBottom: '6px',
};

export const noSettlementsStyle: React.CSSProperties = {
  fontSize: '13px',
  color: '#9ca3af',
  fontStyle: 'italic',
};

export const formStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e9d5ff',
  borderRadius: '12px',
  padding: '16px',
  marginBottom: '16px',
};

export const formTitleStyle: React.CSSProperties = {
  fontWeight: '700',
  fontSize: '14px',
  color: '#1e1b4b',
  marginBottom: '12px',
};

export const fieldStyle: React.CSSProperties = {
  marginBottom: '10px',
};

export const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '12px',
  fontWeight: '600',
  color: '#6b7280',
  marginBottom: '4px',
};

export const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: '8px',
  border: '1px solid #d1d5db',
  fontSize: '14px',
  boxSizing: 'border-box',
};

export const checkboxRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '4px 0',
  fontSize: '13px',
  color: '#374151',
};

export const formActionsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '8px',
  marginTop: '14px',
};

export const submitButtonStyle: React.CSSProperties = {
  flex: 1,
  padding: '9px',
  borderRadius: '8px',
  border: 'none',
  background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
  color: '#fff',
  fontSize: '14px',
  fontWeight: '600',
  cursor: 'pointer',
};

export const cancelButtonStyle: React.CSSProperties = {
  padding: '9px 16px',
  borderRadius: '8px',
  border: '1px solid #d1d5db',
  background: '#fff',
  color: '#374151',
  fontSize: '14px',
  cursor: 'pointer',
};
