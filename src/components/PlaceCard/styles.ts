import type React from 'react';

export const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  Winery:     { bg: '#fdf2f8', text: '#9d174d' },
  Attraction: { bg: '#fffbeb', text: '#b45309' },
  Park:       { bg: '#f0fdf4', text: '#166534' },
  Restaurant: { bg: '#fff7ed', text: '#c2410c' },
  Lodging:    { bg: '#f0f9ff', text: '#0369a1' },
  Camping:    { bg: '#f7fee7', text: '#3f6212' },
  Place:      { bg: '#f8fafc', text: '#475569' },
};

export function getCardStyle(isSelected: boolean, accentColor: string): React.CSSProperties {
  return {
    marginBottom: '12px',
    borderRadius: '10px',
    border: isSelected ? `2px solid ${accentColor}` : '2px solid #e9d5ff',
    backgroundColor: isSelected ? '#fdf4ff' : '#ffffff',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    boxShadow: isSelected
      ? `0 2px 8px ${accentColor}33`
      : '0 1px 3px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  };
}

export function getBadgeStyle(accentColor: string): React.CSSProperties {
  return {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    backgroundColor: accentColor,
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '13px',
    fontWeight: '700',
    boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
  };
}

export function getBadgeOverlayStyle(accentColor: string): React.CSSProperties {
  return {
    position: 'absolute',
    top: '8px',
    left: '8px',
    ...getBadgeStyle(accentColor),
  };
}

export const photoStyle: React.CSSProperties = {
  width: '100%',
  height: '110px',
  objectFit: 'cover',
  display: 'block',
};

export const photoWrapperStyle: React.CSSProperties = {
  position: 'relative',
};

export const paddingStyle: React.CSSProperties = {
  padding: '10px 14px',
};

export const titleRowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: '8px',
};

export const titleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '15px',
  fontWeight: '600',
  color: '#1e1b4b',
  lineHeight: '1.3',
  flex: 1,
};

export const actionRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '4px',
  alignItems: 'center',
  flexShrink: 0,
};

export const editButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  border: 'none',
  background: 'none',
  cursor: 'pointer',
  fontSize: '15px',
  padding: '2px 4px',
  borderRadius: '4px',
  color: '#7c3aed',
};

export const deleteButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  border: 'none',
  background: 'none',
  cursor: 'pointer',
  fontSize: '15px',
  padding: '2px 4px',
  borderRadius: '4px',
  color: '#ef4444',
};

export const addressStyle: React.CSSProperties = {
  margin: '4px 0 0',
  fontSize: '12px',
  color: '#6b7280',
};

export const descriptionStyle: React.CSSProperties = {
  margin: '6px 0 0',
  fontSize: '13px',
  color: '#374151',
  lineHeight: '1.4',
};

export function getNotesStyle(accentColor: string): React.CSSProperties {
  return {
    margin: '8px 0 0',
    padding: '6px 10px 6px 22px',
    fontSize: '12px',
    color: '#374151',
    fontStyle: 'italic',
    backgroundColor: '#fdf4ff',
    borderRadius: '4px',
    border: `1px solid ${accentColor}33`,
    listStyle: 'disc',
  };
}

export const linkRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '8px',
  marginTop: '10px',
  flexWrap: 'wrap',
};

export function getWebsiteLinkStyle(accentColor: string): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '5px 12px',
    borderRadius: '6px',
    backgroundColor: accentColor,
    color: '#fff',
    fontSize: '12px',
    fontWeight: '500',
    textDecoration: 'none',
  };
}

export const phoneLinkStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
  padding: '5px 12px',
  borderRadius: '6px',
  backgroundColor: '#f0fdf4',
  color: '#166534',
  border: '1px solid #bbf7d0',
  fontSize: '12px',
  fontWeight: '500',
  textDecoration: 'none',
};

export const starRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  marginTop: '4px',
};

export const RANK_COLORS: Record<1 | 2 | 3, string> = {
  1: '#0d9488', // teal   — "Let's do it!"
  2: '#7c3aed', // purple — "Like it"
  3: '#ea580c', // orange — "Maybe next time"
};

export const rankingWrapperStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  marginTop: '8px',
};

export const commentChipStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
  border: '1px solid #e5e7eb',
  background: '#f9fafb',
  borderRadius: '20px',
  padding: '4px 10px',
  fontSize: '11px',
  fontWeight: '600',
  color: '#6b7280',
  cursor: 'pointer',
  marginTop: '8px',
};

export function getRankingSelectStyle(rank: 1 | 2 | 3 | null): React.CSSProperties {
  const color = rank ? RANK_COLORS[rank] : '#6b7280';
  const bg = rank ? color : '#ffffff';
  return {
    padding: '3px 22px 3px 8px',
    borderRadius: '20px',
    border: `1px solid ${rank ? color : '#d1d5db'}`,
    backgroundColor: bg,
    color: rank ? '#fff' : '#6b7280',
    fontSize: '11px',
    fontWeight: '600',
    cursor: 'pointer',
    outline: 'none',
    appearance: 'none' as const,
    WebkitAppearance: 'none' as const,
    MozAppearance: 'none' as const,
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath fill='${rank ? '%23ffffff' : '%236b7280'}' d='M0 0l5 6 5-6z'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 7px center',
    backgroundSize: '8px',
    WebkitBackgroundSize: '8px',
  };
}
