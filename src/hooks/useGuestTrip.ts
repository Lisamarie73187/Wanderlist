import { useState, type Dispatch, type SetStateAction } from 'react';
import type { Trip, Place } from '../types';

interface UseGuestTripResult {
  trip: Trip;
  places: Place[];
  setPlaces: Dispatch<SetStateAction<Place[]>>;
  setTripName: (name: string) => void;
}

export const useGuestTrip = (): UseGuestTripResult => {
  const [tripId] = useState(() => crypto.randomUUID());
  const [tripName, setTripName] = useState('My Trip');
  const [places, setPlaces] = useState<Place[]>([]);

  const trip: Trip = {
    id: tripId,
    name: tripName,
    slug: '',
    createdAt: new Date().toISOString(),
    userId: undefined,
  };

  return { trip, places, setPlaces, setTripName };
};
