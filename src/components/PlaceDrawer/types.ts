import type { Place, Comment } from '../../types';

export interface PlaceDrawerProps {
  place: Place | null;
  onClose: () => void;
  isEditMode?: boolean;
  onEdit?: (place: Place) => void;
  isMobile?: boolean;
  comments?: Comment[];
  currentUserId?: string;
  onAddComment?: (body: string, photo?: File) => void;
  onUpdateComment?: (id: string, body: string) => void;
  onDeleteComment?: (id: string) => void;
}

export interface HoursDisplayProps {
  hours: string;
}
