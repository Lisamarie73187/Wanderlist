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

export const backButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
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

export const iconButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '4px',
  fontSize: '14px',
  color: '#9ca3af',
  flexShrink: 0,
};

export const checkboxRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '4px 0',
  fontSize: '13px',
  color: '#374151',
};
