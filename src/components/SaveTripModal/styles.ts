import type React from 'react';

export const backdropStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 500,
  background: 'rgba(0,0,0,0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '20px',
};

export const panelStyle: React.CSSProperties = {
  background: '#fff',
  borderRadius: '20px',
  width: '100%',
  maxWidth: '440px',
  maxHeight: '90vh',
  overflowY: 'auto',
  padding: '32px 28px',
  boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
};

export const headerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  marginBottom: '8px',
};

export const headingStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '22px',
  fontWeight: '800',
  color: '#1e1b4b',
};

export const subheadingStyle: React.CSSProperties = {
  margin: '4px 0 24px',
  color: '#6b7280',
  fontSize: '14px',
};

export const closeButtonStyle: React.CSSProperties = {
  border: 'none',
  background: 'none',
  fontSize: '22px',
  lineHeight: 1,
  color: '#9ca3af',
  cursor: 'pointer',
};

export const labelStyle: React.CSSProperties = {
  fontSize: '13px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px',
};

export const inputStyle: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box',
  padding: '12px 14px', borderRadius: '10px',
  border: '2px solid #e5e7eb', fontSize: '15px', outline: 'none',
};

export const fieldWrapStyle: React.CSSProperties = {
  display: 'block', marginBottom: '16px',
};

export const errorStyle: React.CSSProperties = {
  margin: '-8px 0 16px', fontSize: '13px', color: '#ef4444',
};

export function getSubmitButtonStyle(loading: boolean): React.CSSProperties {
  return {
    width: '100%', padding: '14px',
    borderRadius: '12px', border: 'none',
    background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
    color: '#fff', fontSize: '16px', fontWeight: '700',
    cursor: 'pointer', opacity: loading ? 0.7 : 1,
  };
}

export const toggleRowStyle: React.CSSProperties = {
  textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#6b7280',
};

export const toggleButtonStyle: React.CSSProperties = {
  background: 'none', border: 'none', color: '#7c3aed', fontWeight: '600', cursor: 'pointer', fontSize: '13px',
};
