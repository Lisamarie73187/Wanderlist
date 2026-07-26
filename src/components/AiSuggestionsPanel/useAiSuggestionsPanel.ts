import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { rowToPlace } from '../../hooks/useTrip';
import { getPlaceDetail } from '../../lib/placesApi';
import { useSuggestions, type Suggestion } from '../../hooks/useSuggestions';
import type { Place } from '../../types';

export type PanelView = 'explore' | 'category' | 'search-results';

export const useAiSuggestionsPanel = (tripId: string, day: number | undefined) => {
  const {
    suggestions, loading, error, fetchSuggestions, browseCategory, dismiss, reset,
    categories, categoriesLoading, fetchCategories,
  } = useSuggestions();

  const [view, setView] = useState<PanelView>('explore');
  const [activeCategoryLabel, setActiveCategoryLabel] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories(tripId, day);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripId, day]);

  const submitQuery = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setSubmittedQuery(trimmed);
    setView('search-results');
    fetchSuggestions(tripId, { day, query: trimmed });
  };

  const selectCategory = (label: string, categoryQuery: string) => {
    setActiveCategoryLabel(label);
    setView('category');
    browseCategory(tripId, categoryQuery, day);
  };

  const backToExplore = () => {
    setView('explore');
    setActiveCategoryLabel(null);
    reset();
  };

  const closePicker = () => {
    setView('explore');
    setActiveCategoryLabel(null);
    setQuery('');
    setSubmittedQuery(null);
    reset();
  };

  const addSuggestion = async (
    suggestion: Suggestion,
    userId: string,
  ): Promise<Place | { error: string }> => {
    setAddingId(suggestion.id);
    try {
      const targetDay = suggestion.day ?? day ?? 1;
      const detail = await getPlaceDetail(suggestion.id).catch(() => null);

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
        website: detail?.website ?? suggestion.website ?? null,
        phone: detail?.phone ?? null,
        rating: detail?.rating ?? null,
        review_count: detail?.reviewCount ?? null,
        category: detail?.category ?? suggestion.category,
        hours: detail?.hours ?? null,
        photo_url: null,
        google_place_id: suggestion.id,
        description: detail?.description ?? suggestion.description ?? null,
      }).select('*').single();

      if (insertErr || !newRow) return { error: 'Failed to add place' };
      dismiss(suggestion.id);
      return rowToPlace(newRow as Record<string, unknown>);
    } finally {
      setAddingId(null);
    }
  };

  return {
    view, activeCategoryLabel, selectCategory, backToExplore,
    categories, categoriesLoading,
    suggestions, loading, error,
    query, setQuery, submittedQuery, submitQuery, closePicker,
    addingId, addSuggestion,
  };
};
