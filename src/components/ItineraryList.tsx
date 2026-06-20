import type { Place } from '../types';
import { PlaceCard } from './PlaceCard';

interface ItineraryListProps {
  places: Place[];
  selectedId: string | null;
  onSelect: (place: Place) => void;
}

const DAY_COLORS = ['#7c3aed', '#0d9488', '#db2777'];

export function ItineraryList({ places, selectedId, onSelect }: ItineraryListProps) {
  const days = Array.from(new Set(places.map((p) => p.day))).sort((a, b) => a - b);
  const byDay = (day: number) => places.filter((p) => p.day === day);
  const globalIndex = (place: Place) => places.indexOf(place);

  return (
    <div
      style={{
        width: '460px',
        minWidth: '400px',
        height: '100vh',
        overflowY: 'auto',
        backgroundColor: '#fdf4ff',
        borderRight: '1px solid #e9d5ff',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          padding: '24px 20px 16px',
          background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <h1 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#fff' }}>
          🗺️ Trip Itinerary
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'rgba(255,255,255,0.8)' }}>
          {days.length} {days.length === 1 ? 'day' : 'days'} · {places.length} {places.length === 1 ? 'stop' : 'stops'}
        </p>
      </div>

      <div style={{ padding: '20px' }}>
        {days.length === 0 && (
          <div style={{ padding: '40px 16px', textAlign: 'center', color: '#9ca3af' }}>
            <p>No places yet.</p>
            <p style={{ fontSize: '13px' }}>Add venues to <code>src/data/venues.ts</code></p>
          </div>
        )}

        {days.map((day, i) => {
          const color = DAY_COLORS[i % DAY_COLORS.length];
          return (
            <div key={day}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  margin: '16px 0 14px',
                }}
              >
                <div
                  style={{
                    padding: '7px 22px',
                    borderRadius: '20px',
                    backgroundColor: color,
                    color: '#fff',
                    fontSize: '15px',
                    fontWeight: '700',
                    letterSpacing: '0.5px',
                  }}
                >
                  Day {day}
                </div>
                <div style={{ flex: 1, height: '1px', backgroundColor: color, opacity: 0.3 }} />
              </div>

              {byDay(day).map((place) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  index={globalIndex(place)}
                  isSelected={selectedId === place.id}
                  onSelect={onSelect}
                  accentColor={color}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
