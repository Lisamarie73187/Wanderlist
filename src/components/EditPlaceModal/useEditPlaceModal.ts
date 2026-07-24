import { supabase } from '../../lib/supabase';
import type { Place } from '../../types';

export interface EditedPlaceDetails {
  day: number;
  longDescription: string;
  appointments: Place['appointments'] | '';
  notes: string[];
  menuUrl: string;
}

export const useEditPlaceModal = (place: Place, isGuest = false) => {
  const savePlace = async (details: EditedPlaceDetails): Promise<Place | { error: string }> => {
    const { day, longDescription, appointments, notes, menuUrl } = details;
    const updated: Place = {
      ...place,
      day,
      longDescription: longDescription || undefined,
      appointments: (appointments || undefined) as Place['appointments'],
      notes: notes.length > 0 ? notes : undefined,
      menuUrl: menuUrl || undefined,
    };

    if (isGuest) return updated;

    const { error: updateErr } = await supabase
      .from('places')
      .update({
        day,
        long_description: longDescription || null,
        appointments: appointments || null,
        notes: notes.length > 0 ? JSON.stringify(notes) : null,
        menu_url: menuUrl || null,
      })
      .eq('id', place.id);

    if (updateErr) return { error: 'Failed to save' };
    return updated;
  };

  return { savePlace };
};
