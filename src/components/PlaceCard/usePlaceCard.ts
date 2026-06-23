import { useCallback } from 'react';
import type { Place } from '../../types';
import { useRankings, RANK_LABELS, type Rank } from '../../hooks/useRankings';
import { CATEGORY_COLORS, appointmentBadgeConfigs } from './styles';

export { RANK_LABELS };
export type { Rank };

export function usePlaceCard(place: Place, tripId: string) {
  const { getRank, setRank, isLoggedIn } = useRankings(tripId);

  const categoryColors = place.category
    ? (CATEGORY_COLORS[place.category] ?? { bg: '#f8fafc', text: '#475569' })
    : null;

  const appointmentConfig = place.appointments
    ? (appointmentBadgeConfigs[place.appointments] ?? null)
    : null;

  const starFull = place.rating ? Math.floor(place.rating) : 0;
  const starHalf = place.rating ? place.rating - starFull >= 0.5 : false;
  const starEmpty = place.rating ? 5 - starFull - (starHalf ? 1 : 0) : 0;

  const currentRank = getRank(place.id);

  const handleRank = useCallback((rank: Rank | null) => {
    setRank(place.id, rank);
  }, [place.id, setRank]);

  return { categoryColors, appointmentConfig, starFull, starHalf, starEmpty, currentRank, handleRank, isLoggedIn };
}
