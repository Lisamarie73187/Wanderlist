import { useCallback } from 'react';
import type { Place } from '../../types';
import { type Rank, RANK_LABELS } from '../../hooks/useRankings';
import { CATEGORY_COLORS } from './styles';

export { RANK_LABELS };
export type { Rank };

interface UsePlaceCardProps {
  place: Place;
  getRank: (placeId: string) => Rank | null;
  setRank: (placeId: string, rank: Rank | null) => void;
}

export const usePlaceCard = ({ place, getRank, setRank }: UsePlaceCardProps) => {
  const categoryColors = place.category
    ? (CATEGORY_COLORS[place.category] ?? { bg: '#f8fafc', text: '#475569' })
    : null;

  const starFull = place.rating ? Math.floor(place.rating) : 0;
  const starHalf = place.rating ? place.rating - starFull >= 0.5 : false;
  const starEmpty = place.rating ? 5 - starFull - (starHalf ? 1 : 0) : 0;

  const currentRank = getRank(place.id);

  const handleRank = useCallback((rank: Rank | null) => {
    setRank(place.id, rank);
  }, [place.id, setRank]);

  return { categoryColors, starFull, starHalf, starEmpty, currentRank, handleRank };
};
