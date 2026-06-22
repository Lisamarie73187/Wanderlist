import { useEffect, useState } from 'react';
import type { Place } from '../../types';
import { DAY_COLORS, CATEGORY_COLORS, appointmentConfigs } from './styles';

export function usePlaceDrawer(place: Place | null, onClose: () => void) {
  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Lock body scroll when open
  useEffect(() => {
    if (place) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [place]);

  const accentColor = place ? DAY_COLORS[(place.day - 1) % DAY_COLORS.length] : DAY_COLORS[0];
  const cat = place?.category ? (CATEGORY_COLORS[place.category] ?? { bg: '#f8fafc', text: '#475569' }) : null;
  const appointmentConfig = place?.appointments ? (appointmentConfigs[place.appointments] ?? null) : null;

  return { accentColor, cat, appointmentConfig };
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function useHoursDisplay(hours: string) {
  const [expanded, setExpanded] = useState(false);
  const days = hours.split(' | ');
  const todayName = DAY_NAMES[new Date().getDay()];
  const todayLine = days.find((d) => d.startsWith(todayName));
  const todayHours = todayLine ? todayLine.replace(`${todayName}: `, '') : null;

  function toggleExpanded() {
    setExpanded((x) => !x);
  }

  return { days, todayName, todayHours, expanded, toggleExpanded };
}
