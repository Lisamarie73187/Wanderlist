import type { VercelRequest, VercelResponse } from '@vercel/node';
import { generateObject } from 'ai';
import { z } from 'zod';
import { supabaseAdmin } from '../_lib/supabaseAdmin.js';

const GOOGLE_API_KEY = process.env.GOOGLE_PLACES_API_KEY!;
const PLACES_BASE = 'https://places.googleapis.com/v1';

const MAX_SUGGESTIONS = 8;
const BIAS_RADIUS_METERS = 25000;

const suggestionSchema = z.object({
  suggestions: z.array(
    z.object({
      id: z.string(),
      reason: z.string(),
    }),
  ),
});

interface ExistingPlace {
  name: string;
  category: string | null;
  day: number;
  coordinates: [number, number];
}

interface Candidate {
  id: string;
  name: string;
  address: string;
  coordinates: [number, number];
  category: string;
  rating?: number;
  website?: string;
}

const CATEGORY_MAP: Record<string, string> = {
  restaurant: 'Restaurant',
  cafe: 'Restaurant',
  food: 'Restaurant',
  lodging: 'Lodging',
  hotel: 'Lodging',
  motel: 'Lodging',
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

const searchText = async (query: string, lat: number, lng: number): Promise<Candidate[]> => {
  const r = await fetch(`${PLACES_BASE}/places:searchText`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': GOOGLE_API_KEY,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.primaryTypeDisplayName,places.rating,places.websiteUri',
    },
    body: JSON.stringify({
      textQuery: query,
      languageCode: 'en',
      maxResultCount: 20,
      locationBias: {
        circle: { center: { latitude: lat, longitude: lng }, radius: BIAS_RADIUS_METERS },
      },
    }),
  });
  if (!r.ok) return [];
  const data = await r.json();
  return ((data.places ?? []) as Record<string, unknown>[]).map((p) => {
    const loc = p.location as { latitude: number; longitude: number };
    const displayName = p.displayName as { text?: string } | undefined;
    const primaryType = p.primaryTypeDisplayName as { text?: string } | undefined;
    return {
      id: p.id as string,
      name: displayName?.text ?? '',
      address: (p.formattedAddress as string) ?? '',
      coordinates: [loc.longitude, loc.latitude] as [number, number],
      category: mapCategory(primaryType?.text),
      rating: p.rating as number | undefined,
      website: p.websiteUri as string | undefined,
    };
  });
};

const centroid = (places: ExistingPlace[]): [number, number] => {
  const lng = places.reduce((sum, p) => sum + p.coordinates[0], 0) / places.length;
  const lat = places.reduce((sum, p) => sum + p.coordinates[1], 0) / places.length;
  return [lng, lat];
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const jwt = req.headers.authorization?.replace('Bearer ', '');
  if (!jwt) return res.status(401).json({ error: 'Unauthorized' });

  const { data: { user: caller }, error: authErr } = await supabaseAdmin.auth.getUser(jwt);
  if (authErr || !caller) return res.status(401).json({ error: 'Unauthorized' });

  const { tripId, query, day } = req.body as { tripId?: string; query?: string; day?: number };
  if (!tripId) return res.status(400).json({ error: 'tripId required' });
  if (!query || !query.trim()) return res.status(400).json({ error: 'query required' });
  if (day !== undefined && (!Number.isInteger(day) || day < 1)) {
    return res.status(400).json({ error: 'Invalid day' });
  }

  const { data: trip } = await supabaseAdmin
    .from('trips')
    .select('user_id')
    .eq('id', tripId)
    .single();
  if (!trip) return res.status(404).json({ error: 'Trip not found' });

  const { data: collaborator } = await supabaseAdmin
    .from('trip_collaborators')
    .select('user_id')
    .eq('trip_id', tripId)
    .eq('user_id', caller.id)
    .maybeSingle();

  if (trip.user_id !== caller.id && !collaborator) {
    return res.status(403).json({ error: 'You do not have access to this trip' });
  }

  let placesQuery = supabaseAdmin
    .from('places')
    .select('name, category, day, lng, lat')
    .eq('trip_id', tripId);
  if (day !== undefined) placesQuery = placesQuery.eq('day', day);

  const { data: placeRows, error: placesErr } = await placesQuery;
  if (placesErr) return res.status(500).json({ error: 'Failed to load trip places' });

  const existingPlaces: ExistingPlace[] = (placeRows ?? []).map((p) => ({
    name: p.name,
    category: p.category,
    day: p.day,
    coordinates: [p.lng, p.lat],
  }));

  if (existingPlaces.length === 0) {
    return res.status(400).json({ error: 'Add at least one place before requesting suggestions' });
  }

  // Bias the search near the specific day's places if scoped to a day,
  // otherwise near the trip's overall centroid.
  const [biasLng, biasLat] = centroid(existingPlaces);

  try {
    const candidates = await searchText(query.trim(), biasLat, biasLng);

    if (candidates.length === 0) {
      return res.json({ suggestions: [] });
    }

    const { object } = await generateObject({
      model: 'anthropic/claude-sonnet-5',
      schema: suggestionSchema,
      prompt: `You are helping plan a trip. The user asked for: "${query.trim()}"

Here are the places already on the itinerary:
${existingPlaces.map((p) => `- ${p.name} (${p.category ?? 'Place'}, Day ${p.day})`).join('\n')}

Here are candidate places found via Google Places search for the user's request:
${candidates.map((c) => `- ${c.name} | ${c.category} | ${c.address} | id: ${c.id}${c.rating ? ` | rating: ${c.rating}` : ''}`).join('\n')}

Pick the best ${MAX_SUGGESTIONS} candidates that genuinely match what the user asked for and would complement this itinerary. Avoid duplicates of existing places. For each, return its exact id from the list above and a one-sentence reason it fits the request. Only return ids that appear in the candidate list.`,
    });

    const candidatesById = new Map(candidates.map((c) => [c.id, c]));
    const suggestions = object.suggestions
      .map((s) => {
        const candidate = candidatesById.get(s.id);
        if (!candidate) return null;
        return { ...candidate, reason: s.reason, day };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null)
      .slice(0, MAX_SUGGESTIONS);

    return res.json({ suggestions });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to generate suggestions' });
  }
}
