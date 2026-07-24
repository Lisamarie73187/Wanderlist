import type React from 'react';

export const DAY_COLORS = [
  '#7c3aed', // purple
  '#0d9488', // teal
  '#db2777', // pink
  '#ea580c', // orange
  '#2563eb', // blue
  '#16a34a', // green
  '#dc2626', // red
  '#ca8a04', // amber
  '#0891b2', // cyan
  '#9333ea', // violet
];

export const wrapperStyle: React.CSSProperties = {
  position: 'relative',
  width: '100%',
  height: '100%',
};

export const containerStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  position: 'absolute',
  top: 0,
  left: 0,
};

const routeToggleButtonBaseStyle: React.CSSProperties = {
  position: 'absolute',
  top: 12,
  left: 12,
  zIndex: 1,
  width: 32,
  height: 32,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 6,
  border: 'none',
  background: '#ffffff',
  color: '#374151',
  boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
  cursor: 'pointer',
};

export function getRouteToggleButtonStyle(active: boolean): React.CSSProperties {
  return active
    ? { ...routeToggleButtonBaseStyle, background: '#7c3aed', color: '#ffffff' }
    : routeToggleButtonBaseStyle;
}
