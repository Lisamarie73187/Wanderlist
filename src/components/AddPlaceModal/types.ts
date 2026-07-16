import type { Place } from '../../types';

export interface AddPlaceModalProps {
  tripId: string | null;
  userId: string | null;
  places: Place[];
  maxDay: number;
  onClose: () => void;
  onAdded: (place: Place) => void;
}
