import type { Place } from '../../types';

export interface MapViewProps {
  places: Place[];
  selectedId: string | null;
  onSelect: (place: Place) => void;
  visible?: boolean;
  tripId?: string;
  userId?: string;
  suggestDay?: number | 'trip' | null;
  onOpenSuggestions?: () => void;
  onCloseSuggestions?: () => void;
  onSuggestionAdded?: (place: Place) => void;
}
