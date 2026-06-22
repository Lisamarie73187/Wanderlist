import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { PlaceCard } from '../PlaceCard';
import type { ItineraryListProps } from './types';
import { useItineraryList } from './useItineraryList';
import {
  DAY_COLORS,
  containerStyle, headerStyle, headerTopRowStyle,
  tripTitleStyle, tripSubtitleStyle,
  actionsColumnStyle, actionsRowStyle, headerButtonStyle, addPlaceButtonStyle,
  bodyStyle, emptyStateStyle,
  getDayHeaderStyle, dayRowStyle, getDividerStyle,
  dragHandleStyle, dragHandleIconStyle,
  legConnectorStyle, legLineStyle, legPillStyle,
} from './styles';

export function ItineraryList({
  trip, places, selectedId, onSelect,
  isOwner, onAddPlace, onEditPlace, onDeletePlace,
  onLogout, onDashboard, onManageCollaborators, shareButton, onReorder,
}: ItineraryListProps) {
  const { days, byDay, legs, handleDragEnd } = useItineraryList(places, onReorder);

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div style={headerTopRowStyle}>
          <div>
            <h1 style={tripTitleStyle}>🗺️ {trip.name}</h1>
            <p style={tripSubtitleStyle}>
              {days.length} {days.length === 1 ? 'day' : 'days'} · {places.length} {places.length === 1 ? 'stop' : 'stops'}
            </p>
          </div>
          <div style={actionsColumnStyle}>
            <div style={actionsRowStyle}>
              {shareButton}
              {isOwner && onManageCollaborators && (
                <button onClick={onManageCollaborators} style={headerButtonStyle}>
                  👥 Collaborate
                </button>
              )}
            </div>
            {isOwner && (
              <div style={actionsRowStyle}>
                <button onClick={onDashboard} style={headerButtonStyle}>← Trips</button>
                <button onClick={onLogout} style={headerButtonStyle}>Sign Out</button>
              </div>
            )}
          </div>
        </div>

        {isOwner && (
          <button onClick={onAddPlace} style={addPlaceButtonStyle}>
            + Add a Place
          </button>
        )}
      </div>

      <div style={bodyStyle}>
        {days.length === 0 && (
          <div style={emptyStateStyle}>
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
                <div style={dayRowStyle}>
                  <div style={getDayHeaderStyle(color)}>Day {day}</div>
                  <div style={getDividerStyle(color)} />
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
                                      style={dragHandleStyle}
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <span style={dragHandleIconStyle}>⠿</span>
                                    </div>
                                    <PlaceCard
                                      place={place}
                                      index={idx}
                                      isSelected={selectedId === place.id}
                                      onSelect={onSelect}
                                      accentColor={color}
                                      tripId={trip.id}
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
                                tripId={trip.id}
                                isEditMode={false}
                                onEdit={onEditPlace}
                                onDelete={onDeletePlace}
                              />
                            )}
                            {leg && (
                              <div style={legConnectorStyle}>
                                <div style={{ ...legLineStyle, background: color, opacity: 0.3 }} />
                                <span style={legPillStyle}>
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
