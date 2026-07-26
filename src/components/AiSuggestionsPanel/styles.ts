import type { CSSProperties } from 'react';

export const panelStyle: CSSProperties = {
  position: 'absolute',
  top: '86px',
  right: '12px',
  width: '420px',
  maxWidth: 'calc(100% - 24px)',
  maxHeight: 'calc(100% - 100px)',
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

export const backButtonStyle: CSSProperties = {
  border: 'none',
  background: 'none',
  color: 'var(--color-text)',
  cursor: 'pointer',
  padding: '2px',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
};

export const exploreHintStyle: CSSProperties = {
  marginBottom: 'var(--space-3)',
};

export const exploreGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, 1fr)',
  gap: '12px',
  marginBottom: 'var(--space-4)',
};

export const exploreCardStyle: CSSProperties = {
  width: '100%',
  cursor: 'pointer',
  border: 'none',
  background: 'none',
  padding: 0,
  textAlign: 'left',
};

export const exploreCardPhotoStyle: CSSProperties = {
  width: '100%',
  height: '110px',
  objectFit: 'cover',
  borderRadius: 'var(--radius-md)',
  display: 'block',
  background: 'var(--color-surface-sunken)',
};

export const exploreCardPhotoPlaceholderStyle: CSSProperties = {
  ...exploreCardPhotoStyle,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--color-text-subtle)',
};

export const exploreCardLabelStyle: CSSProperties = {
  marginTop: '8px',
  display: 'block',
  fontSize: 'var(--font-size-base)',
};

export const resultPhotoStyle: CSSProperties = {
  width: '84px',
  height: '84px',
  objectFit: 'cover',
  borderRadius: 'var(--radius-md)',
  flexShrink: 0,
  background: 'var(--color-surface-sunken)',
};

export const searchHintStyle: CSSProperties = {
  marginBottom: 'var(--space-3)',
};

export const searchRowStyle: CSSProperties = {
  marginBottom: 'var(--space-3)',
};

export const searchInputStyle: CSSProperties = {
  flex: 1,
};

export const searchButtonStyle: CSSProperties = {
  border: 'none',
  background: 'var(--color-accent)',
  color: 'var(--color-on-accent)',
  borderRadius: 'var(--radius-md)',
  padding: '0 14px',
  cursor: 'pointer',
  flexShrink: 0,
};

export const activeQueryStyle: CSSProperties = {
  marginBottom: 'var(--space-3)',
  fontStyle: 'italic',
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
