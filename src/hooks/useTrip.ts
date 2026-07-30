import { useState, useEffect, useCallback, type Dispatch, type SetStateAction } from 'react';
import { supabase } from '../lib/supabase';
import type { Trip, Place } from '../types';

interface UseTripResult {
  trip: Trip | null;
  setTrip: Dispatch<SetStateAction<Trip | null>>;
  places: Place[];
  setPlaces: Dispatch<SetStateAction<Place[]>>;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const rowToPlace = (row: Record<string, unknown>): Place => {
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
};

export const placeToRow = (place: Place, tripId: string, userId: string): Record<string, unknown> => {
  return {
    trip_id: tripId,
    user_id: userId,
    order_index: place.orderIndex,
    day: place.day,
    name: place.name,
    address: place.address,
    lng: place.coordinates[0],
    lat: place.coordinates[1],
    website: place.website ?? null,
    phone: place.phone ?? null,
    rating: place.rating ?? null,
    review_count: place.reviewCount ?? null,
    category: place.category ?? null,
    hours: place.hours ?? null,
    photo_url: place.photoUrl ?? null,
    google_place_id: place.googlePlaceId ?? null,
    description: place.description ?? null,
    long_description: place.longDescription ?? null,
    appointments: place.appointments ?? null,
    menu_url: place.menuUrl ?? null,
    notes: place.notes && place.notes.length > 0 ? JSON.stringify(place.notes) : null,
  };
};

export const useTrip = (slug: string): UseTripResult => {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data: tripData, error: tripErr } = await supabase
      .from('trips')
      .select('id, name, slug, created_at, user_id, owner_email, start_date, end_date')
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
      ownerEmail: tripData.owner_email ?? undefined,
      startDate: tripData.start_date ?? undefined,
      endDate: tripData.end_date ?? undefined,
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

  return { trip, setTrip, places, setPlaces, loading, error, refetch: fetch };
};
