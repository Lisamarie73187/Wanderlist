export interface Trip {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  userId?: string;
  ownerEmail?: string;
  startDate?: string; // YYYY-MM-DD; day N === startDate + (N - 1)
  endDate?: string; // YYYY-MM-DD; inclusive end of the trip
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

export interface Expense {
  id: string;
  tripId: string;
  placeId: string | null;
  paidBy: string;
  paidByEmail: string;
  amount: number;
  description: string;
  splitWith: string[];
  createdAt: string;
}

export interface Settlement {
  fromEmail: string;
  toEmail: string;
  amount: number;
}

export interface Comment {
  id: string;
  tripId: string;
  placeId: string;
  authorId: string;
  authorEmail: string;
  body: string;
  createdAt: string;
  photoUrl?: string;
}
