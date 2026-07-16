import type { Place } from '../../types';

export interface EditPlaceModalProps {
  place: Place;
  maxDay: number;
  isGuest?: boolean;
  onClose: () => void;
  onSaved: (updated: Place) => void;
}
