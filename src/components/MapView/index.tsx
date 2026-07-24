import 'mapbox-gl/dist/mapbox-gl.css';
import { Route, Sparkles } from 'lucide-react';
import { Icon } from '../ui';
import type { MapViewProps } from './types';
import { useMapView } from './useMapView';
import * as styles from './styles';

export function MapView({ places, selectedId, onSelect, visible = true, onSuggestPlaces }: MapViewProps) {
  const { containerRef, showRoutes, toggleRoutes } = useMapView(places, selectedId, onSelect, visible);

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
      {onSuggestPlaces && (
        <button
          type="button"
          onClick={onSuggestPlaces}
          aria-label="AI Suggestions"
          style={styles.suggestButtonStyle}
        >
          <Icon icon={Sparkles} size="lg" />
          AI Suggestions
        </button>
      )}
    </div>
  );
}
