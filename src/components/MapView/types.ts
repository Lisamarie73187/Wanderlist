import type { Place } from '../../types';

export interface MapViewProps {
  places: Place[];
  selectedId: string | null;
  onSelect: (place: Place) => void;
  visible?: boolean;
  onSuggestPlaces?: () => void;
}
