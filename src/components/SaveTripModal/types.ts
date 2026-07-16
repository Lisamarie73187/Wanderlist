import type { Trip, Place } from '../../types';

export interface SaveTripModalProps {
  trip: Trip;
  places: Place[];
  onClose: () => void;
}
