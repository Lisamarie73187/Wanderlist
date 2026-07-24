const API_KEY = import.meta.env.VITE_GOOGLE_PLACES_API_KEY;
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
  'editorialSummary',
].join(',');

export interface PlaceSearchResult {
  googlePlaceId: string;
  name: string;
  address: string;
  coordinates: [number, number];
  phone?: string;
  website?: string;
  rating?: number;
  reviewCount?: number;
  category?: string;
  hours?: string;
  photoUrl?: string;
  description?: string;
}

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

const mapCategory = (primaryType?: string): string => {
  if (!primaryType) return 'Place';
  const lower = primaryType.toLowerCase().replace(/ /g, '_');
  for (const [key, val] of Object.entries(CATEGORY_MAP)) {
    if (lower.includes(key)) return val;
  }
  return 'Place';
};

const mapPlace = (p: Record<string, unknown>): PlaceSearchResult => {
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

  const editorial = p.editorialSummary as { text?: string } | undefined;

  return {
    googlePlaceId: p.id as string,
    name: displayName?.text ?? '',
    address: (p.formattedAddress as string) ?? '',
    coordinates: loc ? [loc.longitude, loc.latitude] : [0, 0],
    phone: p.nationalPhoneNumber as string | undefined,
    website: p.websiteUri as string | undefined,
    rating: p.rating as number | undefined,
    reviewCount: p.userRatingCount as number | undefined,
    category: mapCategory(primaryType?.text),
    hours: hoursText,
    photoUrl,
    description: editorial?.text,
  };
};

// Google Places photo resource names (photos/AaVGc3k…) expire, so we never
// persist the resolved /media URL — it goes stale and 400s. Instead we keep the
// stable googlePlaceId and resolve a fresh photo URL on demand here, caching the
// result per place for the session so a trip's images resolve at most once.
const photoUrlCache = new Map<string, string | null>();
// De-dupe concurrent resolves of the same place so a list of N cards can't fire
// N identical request chains at once.
const inFlight = new Map<string, Promise<string | null>>();

// Cap simultaneous resolves. A large trip (30+ places) mounting all its cards at
// once would otherwise fire 60+ requests instantly and get throttled by Google
// (429), which surfaces as silently-missing images. Excess resolves queue here.
const MAX_CONCURRENT = 6;
let active = 0;
const queue: Array<() => void> = [];

const acquire = (): Promise<void> =>
  new Promise((resolve) => {
    if (active < MAX_CONCURRENT) {
      active += 1;
      resolve();
    } else {
      queue.push(resolve);
    }
  });

const release = (): void => {
  active -= 1;
  const next = queue.shift();
  if (next) {
    active += 1;
    next();
  }
};

const fetchPhotoUrl = async (googlePlaceId: string): Promise<string | null> => {
  await acquire();
  try {
    const detailRes = await fetch(`${BASE}/places/${googlePlaceId}?fields=photos`, {
      headers: { 'X-Goog-Api-Key': API_KEY },
    });
    if (!detailRes.ok) throw new Error('photo lookup failed');

    const detail = await detailRes.json();
    const photoName = (detail.photos as Array<{ name: string }> | undefined)?.[0]?.name;
    if (!photoName) {
      photoUrlCache.set(googlePlaceId, null);
      return null;
    }

    // skipHttpRedirect returns the resolved image URL as JSON instead of a 302.
    const mediaRes = await fetch(
      `${BASE}/${photoName}/media?maxWidthPx=800&skipHttpRedirect=true&key=${API_KEY}`,
    );
    if (!mediaRes.ok) throw new Error('photo media failed');

    const media = await mediaRes.json();
    const uri = (media.photoUri as string | undefined) ?? null;
    photoUrlCache.set(googlePlaceId, uri);
    return uri;
  } catch {
    // Don't cache failures — a transient error (e.g. throttling) shouldn't blank
    // the image forever; a later mount or onError retry can resolve it.
    return null;
  } finally {
    release();
  }
};

export const resolvePhotoUrl = async (googlePlaceId: string): Promise<string | null> => {
  const cached = photoUrlCache.get(googlePlaceId);
  if (cached !== undefined) return cached;

  const pending = inFlight.get(googlePlaceId);
  if (pending) return pending;

  const promise = fetchPhotoUrl(googlePlaceId).finally(() => {
    inFlight.delete(googlePlaceId);
  });
  inFlight.set(googlePlaceId, promise);
  return promise;
};

export const searchPlaces = async (query: string): Promise<PlaceSearchResult[]> => {
  const r = await fetch(`${BASE}/places:searchText`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': API_KEY,
      'X-Goog-FieldMask': `places.${FIELD_MASK.split(',').join(',places.')}`,
    },
    body: JSON.stringify({ textQuery: query, languageCode: 'en', maxResultCount: 5 }),
  });
  if (!r.ok) throw new Error('Search failed');
  const data = await r.json();
  return ((data.places ?? []) as Record<string, unknown>[]).map(mapPlace);
};

export const getPlaceDetail = async (placeId: string): Promise<PlaceSearchResult> => {
  const r = await fetch(`${BASE}/places/${placeId}`, {
    headers: {
      'X-Goog-Api-Key': API_KEY,
      'X-Goog-FieldMask': FIELD_MASK,
    },
  });
  if (!r.ok) throw new Error('Detail fetch failed');
  const data = await r.json();
  return mapPlace(data);
};
