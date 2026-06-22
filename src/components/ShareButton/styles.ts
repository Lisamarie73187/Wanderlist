import type React from 'react';

export function getButtonStyle(copied: boolean): React.CSSProperties {
  return {
    padding: '8px 16px',
    borderRadius: '8px',
    border: '1px solid #e9d5ff',
    background: copied ? '#f0fdf4' : '#fdf4ff',
    color: copied ? '#166534' : '#7c3aed',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.15s',
  };
}
