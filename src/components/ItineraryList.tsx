import type { Trip, Place } from '../types';
import { PlaceCard } from './PlaceCard';

interface ItineraryListProps {
  trip: Trip;
  places: Place[];
  selectedId: string | null;
  onSelect: (place: Place) => void;
  isOwner: boolean;
  onAddPlace: () => void;
  onEditPlace: (place: Place) => void;
  onDeletePlace: (place: Place) => void;
  onLogout: () => void;
  onDashboard: () => void;
  shareButton: React.ReactNode;
}

const DAY_COLORS = ['#7c3aed', '#0d9488', '#db2777'];

export function ItineraryList({
  trip, places, selectedId, onSelect,
  isOwner, onAddPlace, onEditPlace, onDeletePlace,
  onLogout, onDashboard, shareButton,
}: ItineraryListProps) {
  const days = Array.from(new Set(places.map((p) => p.day))).sort((a, b) => a - b);
  const byDay = (day: number) => places.filter((p) => p.day === day);
  const globalIndex = (place: Place) => places.indexOf(place);

  return (
    <div style={{
      width: '100%', height: '100vh', overflowY: 'auto',
      backgroundColor: '#fdf4ff', borderRight: '1px solid #e9d5ff',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{
        padding: '20px 20px 14px',
        background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#fff', lineHeight: '1.3' }}>
              🗺️ {trip.name}
            </h1>
            <p style={{ margin: '3px 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.8)' }}>
              {days.length} {days.length === 1 ? 'day' : 'days'} · {places.length} {places.length === 1 ? 'stop' : 'stops'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '6px', flexShrink: 0, alignItems: 'center' }}>
            {shareButton}
            {isOwner && (
              <>
                <button
                  onClick={onDashboard}
                  style={{
                    padding: '8px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.3)',
                    background: 'rgba(255,255,255,0.15)', color: '#fff',
                    fontSize: '12px', fontWeight: '600', cursor: 'pointer',
                  }}
                >
                  ← Trips
                </button>
                <button
                  onClick={onLogout}
                  style={{
                    padding: '8px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.3)',
                    background: 'rgba(255,255,255,0.15)', color: '#fff',
                    fontSize: '12px', fontWeight: '600', cursor: 'pointer',
                  }}
                >
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>

        {isOwner && (
          <button
            onClick={onAddPlace}
            style={{
              marginTop: '12px', width: '100%', padding: '10px',
              borderRadius: '10px', border: '2px dashed rgba(255,255,255,0.5)',
              background: 'rgba(255,255,255,0.1)', color: '#fff',
              fontSize: '14px', fontWeight: '600', cursor: 'pointer',
            }}
          >
            + Add a Place
          </button>
        )}
      </div>

      <div style={{ padding: '20px' }}>
        {days.length === 0 && (
          <div style={{ padding: '40px 16px', textAlign: 'center', color: '#9ca3af' }}>
            <p style={{ fontSize: '24px', marginBottom: '8px' }}>🏔️</p>
            <p style={{ fontWeight: '600', color: '#6b7280' }}>No places yet.</p>
            {isOwner && <p style={{ fontSize: '13px' }}>Click "+ Add a Place" to get started.</p>}
          </div>
        )}

        {days.map((day, i) => {
          const color = DAY_COLORS[i % DAY_COLORS.length];
          return (
            <div key={day}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '16px 0 14px' }}>
                <div style={{
                  padding: '7px 22px', borderRadius: '20px',
                  backgroundColor: color, color: '#fff',
                  fontSize: '15px', fontWeight: '700', letterSpacing: '0.5px',
                }}>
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
                  isEditMode={isOwner}
                  onEdit={onEditPlace}
                  onDelete={onDeletePlace}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
