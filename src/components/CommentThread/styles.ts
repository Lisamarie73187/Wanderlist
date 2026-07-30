import type React from 'react';

export const AVATAR_COLORS = ['#7c3aed', '#0d9488', '#db2777', '#ea580c', '#2563eb'];

export const dividerStyle: React.CSSProperties = {
  border: 'none',
  borderTop: '1px solid #e5e7eb',
  margin: '20px 0 16px',
};

export const headRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'baseline',
  gap: '8px',
  marginBottom: '16px',
};

export const titleStyle: React.CSSProperties = {
  fontSize: '16px',
  fontWeight: '700',
  color: '#1e1b4b',
};

export const countStyle: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: '500',
  color: '#9ca3af',
};

export const listStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  marginBottom: '20px',
};

export const commentRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '12px',
};

export function getAvatarStyle(bg: string): React.CSSProperties {
  return {
    flex: 'none',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: '700',
    color: '#fff',
    backgroundColor: bg,
  };
}

export const commentBodyWrapStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
};

export const metaRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'baseline',
  gap: '8px',
  marginBottom: '2px',
};

export const authorStyle: React.CSSProperties = {
  fontSize: '14px',
  fontWeight: '600',
  color: '#1e1b4b',
};

export const timeStyle: React.CSSProperties = {
  fontSize: '11px',
  color: '#9ca3af',
};

export const textStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '14px',
  color: '#1e1b4b',
  lineHeight: '1.65',
  wordBreak: 'break-word',
};

export const commentPhotoStyle: React.CSSProperties = {
  display: 'block',
  maxWidth: '220px',
  maxHeight: '220px',
  width: 'auto',
  borderRadius: '10px',
  marginTop: '6px',
  objectFit: 'cover',
};

export const photoButtonStyle: React.CSSProperties = {
  all: 'unset',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  color: '#9ca3af',
  padding: '4px',
};

export const draftPhotoPreviewWrapStyle: React.CSSProperties = {
  position: 'relative',
  display: 'inline-block',
  marginTop: '4px',
};

export const draftPhotoPreviewStyle: React.CSSProperties = {
  display: 'block',
  maxWidth: '120px',
  maxHeight: '120px',
  borderRadius: '10px',
  objectFit: 'cover',
};

export const removeDraftPhotoButtonStyle: React.CSSProperties = {
  position: 'absolute',
  top: '-6px',
  right: '-6px',
  width: '20px',
  height: '20px',
  borderRadius: '50%',
  border: 'none',
  background: '#1e1b4b',
  color: '#fff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  padding: 0,
};

export const composerActionsRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '8px',
};

export const actionsRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '12px',
  marginTop: '4px',
};

export const actionButtonStyle: React.CSSProperties = {
  all: 'unset',
  cursor: 'pointer',
  fontSize: '11px',
  fontWeight: '600',
  color: '#9ca3af',
  padding: '2px 0',
};

export const deleteActionButtonStyle: React.CSSProperties = {
  ...actionButtonStyle,
  color: '#ef4444',
};

export const emptyStateStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '24px 16px',
  backgroundColor: '#f9fafb',
  border: '1px dashed #e5e7eb',
  borderRadius: '12px',
  marginBottom: '20px',
};

export const emptyStatePrimaryStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '14px',
  color: '#6b7280',
};

export const emptyStateSubStyle: React.CSSProperties = {
  margin: '2px 0 0',
  fontSize: '12px',
  color: '#9ca3af',
};

export const composerRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '12px',
  alignItems: 'flex-start',
};

export const composerInputWrapStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

export const textareaStyle: React.CSSProperties = {
  width: '100%',
  resize: 'none',
  border: '1px solid #e5e7eb',
  backgroundColor: '#f9fafb',
  borderRadius: '12px',
  padding: '10px 12px',
  fontFamily: 'inherit',
  fontSize: '14px',
  color: '#1e1b4b',
  lineHeight: '1.5',
  minHeight: '40px',
};

export const composerFooterStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '8px',
};

export function getPostButtonStyle(disabled: boolean): React.CSSProperties {
  return {
    all: 'unset',
    cursor: disabled ? 'not-allowed' : 'pointer',
    padding: '8px 18px',
    borderRadius: '28px',
    background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
    color: '#fff',
    fontSize: '12px',
    fontWeight: '700',
    opacity: disabled ? 0.4 : 1,
  };
}

export const signinHintStyle: React.CSSProperties = {
  backgroundColor: '#fdf4ff',
  border: '1px solid #e9d5ff',
  borderRadius: '12px',
  padding: '12px 16px',
  fontSize: '12px',
  color: '#6b7280',
  textAlign: 'center',
};
