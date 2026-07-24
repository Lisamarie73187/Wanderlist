import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { placeToRow } from '../../hooks/useTrip';
import { useAuthForm } from '../../hooks/useAuthForm';
import { generateSlug } from '../../lib/slug';
import type { Trip, Place } from '../../types';
import type { User } from '@supabase/supabase-js';

export const useSaveTripModal = (trip: Trip, places: Place[]) => {
  const navigate = useNavigate();
  const authForm = useAuthForm();

  const saveTrip = async (user: User): Promise<{ slug: string } | { error: string }> => {
    const slug = generateSlug(trip.name);

    const { data: tripRow, error: tripErr } = await supabase
      .from('trips')
      .insert({ name: trip.name, slug, user_id: user.id })
      .select('id, slug')
      .single();

    if (tripErr || !tripRow) return { error: 'Failed to save trip' };

    if (places.length > 0) {
      const rows = places.map((p) => placeToRow(p, tripRow.id, user.id));
      const { error: placesErr } = await supabase.from('places').insert(rows);
      if (placesErr) return { error: 'Trip saved, but places failed to save' };
    }

    return { slug: tripRow.slug };
  };

  return { ...authForm, navigate, saveTrip };
};
