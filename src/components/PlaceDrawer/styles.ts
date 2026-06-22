import type React from 'react';

export const DAY_COLORS = ['#7c3aed', '#0d9488', '#db2777'];

export const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  Winery:     { bg: '#fdf2f8', text: '#9d174d' },
  Attraction: { bg: '#fffbeb', text: '#b45309' },
  Park:       { bg: '#f0fdf4', text: '#166534' },
  Restaurant: { bg: '#fff7ed', text: '#c2410c' },
  Lodging:    { bg: '#f0f9ff', text: '#0369a1' },
  Place:      { bg: '#f8fafc', text: '#475569' },
};

export const backdropStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  bottom: 0,
  left: 0,
  width: 'min(460px, 100vw)',
  backgroundColor: 'rgba(0,0,0,0.3)',
  zIndex: 300,
  animation: 'fadeIn 0.2s ease',
};

export const drawerStyle: React.CSSProperties = {
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 'auto',
  width: 'min(460px, 100vw)',
  maxHeight: '90vh',
  backgroundColor: '#fff',
  borderRadius: '20px 20px 0 0',
  zIndex: 400,
  overflowY: 'auto',
  animation: 'slideUp 0.25s ease',
  boxShadow: '0 -8px 40px rgba(0,0,0,0.2)',
};

export const dragHandleWrapStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  padding: '12px 0 4px',
};

export const dragHandleBarStyle: React.CSSProperties = {
  width: '40px',
  height: '4px',
  borderRadius: '2px',
  backgroundColor: '#e5e7eb',
};

export const buttonRowStyle: React.CSSProperties = {
  position: 'absolute',
  top: '16px',
  right: '16px',
  display: 'flex',
  gap: '8px',
  alignItems: 'center',
};

export const editButtonStyle: React.CSSProperties = {
  padding: '6px 14px',
  borderRadius: '20px',
  border: 'none',
  background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
  color: '#fff',
  fontSize: '13px',
  fontWeight: '600',
  cursor: 'pointer',
};

export const closeButtonStyle: React.CSSProperties = {
  width: '32px',
  height: '32px',
  borderRadius: '50%',
  border: 'none',
  backgroundColor: '#f3f4f6',
  color: '#6b7280',
  fontSize: '18px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  lineHeight: 1,
};

export const photoStyle: React.CSSProperties = {
  width: '100%',
  height: '220px',
  objectFit: 'cover',
  display: 'block',
};

export const bodyStyle: React.CSSProperties = {
  padding: '20px 20px 40px',
};

export const badgeRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '8px',
  flexWrap: 'wrap',
  marginBottom: '10px',
};

export function getCategoryBadgeStyle(bg: string, text: string): React.CSSProperties {
  return {
    padding: '3px 10px',
    borderRadius: '12px',
    backgroundColor: bg,
    color: text,
    fontSize: '12px',
    fontWeight: '700',
    border: `1px solid ${text}30`,
  };
}

export function getDayBadgeStyle(accentColor: string): React.CSSProperties {
  return {
    padding: '3px 10px',
    borderRadius: '12px',
    backgroundColor: accentColor,
    color: '#fff',
    fontSize: '12px',
    fontWeight: '700',
  };
}

export const namStyle: React.CSSProperties = {
  margin: '0 0 4px',
  fontSize: '22px',
  fontWeight: '800',
  color: '#1e1b4b',
  lineHeight: 1.2,
};

export const ratingRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  margin: '6px 0',
};

export const starStyle: React.CSSProperties = {
  color: '#f59e0b',
  fontSize: '16px',
};

export const reviewCountStyle: React.CSSProperties = {
  fontSize: '13px',
  color: '#6b7280',
};

export const addressStyle: React.CSSProperties = {
  margin: '4px 0 0',
  fontSize: '13px',
  color: '#6b7280',
};

export const appointmentConfigs = {
  Required:    { icon: '📅', label: 'Appointment required', bg: '#fef3c7', color: '#92400e', border: '#fde68a' },
  Recommended: { icon: '📋', label: 'Appointment recommended', bg: '#eff6ff', color: '#1e40af', border: '#bfdbfe' },
  'walk ins':  { icon: '🚶', label: 'Walk-ins welcome', bg: '#f0fdf4', color: '#166534', border: '#bbf7d0' },
} as const;

export function getAppointmentStyle(bg: string, color: string, border: string): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    margin: '10px 0 0',
    padding: '6px 12px',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '600',
    backgroundColor: bg,
    color,
    border: `1px solid ${border}`,
  };
}

export const descriptionStyle: React.CSSProperties = {
  margin: '16px 0 0',
  fontSize: '15px',
  color: '#374151',
  lineHeight: '1.65',
};

export function getNotesStyle(accentColor: string): React.CSSProperties {
  return {
    margin: '12px 0 0',
    padding: '8px 12px 8px 28px',
    fontSize: '13px',
    color: '#374151',
    fontStyle: 'italic',
    backgroundColor: '#fdf4ff',
    borderRadius: '8px',
    border: `1px solid ${accentColor}33`,
    listStyle: 'disc',
  };
}

export const actionRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '10px',
  marginTop: '20px',
  flexWrap: 'wrap',
};

export const directionsLinkStyle: React.CSSProperties = {
  flex: 1,
  minWidth: '120px',
  padding: '12px',
  borderRadius: '10px',
  textAlign: 'center',
  backgroundColor: '#4285f4',
  color: '#fff',
  fontSize: '14px',
  fontWeight: '600',
  textDecoration: 'none',
};

export function getWebsiteLinkStyle(accentColor: string): React.CSSProperties {
  return {
    flex: 1,
    minWidth: '120px',
    padding: '12px',
    borderRadius: '10px',
    textAlign: 'center',
    backgroundColor: accentColor,
    color: '#fff',
    fontSize: '14px',
    fontWeight: '600',
    textDecoration: 'none',
  };
}

export const phoneLinkStyle: React.CSSProperties = {
  flex: 1,
  minWidth: '120px',
  padding: '12px',
  borderRadius: '10px',
  textAlign: 'center',
  backgroundColor: '#f0fdf4',
  color: '#166534',
  border: '1px solid #bbf7d0',
  fontSize: '14px',
  fontWeight: '600',
  textDecoration: 'none',
};

// Hours display styles
export const hoursWrapStyle: React.CSSProperties = {
  margin: '14px 0 0',
};

export const hoursButtonStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  width: '100%',
  textAlign: 'left',
  padding: '10px 14px',
  borderRadius: '8px',
  backgroundColor: '#f0fdf4',
  border: '1px solid #bbf7d0',
  cursor: 'pointer',
};

export const hoursTodayStyle: React.CSSProperties = {
  fontSize: '13px',
  color: '#166534',
  fontWeight: '600',
  flex: 1,
};

export const hoursToggleStyle: React.CSSProperties = {
  fontSize: '11px',
  color: '#6b7280',
};

export const hoursExpandedStyle: React.CSSProperties = {
  backgroundColor: '#f9fafb',
  borderRadius: '0 0 8px 8px',
  border: '1px solid #e5e7eb',
  borderTop: 'none',
  padding: '8px 14px',
};

export function getHoursRowStyle(isToday: boolean): React.CSSProperties {
  return {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '4px 0',
    fontSize: '12px',
    fontWeight: isToday ? '700' : '400',
    color: isToday ? '#1e1b4b' : '#6b7280',
  };
}
