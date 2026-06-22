import 'mapbox-gl/dist/mapbox-gl.css';
import type { MapViewProps } from './types';
import { useMapView } from './useMapView';
import { containerStyle } from './styles';

export function MapView({ places, selectedId, onSelect, visible = true }: MapViewProps) {
  const { containerRef } = useMapView(places, selectedId, onSelect, visible);

  return <div ref={containerRef} style={containerStyle} />;
}
