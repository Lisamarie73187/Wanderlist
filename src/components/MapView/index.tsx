import 'mapbox-gl/dist/mapbox-gl.css';
import { useState } from 'react';
import { Route, Sparkles } from 'lucide-react';
import { Icon } from '../ui';
import { AiSuggestionsPanel } from '../AiSuggestionsPanel';
import type { Suggestion } from '../../hooks/useSuggestions';
import type { MapViewProps } from './types';
import { useMapView } from './useMapView';
import * as styles from './styles';

export function MapView({
  places, selectedId, onSelect, visible = true,
  tripId, userId, suggestDay = null, onOpenSuggestions, onCloseSuggestions, onSuggestionAdded,
}: MapViewProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [selectedSuggestionId, setSelectedSuggestionId] = useState<string | null>(null);
  const { containerRef, showRoutes, toggleRoutes } = useMapView(
    places, selectedId, onSelect, visible, suggestions, selectedSuggestionId, setSelectedSuggestionId,
  );

  const handleClose = () => {
    setSuggestions([]);
    setSelectedSuggestionId(null);
    onCloseSuggestions?.();
  };

  return (
    <div style={styles.wrapperStyle}>
      <div ref={containerRef} style={styles.containerStyle} />
      <button
        type="button"
        onClick={toggleRoutes}
        aria-pressed={showRoutes}
        aria-label={showRoutes ? 'Hide driving routes' : 'Show driving routes'}
        style={styles.getRouteToggleButtonStyle(showRoutes)}
      >
        <Icon icon={Route} size="lg" />
        Routes
      </button>
      {onOpenSuggestions && (
        <button
          type="button"
          onClick={onOpenSuggestions}
          aria-label="AI Suggestions"
          style={styles.suggestButtonStyle}
        >
          <Icon icon={Sparkles} size="lg" />
          AI Suggestions
        </button>
      )}
      {suggestDay !== null && tripId && userId && onSuggestionAdded && (
        <AiSuggestionsPanel
          tripId={tripId}
          userId={userId}
          day={suggestDay === 'trip' ? undefined : suggestDay}
          selectedSuggestionId={selectedSuggestionId}
          onSelectSuggestion={setSelectedSuggestionId}
          onClose={handleClose}
          onAdded={onSuggestionAdded}
          onSuggestionsChange={setSuggestions}
        />
      )}
    </div>
  );
}
