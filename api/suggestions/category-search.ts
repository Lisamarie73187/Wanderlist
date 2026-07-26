import type { VercelRequest, VercelResponse } from '@vercel/node';
import { supabaseAdmin } from '../_lib/supabaseAdmin.js';
import { checkTripAccess, isTripAccessError } from '../_lib/tripAccess.js';

const GOOGLE_API_KEY = process.env.GOOGLE_PLACES_API_KEY!;
const PLACES_BASE = 'https://places.googleapis.com/v1';
const BIAS_RADIUS_METERS = 25000;
const MAX_RESULTS = 15;

const FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.location',
  'places.primaryTypeDisplayName',
  'places.rating',
  'places.websiteUri',
  'places.photos',
  'places.editorialSummary',
].join(',');

const CATEGORY_MAP: Record<string, string> = {
  restaurant: 'Restaurant',
  cafe: 'Restaurant',
  food: 'Restaurant',
  lodging: 'Lodging',
  hotel: 'Lodging',
  campground: 'Camping',
  rv_park: 'Camping',
  park: 'Park',
  natural_feature: 'Park',
  tourist_attraction: 'Attraction',
  museum: 'Attraction',
  art_gallery: 'Attraction',
};

const mapCategory = (primaryType?: string): string => {
  if (!primaryType) return 'Place';
  const lower = primaryType.toLowerCase().replace(/ /g, '_');
  for (const [key, val] of Object.entries(CATEGORY_MAP)) {
    if (lower.includes(key)) return val;
  }
  return 'Place';
};

const photoUrlFor = (p: Record<string, unknown>): string | undefined => {
  const photos = p.photos as Array<{ name: string }> | undefined;
  const photoName = photos?.[0]?.name;
  return photoName ? `${PLACES_BASE}/${photoName}/media?maxWidthPx=800&key=${GOOGLE_API_KEY}` : undefined;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const { tripId, query, day } = req.body as { tripId?: string; query?: string; day?: number };
  if (!tripId) return res.status(400).json({ error: 'tripId required' });
  if (!query || !query.trim()) return res.status(400).json({ error: 'query required' });

  const access = await checkTripAccess(req, tripId);
  if (isTripAccessError(access)) return res.status(access.status).json({ error: access.error });

  let placesQuery = supabaseAdmin
    .from('places')
    .select('lng, lat')
    .eq('trip_id', tripId);
  if (day !== undefined) placesQuery = placesQuery.eq('day', day);

  const { data: placeRows, error: placesErr } = await placesQuery;
  if (placesErr) return res.status(500).json({ error: 'Failed to load trip places' });
  if (!placeRows || placeRows.length === 0) {
    return res.status(400).json({ error: 'Add at least one place before browsing suggestions' });
  }

  const lng = placeRows.reduce((sum, p) => sum + p.lng, 0) / placeRows.length;
  const lat = placeRows.reduce((sum, p) => sum + p.lat, 0) / placeRows.length;

  try {
    const r = await fetch(`${PLACES_BASE}/places:searchText`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_API_KEY,
        'X-Goog-FieldMask': FIELD_MASK,
      },
      body: JSON.stringify({
        textQuery: query.trim(),
        languageCode: 'en',
        maxResultCount: MAX_RESULTS,
        rankPreference: 'RELEVANCE',
        locationBias: {
          circle: { center: { latitude: lat, longitude: lng }, radius: BIAS_RADIUS_METERS },
        },
      }),
    });
    if (!r.ok) return res.json({ suggestions: [] });

    const data = await r.json();
    const places = ((data.places ?? []) as Record<string, unknown>[])
      .map((p) => {
        const loc = p.location as { latitude: number; longitude: number };
        const displayName = p.displayName as { text?: string } | undefined;
        const primaryType = p.primaryTypeDisplayName as { text?: string } | undefined;
        const editorial = p.editorialSummary as { text?: string } | undefined;
        return {
          id: p.id as string,
          name: displayName?.text ?? '',
          address: (p.formattedAddress as string) ?? '',
          coordinates: [loc.longitude, loc.latitude] as [number, number],
          category: mapCategory(primaryType?.text),
          rating: p.rating as number | undefined,
          website: p.websiteUri as string | undefined,
          photoUrl: photoUrlFor(p),
          description: editorial?.text,
          day,
        };
      })
      .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));

    return res.json({ suggestions: places });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to search places' });
  }
}
