import { useState, useEffect, useCallback, type Dispatch, type SetStateAction } from 'react';
import { supabase } from '../lib/supabase';
import type { Trip, Place } from '../types';

interface UseTripResult {
  trip: Trip | null;
  places: Place[];
  setPlaces: Dispatch<SetStateAction<Place[]>>;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function rowToPlace(row: Record<string, unknown>): Place {
  return {
    id: row.id as string,
    tripId: row.trip_id as string,
    name: row.name as string,
    address: row.address as string,
    coordinates: [row.lng as number, row.lat as number],
    day: row.day as number,
    orderIndex: row.order_index as number,
    website: row.website as string | undefined,
    phone: row.phone as string | undefined,
    rating: row.rating as number | undefined,
    reviewCount: row.review_count as number | undefined,
    category: row.category as string | undefined,
    description: row.description as string | undefined,
    longDescription: row.long_description as string | undefined,
    photoUrl: row.photo_url as string | undefined,
    menuUrl: row.menu_url as string | undefined,
    appointments: row.appointments as Place['appointments'],
    hours: row.hours as string | undefined,
    notes: row.notes ? (() => { try { const p = JSON.parse(row.notes as string); return Array.isArray(p) ? p : [row.notes as string]; } catch { return [row.notes as string]; } })() : undefined,
    googlePlaceId: row.google_place_id as string | undefined,
  };
}

export function useTrip(slug: string): UseTripResult {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data: tripData, error: tripErr } = await supabase
      .from('trips')
      .select('id, name, slug, created_at, user_id')
      .eq('slug', slug)
      .single();

    if (tripErr || !tripData) {
      setError('Trip not found');
      setLoading(false);
      return;
    }

    setTrip({
      id: tripData.id,
      name: tripData.name,
      slug: tripData.slug,
      createdAt: tripData.created_at,
      userId: tripData.user_id,
    });

    const { data: placesData, error: placesErr } = await supabase
      .from('places')
      .select('*')
      .eq('trip_id', tripData.id)
      .order('day', { ascending: true })
      .order('order_index', { ascending: true });

    if (placesErr) {
      setError('Failed to load places');
    } else {
      setPlaces((placesData ?? []).map(rowToPlace));
    }

    setLoading(false);
  }, [slug]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { trip, places, setPlaces, loading, error, refetch: fetch };
}
