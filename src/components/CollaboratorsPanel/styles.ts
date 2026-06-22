import type React from 'react';

export const backdropStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 500,
  background: 'rgba(0,0,0,0.5)',
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
  padding: '40px 16px 0',
  overflowY: 'auto',
};

export const panelStyle: React.CSSProperties = {
  background: '#fff',
  borderRadius: '20px',
  width: '100%',
  maxWidth: '480px',
  marginBottom: '40px',
  padding: '24px 24px 40px',
  boxShadow: '0 8px 40px rgba(0,0,0,0.2)',
};

export const headerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '20px',
};

export const headingStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '20px',
  fontWeight: '700',
  color: '#1e1b4b',
};

export const closeButtonStyle: React.CSSProperties = {
  border: 'none',
  background: 'none',
  fontSize: '22px',
  cursor: 'pointer',
  color: '#9ca3af',
};

export const subtitleStyle: React.CSSProperties = {
  margin: '0 0 20px',
  fontSize: '13px',
  color: '#6b7280',
};

export const formStyle: React.CSSProperties = {
  display: 'flex',
  gap: '8px',
  marginBottom: '20px',
};

export const inputStyle: React.CSSProperties = {
  flex: 1,
  padding: '10px 14px',
  borderRadius: '10px',
  border: '2px solid #e5e7eb',
  fontSize: '14px',
  outline: 'none',
};

export function getInviteButtonStyle(disabled: boolean): React.CSSProperties {
  return {
    padding: '10px 18px',
    borderRadius: '10px',
    border: 'none',
    background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
    color: '#fff',
    fontSize: '14px',
    fontWeight: '600',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.7 : 1,
    whiteSpace: 'nowrap',
  };
}

export const errorStyle: React.CSSProperties = {
  margin: '-8px 0 16px',
  fontSize: '13px',
  color: '#ef4444',
};

export const successStyle: React.CSSProperties = {
  margin: '-8px 0 16px',
  fontSize: '13px',
  color: '#059669',
};

export const emptyStyle: React.CSSProperties = {
  fontSize: '13px',
  color: '#9ca3af',
  textAlign: 'center',
  padding: '20px 0',
};

export const collaboratorListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

export const collaboratorRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '10px 14px',
  borderRadius: '10px',
  background: '#f9fafb',
  border: '1px solid #e5e7eb',
};

export const collaboratorEmailStyle: React.CSSProperties = {
  fontSize: '14px',
  color: '#374151',
};

export function getRemoveButtonStyle(removing: boolean): React.CSSProperties {
  return {
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    fontSize: '13px',
    color: '#ef4444',
    fontWeight: '600',
    opacity: removing ? 0.5 : 1,
  };
}
