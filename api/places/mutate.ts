import type { VercelRequest, VercelResponse } from '@vercel/node';
import { supabaseAdmin } from '../_lib/supabaseAdmin.js';
import { verifyToken } from '../_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const { action, token, tripId, place, placeId } = req.body as {
    action: 'insert' | 'update' | 'delete';
    token: string;
    tripId: string;
    place?: Record<string, unknown>;
    placeId?: string;
  };

  if (!token || !tripId) return res.status(400).json({ error: 'token and tripId required' });

  const session = verifyToken(token);
  if (!session || session.tripId !== tripId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    if (action === 'insert' && place) {
      // Get next order_index for the day
      const { data: last } = await supabaseAdmin
        .from('places')
        .select('order_index')
        .eq('trip_id', tripId)
        .eq('day', place.day)
        .order('order_index', { ascending: false })
        .limit(1)
        .single();

      const orderIndex = last ? (last.order_index as number) + 1 : 0;

      const { data, error } = await supabaseAdmin
        .from('places')
        .insert({
          trip_id: tripId,
          order_index: orderIndex,
          day: place.day,
          name: place.name,
          address: place.address,
          lng: (place.coordinates as number[])[0],
          lat: (place.coordinates as number[])[1],
          website: place.website ?? null,
          phone: place.phone ?? null,
          rating: place.rating ?? null,
          review_count: place.reviewCount ?? null,
          category: place.category ?? null,
          description: place.description ?? null,
          long_description: place.longDescription ?? null,
          photo_url: place.photoUrl ?? null,
          menu_url: place.menuUrl ?? null,
          appointments: place.appointments ?? null,
          hours: place.hours ?? null,
          notes: place.notes ?? null,
          google_place_id: place.googlePlaceId ?? null,
        })
        .select('*')
        .single();

      if (error) return res.status(500).json({ error: error.message });
      return res.json({ place: data });
    }

    if (action === 'update' && placeId && place) {
      const updates: Record<string, unknown> = {};
      if ('day' in place) updates.day = place.day;
      if ('longDescription' in place) updates.long_description = place.longDescription;
      if ('appointments' in place) updates.appointments = place.appointments;
      if ('notes' in place) updates.notes = place.notes;
      if ('menuUrl' in place) updates.menu_url = place.menuUrl;
      if ('orderIndex' in place) updates.order_index = place.orderIndex;

      const { error } = await supabaseAdmin
        .from('places')
        .update(updates)
        .eq('id', placeId)
        .eq('trip_id', tripId);

      if (error) return res.status(500).json({ error: error.message });
      return res.json({ ok: true });
    }

    if (action === 'delete' && placeId) {
      const { error } = await supabaseAdmin
        .from('places')
        .delete()
        .eq('id', placeId)
        .eq('trip_id', tripId);

      if (error) return res.status(500).json({ error: error.message });
      return res.json({ ok: true });
    }

    return res.status(400).json({ error: 'Invalid action or missing fields' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal error' });
  }
}
