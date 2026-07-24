import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { rowToPlace } from '../../hooks/useTrip';
import { getPlaceDetail } from '../../lib/placesApi';
import { useSuggestions, type Suggestion } from '../../hooks/useSuggestions';
import type { Place } from '../../types';

export const SUGGESTION_CATEGORIES = ['Restaurant', 'Lodging', 'Camping', 'Park', 'Attraction'] as const;

export const useAiSuggestionsPanel = (tripId: string, day: number | undefined) => {
  const { suggestions, loading, error, fetchSuggestions, dismiss, reset } = useSuggestions();
  const [category, setCategory] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);

  const selectCategory = (next: string) => {
    setCategory(next);
    fetchSuggestions(tripId, { day, category: next });
  };

  const closePicker = () => {
    setCategory(null);
    reset();
  };

  const addSuggestion = async (
    suggestion: Suggestion,
    userId: string,
  ): Promise<Place | { error: string }> => {
    setAddingId(suggestion.googlePlaceId);
    try {
      const targetDay = suggestion.day ?? day ?? 1;
      const detail = await getPlaceDetail(suggestion.googlePlaceId).catch(() => null);

      const { data: last } = await supabase
        .from('places')
        .select('order_index')
        .eq('trip_id', tripId)
        .eq('day', targetDay)
        .order('order_index', { ascending: false })
        .limit(1)
        .maybeSingle();
      const orderIndex = last ? (last.order_index as number) + 1 : 0;

      const { data: newRow, error: insertErr } = await supabase.from('places').insert({
        trip_id: tripId,
        user_id: userId,
        order_index: orderIndex,
        day: targetDay,
        name: detail?.name ?? suggestion.name,
        address: detail?.address ?? suggestion.address,
        lng: (detail?.coordinates ?? suggestion.coordinates)[0],
        lat: (detail?.coordinates ?? suggestion.coordinates)[1],
        website: detail?.website ?? null,
        phone: detail?.phone ?? null,
        rating: detail?.rating ?? null,
        review_count: detail?.reviewCount ?? null,
        category: detail?.category ?? suggestion.category,
        hours: detail?.hours ?? null,
        photo_url: null,
        google_place_id: suggestion.googlePlaceId,
        description: detail?.description ?? null,
      }).select('*').single();

      if (insertErr || !newRow) return { error: 'Failed to add place' };
      dismiss(suggestion.googlePlaceId);
      return rowToPlace(newRow as Record<string, unknown>);
    } finally {
      setAddingId(null);
    }
  };

  return { suggestions, loading, error, category, selectCategory, closePicker, addingId, addSuggestion };
};
