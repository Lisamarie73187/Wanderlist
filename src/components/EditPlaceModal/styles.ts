import type React from 'react';

export const noteRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '6px',
  marginBottom: '6px',
  alignItems: 'center',
};

export const removeNoteButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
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
  flexShrink: 0,
};
