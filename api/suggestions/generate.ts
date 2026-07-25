import type { VercelRequest, VercelResponse } from '@vercel/node';
import { generateObject } from 'ai';
import { z } from 'zod';
import { supabaseAdmin } from '../_lib/supabaseAdmin.js';

const GOOGLE_API_KEY = process.env.GOOGLE_PLACES_API_KEY!;
const PLACES_BASE = 'https://places.googleapis.com/v1';
const MAPBOX_TOKEN = (process.env.MAPBOX_TOKEN ?? process.env.VITE_MAPBOX_TOKEN)!;
const RIDB_API_KEY = process.env.RIDB_API_KEY!;
const RIDB_BASE = 'https://ridb.recreation.gov/api/v1';
const RIDB_CATEGORIES = new Set(['Camping', 'Park', 'Attraction']);

const CATEGORIES = ['Restaurant', 'Lodging', 'Camping', 'Park', 'Attraction', 'Place'] as const;
const MAX_SUGGESTIONS = 10;
const MAX_CANDIDATES_FOR_PROMPT = 40;
const CORRIDOR_SAMPLE_COUNT = 2;
const CORRIDOR_RADIUS_METERS = 2500;
// Recreation facilities are sparser than restaurants/attractions, so RIDB
// search uses a wider radius than Google's — 20mi around each stop, a
// tighter 10mi along route-corridor sample points.
const RADIUS_MILES = 20;
const CORRIDOR_RADIUS_MILES = 10;

// Radius + corridor search can fan out to dozens of Google Places calls for a
// large multi-day trip. Firing them all at once risks the same 429 throttling
// this codebase already hit once for photo resolves (see MAX_CONCURRENT in
// src/lib/placesApi.ts) — cap concurrency here too. Higher than that 6-call
// cap since this is one user-initiated request, not dozens of cards mounting
// on page load at once.
const MAX_CONCURRENT_PLACES_CALLS = 10;

const mapWithConcurrency = async <T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> => {
  const results: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return results;
};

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
  orderIndex: number;
  coordinates: [number, number];
}

interface Candidate {
  id: string;
  source: 'google' | 'ridb';
  name: string;
  address: string;
  coordinates: [number, number];
  category: string;
  rating?: number;
  website?: string;
  viaRoute?: boolean;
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

const searchNearby = async (
  lng: number,
  lat: number,
  category?: string,
  radius = 8000,
  viaRoute = false,
): Promise<Candidate[]> => {
  const r = await fetch(`${PLACES_BASE}/places:searchNearby`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': GOOGLE_API_KEY,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.primaryTypeDisplayName,places.rating,places.websiteUri',
    },
    body: JSON.stringify({
      locationRestriction: {
        circle: { center: { latitude: lat, longitude: lng }, radius },
      },
      maxResultCount: 10,
      ...(category && category !== 'Place' ? { includedTypes: typesForCategory(category) } : {}),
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
      source: 'google' as const,
      name: displayName?.text ?? '',
      address: (p.formattedAddress as string) ?? '',
      coordinates: [loc.longitude, loc.latitude] as [number, number],
      category: mapCategory(primaryType?.text),
      rating: p.rating as number | undefined,
      website: p.websiteUri as string | undefined,
      viaRoute,
    };
  });
};

