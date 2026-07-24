import type React from 'react';

export function getButtonStyle(copied: boolean): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--space-1)',
    padding: 'var(--space-2) var(--space-4)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border-accent)',
    background: copied ? 'var(--color-success-wash)' : 'var(--color-accent-wash)',
    color: copied ? 'var(--color-success)' : 'var(--color-accent)',
    fontSize: 'var(--font-size-base)',
    fontWeight: 'var(--weight-semibold)',
    cursor: 'pointer',
    transition: 'all 0.15s',
  };
}
