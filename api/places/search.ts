import type { VercelRequest, VercelResponse } from '@vercel/node';

const API_KEY = process.env.GOOGLE_PLACES_API_KEY!;
const BASE = 'https://places.googleapis.com/v1';
const FIELD_MASK = [
  'id',
  'displayName',
  'formattedAddress',
  'location',
  'nationalPhoneNumber',
  'websiteUri',
  'regularOpeningHours',
  'rating',
  'userRatingCount',
  'primaryTypeDisplayName',
  'photos',
].join(',');

const CATEGORY_MAP: Record<string, string> = {
  winery: 'Winery',
  vineyard: 'Winery',
  wine_bar: 'Winery',
  restaurant: 'Restaurant',
  cafe: 'Restaurant',
  food: 'Restaurant',
  lodging: 'Lodging',
  hotel: 'Lodging',
  motel: 'Lodging',
  park: 'Park',
  natural_feature: 'Park',
  tourist_attraction: 'Attraction',
  museum: 'Attraction',
  art_gallery: 'Attraction',
};

function mapCategory(primaryType?: string): string {
  if (!primaryType) return 'Place';
  const lower = primaryType.toLowerCase().replace(/ /g, '_');
  for (const [key, val] of Object.entries(CATEGORY_MAP)) {
    if (lower.includes(key)) return val;
  }
  return 'Place';
}

function mapPlace(p: Record<string, unknown>) {
  const photos = p.photos as Array<{ name: string }> | undefined;
  const photoName = photos?.[0]?.name;
  const photoUrl = photoName
    ? `${BASE}/${photoName}/media?maxWidthPx=800&key=${API_KEY}`
    : undefined;

  const hours = p.regularOpeningHours as { weekdayDescriptions?: string[] } | undefined;
  const hoursText = hours?.weekdayDescriptions?.join(' | ');

  const loc = p.location as { latitude: number; longitude: number } | undefined;
  const displayName = p.displayName as { text?: string } | undefined;
  const primaryType = p.primaryTypeDisplayName as { text?: string } | undefined;

  return {
    googlePlaceId: p.id,
    name: displayName?.text ?? '',
    address: p.formattedAddress ?? '',
    coordinates: loc ? [loc.longitude, loc.latitude] : [0, 0],
    phone: p.nationalPhoneNumber ?? undefined,
    website: p.websiteUri ?? undefined,
    rating: p.rating ?? undefined,
    reviewCount: p.userRatingCount ?? undefined,
    category: mapCategory(primaryType?.text),
    hours: hoursText,
    photoUrl,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const { query, placeId } = req.body as { query?: string; placeId?: string };

  try {
    if (placeId) {
      // Fetch full detail for a single place
      const r = await fetch(`${BASE}/places/${placeId}`, {
        headers: {
          'X-Goog-Api-Key': API_KEY,
          'X-Goog-FieldMask': FIELD_MASK,
        },
      });
      if (!r.ok) return res.status(r.status).json({ error: 'Places API error' });
      const data = await r.json();
      return res.json({ place: mapPlace(data) });
    }

    if (query) {
      // Text search
      const r = await fetch(`${BASE}/places:searchText`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': API_KEY,
          'X-Goog-FieldMask': `places.${FIELD_MASK.split(',').join(',places.')}`,
        },
        body: JSON.stringify({ textQuery: query, languageCode: 'en', maxResultCount: 5 }),
      });
      if (!r.ok) return res.status(r.status).json({ error: 'Places API error' });
      const data = await r.json();
      const results = ((data.places ?? []) as Record<string, unknown>[]).map(mapPlace);
      return res.json({ results });
    }

    return res.status(400).json({ error: 'Provide query or placeId' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal error' });
  }
}
