import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { supabase } from '../lib/supabase';
import { useDistances } from '../hooks/useDistances';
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
  onManageCollaborators?: () => void;
  shareButton: React.ReactNode;
  onReorder: (places: Place[]) => void;
}

const DAY_COLORS = [
  '#7c3aed', // purple
  '#0d9488', // teal
  '#db2777', // pink
  '#ea580c', // orange
  '#2563eb', // blue
  '#16a34a', // green
  '#dc2626', // red
  '#ca8a04', // amber
  '#0891b2', // cyan
  '#9333ea', // violet
];

export function ItineraryList({
  trip, places, selectedId, onSelect,
  isOwner, onAddPlace, onEditPlace, onDeletePlace,
  onLogout, onDashboard, onManageCollaborators, shareButton, onReorder,
}: ItineraryListProps) {
  const days = Array.from(new Set(places.map((p) => p.day))).sort((a, b) => a - b);
  const byDay = (day: number) => places.filter((p) => p.day === day).sort((a, b) => a.orderIndex - b.orderIndex);
  const legs = useDistances(places);

  async function handleDragEnd(result: DropResult) {
    if (!result.destination) return;
    const day = Number(result.source.droppableId);
    const dayPlaces = byDay(day);
    const reordered = Array.from(dayPlaces);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);

    // Build updated full places list preserving other days
    const otherPlaces = places.filter((p) => p.day !== day);
    const updatedPlaces = [
      ...otherPlaces,
      ...reordered.map((p, i) => ({ ...p, orderIndex: i })),
    ].sort((a, b) => a.day - b.day || a.orderIndex - b.orderIndex);

    onReorder(updatedPlaces);

    // Persist new order_index values
    await Promise.all(
      reordered.map((p, i) =>
        supabase.from('places').update({ order_index: i }).eq('id', p.id)
      )
    );
  }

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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flexShrink: 0, alignItems: 'flex-end' }}>
            {/* Row 1 */}
            <div style={{ display: 'flex', gap: '6px' }}>
              {shareButton}
              {isOwner && onManageCollaborators && (
                <button
                  onClick={onManageCollaborators}
                  style={{
                    padding: '8px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.3)',
                    background: 'rgba(255,255,255,0.15)', color: '#fff',
                    fontSize: '12px', fontWeight: '600', cursor: 'pointer',
                  }}
                >
                  👥 Collaborate
                </button>
              )}
            </div>
            {/* Row 2 */}
            {isOwner && (
              <div style={{ display: 'flex', gap: '6px' }}>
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
              </div>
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

        <DragDropContext onDragEnd={handleDragEnd}>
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

                <Droppable droppableId={String(day)} isDropDisabled={!isOwner}>
                  {(provided) => (
                    <div ref={provided.innerRef} {...provided.droppableProps}>
                      {byDay(day).map((place, idx, dayArr) => {
                        const nextPlace = dayArr[idx + 1];
                        const leg = nextPlace ? legs[`${place.id}-${nextPlace.id}`] : null;
                        return (
                          <div key={place.id}>
                            {isOwner ? (
                              <Draggable draggableId={place.id} index={idx}>
                                {(drag, snapshot) => (
                                  <div
                                    ref={drag.innerRef}
                                    {...drag.draggableProps}
                                    style={{ ...drag.draggableProps.style, opacity: snapshot.isDragging ? 0.85 : 1 }}
                                  >
                                    <div
                                      {...drag.dragHandleProps}
                                      style={{ cursor: 'grab', display: 'flex', alignItems: 'center', marginBottom: '4px' }}
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <span style={{ color: '#c4b5fd', fontSize: '16px', padding: '0 6px 0 2px', userSelect: 'none' }}>⠿</span>
                                    </div>
                                    <PlaceCard
                                      place={place}
                                      index={idx}
                                      isSelected={selectedId === place.id}
                                      onSelect={onSelect}
                                      accentColor={color}
                                      isEditMode={isOwner}
                                      onEdit={onEditPlace}
                                      onDelete={onDeletePlace}
                                    />
                                  </div>
                                )}
                              </Draggable>
                            ) : (
                              <PlaceCard
                                place={place}
                                index={idx}
                                isSelected={selectedId === place.id}
                                onSelect={onSelect}
                                accentColor={color}
                                isEditMode={false}
                                onEdit={onEditPlace}
                                onDelete={onDeletePlace}
                              />
                            )}
                            {leg && (
                              <div style={{
                                display: 'flex', alignItems: 'center', gap: '8px',
                                padding: '6px 12px', margin: '0 0 0 8px',
                              }}>
                                <div style={{ width: '1px', alignSelf: 'stretch', background: color, opacity: 0.3 }} />
                                <span style={{
                                  fontSize: '12px', color: '#6b7280',
                                  background: '#f3f4f6', borderRadius: '20px',
                                  padding: '3px 10px', whiteSpace: 'nowrap',
                                }}>
                                  🚗 {leg.duration} · {leg.distance}
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </DragDropContext>
      </div>
    </div>
  );
}
