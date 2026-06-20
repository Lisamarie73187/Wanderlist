import { useState, useEffect } from 'react';
import { ItineraryList } from './components/ItineraryList';
import { MapView } from './components/MapView';
import { places } from './data/places';
import type { Place } from './types';

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  function handleSelect(place: Place) {
    setSelectedId(place.id === selectedId ? null : place.id);
    if (isMobile) setMobileView('map');
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* List panel */}
      <div style={{
        width: isMobile ? '100%' : '460px',
        minWidth: isMobile ? 'unset' : '400px',
        flexShrink: 0,
        display: isMobile && mobileView !== 'list' ? 'none' : 'flex',
        flexDirection: 'column',
        height: '100vh',
      }}>
        <ItineraryList places={places} selectedId={selectedId} onSelect={handleSelect} />
      </div>

      {/* Map panel */}
      <div style={{
        flex: 1,
        display: isMobile && mobileView !== 'map' ? 'none' : 'block',
        position: 'relative',
        height: '100vh',
        width: isMobile ? '100%' : undefined,
      }}>
        <MapView places={places} selectedId={selectedId} onSelect={(p) => setSelectedId(p.id === selectedId ? null : p.id)} />
      </div>

      {/* Mobile toggle */}
      {isMobile && (
        <div style={{
          position: 'fixed',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 200,
          background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
          borderRadius: '30px',
          padding: '4px',
          boxShadow: '0 4px 20px rgba(124,58,237,0.4)',
          display: 'flex',
        }}>
          <button
            onClick={() => setMobileView('list')}
            style={{
              padding: '10px 24px',
              borderRadius: '26px',
              border: 'none',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              background: mobileView === 'list' ? '#fff' : 'transparent',
              color: mobileView === 'list' ? '#7c3aed' : '#fff',
              transition: 'all 0.2s ease',
            }}
          >
            ☰ List
          </button>
          <button
            onClick={() => setMobileView('map')}
            style={{
              padding: '10px 24px',
              borderRadius: '26px',
              border: 'none',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              background: mobileView === 'map' ? '#fff' : 'transparent',
              color: mobileView === 'map' ? '#db2777' : '#fff',
              transition: 'all 0.2s ease',
            }}
          >
            🗺 Map
          </button>
        </div>
      )}
    </div>
  );
}
