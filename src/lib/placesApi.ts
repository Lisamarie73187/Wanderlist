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
}

export async function searchPlaces(query: string): Promise<PlaceSearchResult[]> {
  const res = await fetch('/api/places/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error('Search failed');
  const data = await res.json();
  return data.results ?? [];
}

export async function getPlaceDetail(placeId: string): Promise<PlaceSearchResult> {
  const res = await fetch('/api/places/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ placeId }),
  });
  if (!res.ok) throw new Error('Detail fetch failed');
  const data = await res.json();
  return data.place;
}
