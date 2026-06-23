import type { Place } from '../../types';

export interface PlaceCardProps {
  place: Place;
  isSelected: boolean;
  onSelect: (place: Place) => void;
  index: number;
  accentColor: string;
  tripId: string;
  isEditMode?: boolean;
  onEdit?: (place: Place) => void;
  onDelete?: (place: Place) => void;
}

export interface StarRatingProps {
  rating: number;
  reviewCount?: number;
}

export interface CategoryColors {
  bg: string;
  text: string;
}
