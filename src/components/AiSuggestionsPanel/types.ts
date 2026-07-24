import type { Place } from '../../types';

export interface AiSuggestionsPanelProps {
  tripId: string;
  userId: string;
  day?: number;
  onClose: () => void;
  onAdded: (place: Place) => void;
}