const fetchRouteGeometry = async (
  from: [number, number],
  to: [number, number],
): Promise<[number, number][] | null> => {
  const coords = `${from.join(',')};${to.join(',')}`;
  const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coords}?overview=full&geometries=geojson&access_token=${MAPBOX_TOKEN}`;

  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    const data = await r.json();
    const coordinates = data?.routes?.[0]?.geometry?.coordinates as [number, number][] | undefined;
    return coordinates ?? null;
  } catch {
    return null;
  }
};

const sampleAlongRoute = (coordinates: [number, number][], count: number): [number, number][] => {
  if (coordinates.length <= count) return coordinates;
  const step = coordinates.length / (count + 1);
  return Array.from({ length: count }, (_, i) => coordinates[Math.round(step * (i + 1))]);
};

const typesForCategory = (category: string): string[] => {
  switch (category) {
    case 'Restaurant': return ['restaurant', 'cafe'];
    case 'Lodging': return ['lodging', 'hotel'];
    case 'Camping': return ['campground', 'rv_park'];
    case 'Park': return ['park', 'hiking_area'];
    case 'Attraction': return ['tourist_attraction', 'museum', 'art_gallery'];
    default: return [];
  }
};

const mapRidbCategory = (facilityType?: string): string => {
  const lower = (facilityType ?? '').toLowerCase();
  if (lower.includes('campground') || lower.includes('camp')) return 'Camping';
  if (lower.includes('trail') || lower.includes('day use') || lower.includes('picnic')) return 'Park';
  return 'Attraction';
};

const searchRidbFacilities = async (
  lng: number,
  lat: number,
  radiusMiles: number,
  viaRoute = false,
): Promise<Candidate[]> => {
  const url = `${RIDB_BASE}/facilities?latitude=${lat}&longitude=${lng}&radius=${radiusMiles}&limit=10`;

  try {
    const r = await fetch(url, { headers: { apikey: RIDB_API_KEY, accept: 'application/json' } });
    if (!r.ok) return [];
    const data = await r.json();
    return ((data.RECDATA ?? []) as Record<string, unknown>[])
      .filter((f) => f.FacilityLatitude != null && f.FacilityLongitude != null)
      .map((f) => ({
        id: f.FacilityID as string,
        source: 'ridb' as const,
        name: (f.FacilityName as string) ?? '',
        address: '',
        coordinates: [Number(f.FacilityLongitude), Number(f.FacilityLatitude)] as [number, number],
        category: mapRidbCategory(f.FacilityTypeDescription as string | undefined),
        // No canonical detail-page URL field on the RIDB record; the
        // /camping/campgrounds/ path only resolves for actual campgrounds, so
        // link to search-by-ID instead, which works for every facility type.
        website: `https://www.recreation.gov/search?q=${encodeURIComponent(f.FacilityName as string ?? '')}`,
        viaRoute,
      }));
  } catch {
    return [];
  }
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const jwt = req.headers.authorization?.replace('Bearer ', '');
  if (!jwt) return res.status(401).json({ error: 'Unauthorized' });

  const { data: { user: caller }, error: authErr } = await supabaseAdmin.auth.getUser(jwt);
  if (authErr || !caller) return res.status(401).json({ error: 'Unauthorized' });

  const { tripId, category, day } = req.body as { tripId?: string; category?: string; day?: number };
  if (!tripId) return res.status(400).json({ error: 'tripId required' });
  if (category !== undefined && !CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
    return res.status(400).json({ error: 'Invalid category' });
  }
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
    .select('name, category, day, order_index, lng, lat')
    .eq('trip_id', tripId);
  if (day !== undefined) placesQuery = placesQuery.eq('day', day);

  const { data: placeRows, error: placesErr } = await placesQuery;
  if (placesErr) return res.status(500).json({ error: 'Failed to load trip places' });

  const existingPlaces: ExistingPlace[] = (placeRows ?? []).map((p) => ({
    name: p.name,
    category: p.category,
    day: p.day,
    orderIndex: p.order_index,
    coordinates: [p.lng, p.lat],
  }));

  if (existingPlaces.length === 0) {
    return res.status(400).json({ error: 'Add at least one place before requesting suggestions' });
  }

  try {
    const days = Array.from(new Set(existingPlaces.map((p) => p.day)));
    const legs = days.flatMap((d) => {
      const dayPlaces = existingPlaces.filter((p) => p.day === d).sort((a, b) => a.orderIndex - b.orderIndex);
      return dayPlaces.slice(1).map((to, i) => [dayPlaces[i], to] as const);
    });

    // RIDB has nothing useful for Restaurant/Lodging — only search it when the
    // active category (or "All") could plausibly match a recreation facility.
    const includeRidb = category === undefined || RIDB_CATEGORIES.has(category);

    // Radius search doesn't depend on route geometry, so kick both off together
    // instead of waiting on routes before starting any Places calls.
    const radiusJobs: Array<() => Promise<Candidate[]>> = existingPlaces.flatMap((p) => [
      () => searchNearby(p.coordinates[0], p.coordinates[1], category),
      ...(includeRidb ? [() => searchRidbFacilities(p.coordinates[0], p.coordinates[1], RADIUS_MILES)] : []),
    ]);

    const [radiusCandidateLists, routeGeometries] = await Promise.all([
      mapWithConcurrency(radiusJobs, MAX_CONCURRENT_PLACES_CALLS, (job) => job()),
      mapWithConcurrency(legs, MAX_CONCURRENT_PLACES_CALLS, ([from, to]) =>
        fetchRouteGeometry(from.coordinates, to.coordinates),
      ),
    ]);

    const corridorJobs: Array<() => Promise<Candidate[]>> = routeGeometries.flatMap((geometry) => {
      if (!geometry) return [];
      return sampleAlongRoute(geometry, CORRIDOR_SAMPLE_COUNT).flatMap(([lng, lat]) => [
        () => searchNearby(lng, lat, category, CORRIDOR_RADIUS_METERS, true),
        ...(includeRidb ? [() => searchRidbFacilities(lng, lat, CORRIDOR_RADIUS_MILES, true)] : []),
      ]);
    });
    const corridorCandidateLists = await mapWithConcurrency(corridorJobs, MAX_CONCURRENT_PLACES_CALLS, (job) => job());

    const seen = new Set<string>();
    const candidates = [...radiusCandidateLists.flat(), ...corridorCandidateLists.flat()]
      .filter((c) => {
        const key = `${c.source}:${c.id}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, MAX_CANDIDATES_FOR_PROMPT);

    if (candidates.length === 0) {
      return res.json({ suggestions: [] });
    }

    const { object } = await generateObject({
      model: 'anthropic/claude-sonnet-5',
      schema: suggestionSchema,
      prompt: `You are helping plan a trip. Here are the places already on the itinerary:
${existingPlaces.map((p) => `- ${p.name} (${p.category ?? 'Place'}, Day ${p.day})`).join('\n')}

Here are nearby candidate places found via Google Places and Recreation.gov${category ? ` filtered to category "${category}"` : ''}. Candidates marked "on route" sit along the driving path between two consecutive stops on the same day, so adding them costs little to no detour — prefer those when they're a good fit. Candidates marked "Recreation.gov" are federal recreation facilities (campgrounds, trailheads, visitor centers, etc.):
${candidates.map((c) => `- ${c.name} | ${c.category} | ${c.address} | id: ${c.id} | coordinates: [${c.coordinates[0]}, ${c.coordinates[1]}]${c.rating ? ` | rating: ${c.rating}` : ''}${c.viaRoute ? ' | on route' : ''}${c.source === 'ridb' ? ' | Recreation.gov' : ''}`).join('\n')}

Pick the best ${MAX_SUGGESTIONS} candidates that would genuinely complement this itinerary. Avoid duplicates of existing places. For each, return its exact id from the list above and a one-sentence reason it fits — mention if it's conveniently on the way when that's the case. Only return ids that appear in the candidate list.`,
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
