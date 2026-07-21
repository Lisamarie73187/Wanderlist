import { useState, useEffect, useRef } from 'react';
import type { DropResult } from '@hello-pangea/dnd';
import { supabase } from '../../lib/supabase';
import { useDistances } from '../../hooks/useDistances';
import { formatDayLabel } from '../../lib/tripDates';
import type { Place } from '../../types';

export function useItineraryList(
  places: Place[],
  onReorder: (places: Place[]) => void,
  isGuest = false,
  startDate?: string,
) {
  const days = Array.from(new Set(places.map((p) => p.day))).sort((a, b) => a - b);
  const dayLabel = (day: number) => formatDayLabel(startDate, day);
  const byDay = (day: number) => places.filter((p) => p.day === day).sort((a, b) => a.orderIndex - b.orderIndex);
  const legs = useDistances(places);

  // Leg from the last place of `day` to the first place of the following day.
  const overnightLeg = (day: number) => {
    const nextDay = days[days.indexOf(day) + 1];
    if (nextDay === undefined) return null;
    const from = byDay(day).at(-1);
    const to = byDay(nextDay)[0];
    if (!from || !to) return null;
    return legs[`${from.id}-${to.id}`] ?? null;
  };

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  async function handleDragEnd(result: DropResult) {
    if (!result.destination) return;
    const day = Number(result.source.droppableId);
    const dayPlaces = byDay(day);
    const reordered = Array.from(dayPlaces);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);

    const otherPlaces = places.filter((p) => p.day !== day);
    const updatedPlaces = [
      ...otherPlaces,
      ...reordered.map((p, i) => ({ ...p, orderIndex: i })),
    ].sort((a, b) => a.day - b.day || a.orderIndex - b.orderIndex);

    onReorder(updatedPlaces);

    if (isGuest) return;

    await Promise.all(
      reordered.map((p, i) =>
        supabase.from('places').update({ order_index: i }).eq('id', p.id)
      )
    );
  }

  return { days, byDay, dayLabel, legs, overnightLeg, handleDragEnd, menuOpen, setMenuOpen, menuRef };
}
