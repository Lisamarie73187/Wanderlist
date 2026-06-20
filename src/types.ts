export interface Place {
  id: string;
  name: string;
  address: string;
  coordinates: [number, number]; // [lng, lat]
  day: number;
  website?: string;
  phone?: string;
  rating?: number;
  reviewCount?: number;
  category?: string;
  description?: string;
  photoUrl?: string;
  menuUrl?: string;
  notes?: string;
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
