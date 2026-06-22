import type { Place } from '../../types';

export interface EditPlaceModalProps {
  place: Place;
  maxDay: number;
  onClose: () => void;
  onSaved: (updated: Place) => void;
}
