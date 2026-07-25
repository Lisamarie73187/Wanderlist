import type { CSSProperties } from 'react';

export const panelStyle: CSSProperties = {
  position: 'absolute',
  top: '62px',
  right: '12px',
  width: '320px',
  maxHeight: 'calc(100% - 76px)',
  background: 'var(--color-surface)',
  borderRadius: 'var(--radius-lg)',
  boxShadow: 'var(--shadow-lg)',
  border: '1px solid var(--color-border)',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  zIndex: 5,
};

export const headerStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: 'var(--space-3) var(--space-4)',
  borderBottom: '1px solid var(--color-border)',
};

export const titleStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
};

export const bodyStyle: CSSProperties = {
  padding: 'var(--space-3) var(--space-4)',
  overflowY: 'auto',
};

export const doneButtonStyle: CSSProperties = {
  border: 'none',
  background: 'var(--color-badge)',
  color: 'var(--color-accent)',
  fontSize: 'var(--font-size-xs)',
  fontWeight: 'var(--weight-semibold)',
  padding: '5px 12px',
  borderRadius: '999px',
  cursor: 'pointer',
};

export const closeButtonStyle: CSSProperties = {
  border: 'none',
  background: 'none',
  color: 'var(--color-text-subtle)',
  cursor: 'pointer',
  padding: '2px',
  display: 'flex',
};

export const catHintStyle: CSSProperties = {
  marginBottom: 'var(--space-3)',
};

export const catGridStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
};

export const catButtonStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '10px 12px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--color-border)',
  background: 'var(--color-surface)',
  color: 'var(--color-text)',
  fontSize: 'var(--font-size-base)',
  fontWeight: 'var(--weight-medium)',
  cursor: 'pointer',
  textAlign: 'left',
};

export const getCardStyle = (selected: boolean): CSSProperties => ({
  border: `1px solid ${selected ? 'var(--color-accent)' : 'var(--color-border)'}`,
  cursor: 'pointer',
});

export const cardBodyStyle: CSSProperties = {
  flex: 1,
};

export const websiteLinkStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  marginTop: '4px',
  color: 'var(--color-accent)',
  textDecoration: 'none',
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
  marginBottom: 'var(--space-3)',
};

export const getCategoryPillStyle = (active: boolean): CSSProperties => ({
  border: active ? '1px solid var(--color-accent)' : '1px solid var(--color-border)',
  background: active ? 'var(--color-accent)' : 'transparent',
  color: active ? 'var(--color-on-accent)' : 'var(--color-text)',
  borderRadius: '999px',
  padding: '4px 11px',
  fontSize: 'var(--font-size-xs)',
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

export const resultCountStyle: CSSProperties = {
  marginBottom: 'var(--space-2)',
};
