import type { CSSProperties } from 'react';

export const titleStyle: CSSProperties = {
  fontSize: 'var(--font-size-xl)',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
};

export const subtitleStyle: CSSProperties = {
  marginBottom: 'var(--space-4)',
};

export const cardStyle: CSSProperties = {
  border: '1px solid var(--color-border)',
};

export const cardBodyStyle: CSSProperties = {
  flex: 1,
};

export const getAddButtonStyle = (adding: boolean): CSSProperties => ({
  border: 'none',
  background: 'var(--color-accent)',
  color: 'var(--color-on-accent)',
  borderRadius: 'var(--radius-md)',
  padding: '6px 10px',
  cursor: 'pointer',
  opacity: adding ? 0.6 : 1,
  flexShrink: 0,
});

export const categoryRowStyle: CSSProperties = {
  flexWrap: 'wrap',
  marginBottom: 'var(--space-4)',
};

export const getCategoryPillStyle = (active: boolean): CSSProperties => ({
  border: active ? '1px solid var(--color-accent)' : '1px solid var(--color-border)',
  background: active ? 'var(--color-accent)' : 'transparent',
  color: active ? 'var(--color-on-accent)' : 'var(--color-text)',
  borderRadius: '999px',
  padding: '6px 14px',
  fontSize: 'var(--font-size-sm)',
  fontWeight: 'var(--weight-medium)',
  cursor: 'pointer',
});

export const reasonTextStyle: CSSProperties = {
  fontStyle: 'italic',
  marginTop: '4px',
};

export const emptyStateStyle: CSSProperties = {
  textAlign: 'center',
  padding: '32px 0',
};
