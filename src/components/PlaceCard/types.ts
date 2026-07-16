import type { Place } from '../../types';
import type { Rank } from '../../hooks/useRankings';

export interface PlaceCardProps {
  place: Place;
  isSelected: boolean;
  onSelect: (place: Place) => void;
  index: number;
  accentColor: string;
  getRank: (placeId: string) => Rank | null;
  setRank: (placeId: string, rank: Rank | null) => void;
  isLoggedIn: boolean;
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
