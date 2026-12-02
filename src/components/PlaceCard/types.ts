import type { Place } from '../../types';
import type { Rank } from '../../hooks/useRankings';

export interface PlaceCardProps {
  place: Place;
  index: number;
  accentColor: string;
  getRank: (placeId: string) => Rank | null;
  setRank: (placeId: string, rank: Rank | null) => void;
  isLoggedIn: boolean;
  isEditMode?: boolean;
  commentCount?: number;
}

export interface CategoryColors {
  bg: string;
  text: string;
}
