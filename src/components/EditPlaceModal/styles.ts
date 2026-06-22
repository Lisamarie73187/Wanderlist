import type React from 'react';

export const backdropStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 500,
  background: 'rgba(0,0,0,0.5)',
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'center',
};

export const panelStyle: React.CSSProperties = {
  background: '#fff',
  borderRadius: '20px 20px 0 0',
  width: '100%',
  maxWidth: '560px',
  maxHeight: '90vh',
  overflowY: 'auto',
  padding: '24px 24px 40px',
  boxShadow: '0 -8px 40px rgba(0,0,0,0.2)',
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

export const placeNameStyle: React.CSSProperties = {
  margin: '0 0 20px',
  fontWeight: '600',
  fontSize: '15px',
  color: '#374151',
};

export const labelStyle: React.CSSProperties = {
  fontSize: '13px',
  fontWeight: '600',
  color: '#374151',
  display: 'block',
  marginBottom: '6px',
};

export const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '10px 12px',
  borderRadius: '8px',
  border: '2px solid #e5e7eb',
  fontSize: '14px',
  outline: 'none',
  fontFamily: 'inherit',
};

export const fieldWrapStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '14px',
};

export const noteRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '6px',
  marginBottom: '6px',
  alignItems: 'center',
};

export const removeNoteButtonStyle: React.CSSProperties = {
  border: 'none',
  background: 'none',
  cursor: 'pointer',
  fontSize: '16px',
  color: '#ef4444',
  padding: '0 4px',
  flexShrink: 0,
};

export const addNoteRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '6px',
};

export const addNoteButtonStyle: React.CSSProperties = {
  padding: '10px 14px',
  borderRadius: '10px',
  border: 'none',
  background: '#7c3aed',
  color: '#fff',
  fontWeight: '600',
  cursor: 'pointer',
  flexShrink: 0,
};

export const errorStyle: React.CSSProperties = {
  margin: '0 0 12px',
  fontSize: '13px',
  color: '#ef4444',
};

export function getSaveButtonStyle(loading: boolean): React.CSSProperties {
  return {
    width: '100%',
    padding: '14px',
    borderRadius: '12px',
    border: 'none',
    background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
    color: '#fff',
    fontSize: '15px',
    fontWeight: '700',
    cursor: loading ? 'not-allowed' : 'pointer',
    opacity: loading ? 0.7 : 1,
  };
}
