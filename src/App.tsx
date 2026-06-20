import { useState } from 'react';
import { ItineraryList } from './components/ItineraryList';
import { MapView } from './components/MapView';
import { places } from './data/places';
import type { Place } from './types';

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function handleSelect(place: Place) {
    setSelectedId(place.id === selectedId ? null : place.id);
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <ItineraryList places={places} selectedId={selectedId} onSelect={handleSelect} />
      <MapView places={places} selectedId={selectedId} onSelect={handleSelect} />
    </div>
  );
}
