import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { placeToRow } from '../../hooks/useTrip';
import { useAuthForm } from '../../hooks/useAuthForm';
import { generateSlug } from '../../lib/slug';
import type { Trip, Place } from '../../types';

export function useSaveTripModal(trip: Trip, places: Place[], onClose: () => void) {
  const navigate = useNavigate();
  const {
    mode, email, setEmail, password, setPassword,
    error, setError, loading, submit, toggleMode,
  } = useAuthForm();
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const user = await submit();
    if (!user) return;

    setSaving(true);
    setError('');

    const slug = generateSlug(trip.name);

    const { data: tripRow, error: tripErr } = await supabase
      .from('trips')
      .insert({ name: trip.name, slug, user_id: user.id })
      .select('id, slug')
      .single();

    if (tripErr || !tripRow) {
      setError('Failed to save trip');
      setSaving(false);
      return;
    }

    if (places.length > 0) {
      const rows = places.map((p) => placeToRow(p, tripRow.id, user.id));
      const { error: placesErr } = await supabase.from('places').insert(rows);
      if (placesErr) {
        setError('Trip saved, but places failed to save');
        setSaving(false);
        return;
      }
    }

    onClose();
    navigate(`/trip/${tripRow.slug}`);
  }

  return {
    mode, email, setEmail, password, setPassword,
    error, loading: loading || saving, handleSubmit, toggleMode,
  };
}
