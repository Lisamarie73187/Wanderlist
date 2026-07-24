import type { Place } from '../../types';
import type { Suggestion } from '../../hooks/useSuggestions';

export interface AiSuggestionsPanelProps {
  tripId: string;
  userId: string;
  day?: number;
  onClose: () => void;
  onAdded: (place: Place) => void;
  onSuggestionsChange: (suggestions: Suggestion[]) => void;
}
