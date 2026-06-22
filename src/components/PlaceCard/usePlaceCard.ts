import type { Place } from '../../types';
import { CATEGORY_COLORS, appointmentBadgeConfigs } from './styles';

export function usePlaceCard(place: Place) {
  const categoryColors = place.category
    ? (CATEGORY_COLORS[place.category] ?? { bg: '#f8fafc', text: '#475569' })
    : null;

  const appointmentConfig = place.appointments
    ? (appointmentBadgeConfigs[place.appointments] ?? null)
    : null;

  const starFull = place.rating ? Math.floor(place.rating) : 0;
  const starHalf = place.rating ? place.rating - starFull >= 0.5 : false;
  const starEmpty = place.rating ? 5 - starFull - (starHalf ? 1 : 0) : 0;

  return { categoryColors, appointmentConfig, starFull, starHalf, starEmpty };
}
