import type React from 'react';

export const searchWrapperStyle: React.CSSProperties = {
  position: 'relative',
  marginBottom: '16px',
};

export const searchingLabelStyle: React.CSSProperties = {
  position: 'absolute',
  right: '14px',
  top: '14px',
};

export const dropdownStyle: React.CSSProperties = {
  position: 'absolute',
  top: '100%',
  left: 0,
  right: 0,
  zIndex: 600,
  background: '#fff',
  border: '1px solid #e5e7eb',
  borderRadius: '10px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
  marginTop: '4px',
  overflow: 'hidden',
};

export const dropdownItemStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  textAlign: 'left',
  padding: '12px 16px',
  border: 'none',
  background: 'none',
  cursor: 'pointer',
  borderBottom: '1px solid #f3f4f6',
};

export const selectedCardStyle: React.CSSProperties = {
  background: '#f9fafb',
  borderRadius: '12px',
  padding: '16px',
  marginBottom: '20px',
};

export const selectedPhotoStyle: React.CSSProperties = {
  width: '100%',
  height: '160px',
  objectFit: 'cover',
  borderRadius: '8px',
  marginBottom: '12px',
};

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
