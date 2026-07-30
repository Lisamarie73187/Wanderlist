import type { Comment } from '../../types';

export interface CommentThreadProps {
  comments: Comment[];
  currentUserId?: string;
  onAdd: (body: string, photo?: File) => void;
  onUpdate: (id: string, body: string) => void;
  onDelete: (id: string) => void;
}
