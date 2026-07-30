import { supabase } from './supabase';
import { generateSlug } from './slug';

/**
 * Deletes a trip and its places. Expenses and collaborators are removed by the
 * ON DELETE CASCADE on their trip_id FKs; places has no such constraint, so it
 * is cleared explicitly first to avoid orphaned rows.
 */
export const deleteTrip = async (tripId: string): Promise<string | null> => {
  const { error: placesErr } = await supabase.from('places').delete().eq('trip_id', tripId);
  if (placesErr) return 'Failed to delete trip places';

  const { error: tripErr } = await supabase.from('trips').delete().eq('id', tripId);
  if (tripErr) return 'Failed to delete trip';

  return null;
};

/** Sets (or clears, with null) the trip start and end dates. Returns an error message or null. */
export const setTripDates = async (
  tripId: string,
  startDate: string | null,
  endDate: string | null,
): Promise<string | null> => {
  const { error } = await supabase
    .from('trips')
    .update({ start_date: startDate, end_date: endDate })
    .eq('id', tripId);

  return error ? 'Failed to save trip dates' : null;
};

/** Renames a trip, regenerating its slug. Returns the new slug, or an error. */
export const renameTrip = async (
  tripId: string,
  name: string,
): Promise<{ slug: string; error: null } | { slug: null; error: string }> => {
  const trimmed = name.trim();
  if (!trimmed) return { slug: null, error: 'Trip name cannot be empty' };

  const slug = generateSlug(trimmed);

  const { error } = await supabase
    .from('trips')
    .update({ name: trimmed, slug })
    .eq('id', tripId);

  if (error) return { slug: null, error: 'Failed to rename trip' };

  return { slug, error: null };
};
