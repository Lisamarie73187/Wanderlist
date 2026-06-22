import type { Place } from '../../types';

export interface PlaceDrawerProps {
  place: Place | null;
  onClose: () => void;
  isEditMode?: boolean;
  onEdit?: (place: Place) => void;
  isMobile?: boolean;
}

export interface HoursDisplayProps {
  hours: string;
}
