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
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: '12px',
};

export const tripTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '18px',
  fontWeight: '700',
  color: '#fff',
  lineHeight: '1.3',
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
};

export const tripSubtitleStyle: React.CSSProperties = {
  margin: '3px 0 0',
  fontSize: '12px',
  color: 'rgba(255,255,255,0.8)',
};

export const actionsColumnStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  flexShrink: 0,
  alignItems: 'flex-end',
};

export const actionsRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '6px',
};

export const headerButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  padding: '8px 14px',
  borderRadius: '8px',
  border: '1px solid rgba(255,255,255,0.3)',
  background: 'rgba(255,255,255,0.15)',
  color: '#fff',
  fontSize: '12px',
  fontWeight: '600',
  cursor: 'pointer',
};

export const logInButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  padding: '8px 14px',
  borderRadius: '8px',
  border: 'none',
  background: '#fff',
  color: '#7c3aed',
  fontSize: '12px',
  fontWeight: '700',
  cursor: 'pointer',
};

export const addPlaceButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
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
};

export const emptyStateStyle: React.CSSProperties = {
  padding: '40px 16px',
  textAlign: 'center',
  color: '#9ca3af',
};

export function getDayHeaderStyle(color: string): React.CSSProperties {
  return {
    padding: '7px 22px',
    borderRadius: '20px',
    backgroundColor: color,
    color: '#fff',
    fontSize: '15px',
    fontWeight: '700',
    letterSpacing: '0.5px',
  };
}

export function getDayDateStyle(color: string): React.CSSProperties {
  return {
    fontSize: '13px',
    fontWeight: '600',
    color,
    opacity: 0.75,
    whiteSpace: 'nowrap',
  };
}

export const dayRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  margin: '16px 0 14px',
};

export function getDividerStyle(color: string): React.CSSProperties {
  return {
    flex: 1,
    height: '1px',
    backgroundColor: color,
    opacity: 0.3,
  };
}

export function getSuggestButtonStyle(color: string): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '34px',
    height: '34px',
    borderRadius: '999px',
    border: 'none',
    background: color,
    color: '#fff',
    cursor: 'pointer',
    flexShrink: 0,
    boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
  };
}

export const dragHandleStyle: React.CSSProperties = {
  cursor: 'grab',
  display: 'flex',
  alignItems: 'center',
  marginBottom: '4px',
};

export const dragHandleIconStyle: React.CSSProperties = {
  color: '#c4b5fd',
  fontSize: '16px',
  padding: '0 6px 0 2px',
  userSelect: 'none',
};

export const legConnectorStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '6px 12px',
  margin: '0 0 0 8px',
};

export const legLineStyle: React.CSSProperties = {
  width: '1px',
  alignSelf: 'stretch',
};

export const legPillStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
  fontSize: '12px',
  color: '#6b7280',
  background: '#f3f4f6',
  borderRadius: '20px',
  padding: '3px 10px',
  whiteSpace: 'nowrap',
};

export const overnightConnectorStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '10px 12px 4px',
  margin: '0 0 0 8px',
};

export const overnightLineStyle: React.CSSProperties = {
  width: '1px',
  alignSelf: 'stretch',
  borderLeft: '1px dashed #d1d5db',
};

export const overnightPillStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
  fontSize: '12px',
  color: '#6b7280',
  background: 'transparent',
  border: '1px dashed #d1d5db',
  borderRadius: '20px',
  padding: '3px 10px',
  whiteSpace: 'nowrap',
};

export const hamburgerButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '8px 10px',
  borderRadius: '8px',
  border: '1px solid rgba(255,255,255,0.3)',
  background: 'rgba(255,255,255,0.15)',
  color: '#fff',
  fontSize: '18px',
  lineHeight: 1,
  cursor: 'pointer',
  flexShrink: 0,
};

export const menuWrapperStyle: React.CSSProperties = {
  position: 'relative',
};

export const menuDropdownStyle: React.CSSProperties = {
  position: 'absolute',
  top: 'calc(100% + 6px)',
  right: 0,
  background: '#fff',
  borderRadius: '12px',
  boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
  minWidth: '180px',
  zIndex: 100,
  overflow: 'hidden',
};

export const menuItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  width: '100%',
  padding: '12px 16px',
  border: 'none',
  background: 'none',
  textAlign: 'left',
  fontSize: '14px',
  fontWeight: '500',
  color: '#1e1b4b',
  cursor: 'pointer',
  boxSizing: 'border-box',
};

export const menuDividerStyle: React.CSSProperties = {
  height: '1px',
  background: '#f3f4f6',
  margin: '0',
};

export const menuItemDangerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  width: '100%',
  padding: '12px 16px',
  border: 'none',
  background: 'none',
  textAlign: 'left',
  fontSize: '14px',
  fontWeight: '500',
  color: '#dc2626',
  cursor: 'pointer',
  boxSizing: 'border-box',
};
