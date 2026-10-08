import type { VercelRequest, VercelResponse } from '@vercel/node';
import { generateObject } from 'ai';
import { z } from 'zod';
import { supabaseAdmin } from '../_lib/supabaseAdmin.js';
import { checkTripAccess, isTripAccessError } from '../_lib/tripAccess.js';

const GOOGLE_API_KEY = process.env.GOOGLE_PLACES_API_KEY!;
const PLACES_BASE = 'https://places.googleapis.com/v1';
const BIAS_RADIUS_METERS = 25000;
const CATEGORY_COUNT = 4;

const categoriesSchema = z.object({
  categories: z.array(
    z.object({
      label: z.string(),
      query: z.string(),
    }),
  ).length(CATEGORY_COUNT),
});

const photoUrlFor = (p: Record<string, unknown>): string | undefined => {
  const photos = p.photos as Array<{ name: string }> | undefined;
  const photoName = photos?.[0]?.name;
  return photoName ? `${PLACES_BASE}/${photoName}/media?maxWidthPx=800&key=${GOOGLE_API_KEY}` : undefined;
};

const representativePhoto = async (query: string, lat: number, lng: number): Promise<string | undefined> => {
  try {
    const r = await fetch(`${PLACES_BASE}/places:searchText`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_API_KEY,
        'X-Goog-FieldMask': 'places.photos,places.rating',
      },
      body: JSON.stringify({
        textQuery: query,
        languageCode: 'en',
        maxResultCount: 5,
        locationBias: {
          circle: { center: { latitude: lat, longitude: lng }, radius: BIAS_RADIUS_METERS },
        },
      }),
    });
    if (!r.ok) return undefined;
    const data = await r.json();
    const places = (data.places ?? []) as Record<string, unknown>[];
    const withPhoto = places.find((p) => photoUrlFor(p));
    return withPhoto ? photoUrlFor(withPhoto) : undefined;
  } catch {
    return undefined;
  }
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const { tripId, day } = req.body as { tripId?: string; day?: number };
  if (!tripId) return res.status(400).json({ error: 'tripId required' });

  const access = await checkTripAccess(req, tripId);
  if (isTripAccessError(access)) return res.status(access.status).json({ error: access.error });

  let placesQuery = supabaseAdmin
    .from('places')
    .select('name, category, address, lng, lat')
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
    const { object } = await generateObject({
      model: 'anthropic/claude-haiku-4.5',
      schema: categoriesSchema,
      prompt: `You are helping plan a trip. Here are the places already on the itinerary:
${placeRows.map((p) => `- ${p.name} (${p.category ?? 'Place'}) at ${p.address}`).join('\n')}

Based on this destination, suggest exactly ${CATEGORY_COUNT} browsing categories a traveler here would want to explore — things like top attractions, great restaurants, places to stay, hikes or scenic spots, and one category specific to what makes this destination distinctive (e.g. wineries, beaches, historic sites — whatever actually fits the location, not a generic filler category).

For each category return:
- "label": a short, friendly display name (2-4 words), e.g. "Best Attractions", "Local Favorites", "Scenic Hikes"
- "query": a Google Places search query that would find those results near this destination, e.g. "top rated attractions", "highly rated local restaurants", "scenic hiking trails"`,
    });

    const categories = await Promise.all(
      object.categories.map(async (c) => ({
        ...c,
        photoUrl: await representativePhoto(c.query, lat, lng),
      })),
    );

    return res.json({ categories });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to generate categories' });
  }
}
