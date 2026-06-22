export interface Trip {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  userId?: string;
}

export interface Place {
  id: string;
  tripId: string;
  name: string;
  address: string;
  coordinates: [number, number]; // [lng, lat]
  day: number;
  orderIndex: number;
  website?: string;
  phone?: string;
  rating?: number;
  reviewCount?: number;
  category?: string;
  description?: string;
  longDescription?: string;
  photoUrl?: string;
  menuUrl?: string;
  appointments?: 'Required' | 'Recommended' | 'walk ins';
  hours?: string;
  notes?: string[];
  googlePlaceId?: string;
}

export interface VenueInput {
  id: string;
  name: string;
  address: string;
  day: number;
  notes?: string;
}

export interface DayGroup {
  day: number;
  places: Place[];
}
