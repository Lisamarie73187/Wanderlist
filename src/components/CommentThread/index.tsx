import { useEffect, useRef, useState } from 'react';
import { Image, X } from 'lucide-react';
import { Icon } from '../ui';
import { useCommentThread } from './useCommentThread';
import type { CommentThreadProps } from './types';
import type { Comment } from '../../types';
import * as styles from './styles';

const formatTimestamp = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

const avatarColorFor = (authorId: string): string => {
  let hash = 0;
  for (let i = 0; i < authorId.length; i++) hash = (hash * 31 + authorId.charCodeAt(i)) | 0;
  return styles.AVATAR_COLORS[Math.abs(hash) % styles.AVATAR_COLORS.length];
};

const initialFor = (email: string): string => email.charAt(0).toUpperCase();

interface CommentRowProps {
  comment: Comment;
  isOwn: boolean;
  isEditing: boolean;
  editDraft: string;
  onEditDraftChange: (value: string) => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSubmitEdit: () => void;
  onDelete: () => void;
}

function CommentRow({ comment, isOwn, isEditing, editDraft, onEditDraftChange, onStartEdit, onCancelEdit, onSubmitEdit, onDelete }: CommentRowProps) {
  return (
    <div style={styles.commentRowStyle}>
      <div style={styles.getAvatarStyle(avatarColorFor(comment.authorId))}>
        {initialFor(comment.authorEmail)}
      </div>
      <div style={styles.commentBodyWrapStyle}>
        <div style={styles.metaRowStyle}>
          <span style={styles.authorStyle}>{comment.authorEmail}</span>
          <span style={styles.timeStyle}>{formatTimestamp(comment.createdAt)}</span>
        </div>
        {isEditing ? (
          <div style={styles.composerInputWrapStyle}>
            <textarea
              value={editDraft}
              onChange={(e) => onEditDraftChange(e.target.value)}
              style={styles.textareaStyle}
              rows={2}
              autoFocus
            />
            <div style={styles.composerFooterStyle}>
              <button onClick={onCancelEdit} style={styles.actionButtonStyle}>Cancel</button>
              <button
                onClick={onSubmitEdit}
                disabled={!editDraft.trim()}
                style={styles.getPostButtonStyle(!editDraft.trim())}
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <>
            {comment.body && <p style={styles.textStyle}>{comment.body}</p>}
            {comment.photoUrl && (
              <img src={comment.photoUrl} alt="" style={styles.commentPhotoStyle} />
            )}
            {isOwn && (
              <div style={styles.actionsRowStyle}>
                <button onClick={onStartEdit} style={styles.actionButtonStyle}>Edit</button>
                <button onClick={onDelete} style={styles.deleteActionButtonStyle}>Delete</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function CommentThread({ comments, currentUserId, onAdd, onUpdate, onDelete }: CommentThreadProps) {
  const {
    draft, setDraft, draftPhoto, setDraftPhoto, submitDraft,
    editingId, editDraft, setEditDraft, startEdit, cancelEdit, submitEdit,
  } = useCommentThread({ onAdd, onUpdate });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [draftPhotoUrl, setDraftPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!draftPhoto) { setDraftPhotoUrl(null); return; }
    const url = URL.createObjectURL(draftPhoto);
    setDraftPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [draftPhoto]);

  return (
    <div>
      <hr style={styles.dividerStyle} />

      <div style={styles.headRowStyle}>
        <span style={styles.titleStyle}>Comments</span>
        <span style={styles.countStyle}>{comments.length}</span>
      </div>

      {comments.length === 0 ? (
        <div style={styles.emptyStateStyle}>
          <p style={styles.emptyStatePrimaryStyle}>No comments yet</p>
          <p style={styles.emptyStateSubStyle}>Start the conversation about this stop.</p>
        </div>
      ) : (
        <div style={styles.listStyle}>
          {comments.map((comment) => (
            <CommentRow
              key={comment.id}
              comment={comment}
              isOwn={comment.authorId === currentUserId}
              isEditing={editingId === comment.id}
              editDraft={editDraft}
              onEditDraftChange={setEditDraft}
              onStartEdit={() => startEdit(comment.id, comment.body)}
              onCancelEdit={cancelEdit}
              onSubmitEdit={submitEdit}
              onDelete={() => onDelete(comment.id)}
            />
          ))}
        </div>
      )}

      {currentUserId ? (
        <div style={styles.composerRowStyle}>
          <div style={styles.getAvatarStyle(avatarColorFor(currentUserId))}>?</div>
          <div style={styles.composerInputWrapStyle}>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Add a comment…"
              style={styles.textareaStyle}
              rows={1}
            />
            {draftPhotoUrl && (
              <div style={styles.draftPhotoPreviewWrapStyle}>
                <img src={draftPhotoUrl} alt="" style={styles.draftPhotoPreviewStyle} />
                <button
                  onClick={() => setDraftPhoto(null)}
                  style={styles.removeDraftPhotoButtonStyle}
                  aria-label="Remove photo"
                >
                  <Icon icon={X} size="sm" />
                </button>
              </div>
            )}
            <div style={styles.composerActionsRowStyle}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => setDraftPhoto(e.target.files?.[0] ?? null)}
                style={{ display: 'none' }}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                style={styles.photoButtonStyle}
                aria-label="Attach a photo"
                title="Attach a photo"
              >
                <Icon icon={Image} size="md" />
              </button>
              <button
                onClick={submitDraft}
                disabled={!draft.trim() && !draftPhoto}
                style={styles.getPostButtonStyle(!draft.trim() && !draftPhoto)}
              >
                Post
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div style={styles.signinHintStyle}>Sign in to join the conversation</div>
      )}
    </div>
  );
}
