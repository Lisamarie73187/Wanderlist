import { useState } from 'react';
import type { CommentThreadProps } from './types';

export const useCommentThread = ({ onAdd, onUpdate }: Pick<CommentThreadProps, 'onAdd' | 'onUpdate'>) => {
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const submitDraft = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setDraft('');
  };

  const startEdit = (id: string, body: string) => {
    setEditingId(id);
    setEditDraft(body);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft('');
  };

  const submitEdit = () => {
    const trimmed = editDraft.trim();
    if (!trimmed || !editingId) return;
    onUpdate(editingId, trimmed);
    cancelEdit();
  };

  return {
    draft, setDraft, submitDraft,
    editingId, editDraft, setEditDraft, startEdit, cancelEdit, submitEdit,
  };
};
