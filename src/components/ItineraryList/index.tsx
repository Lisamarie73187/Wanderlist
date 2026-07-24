import { useEffect, useRef, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { PlaceCard } from '../PlaceCard';
import type { ItineraryListProps } from './types';
import { useItineraryList } from './useItineraryList';
import { useRankings } from '../../hooks/useRankings';
import {
  DAY_COLORS,
  containerStyle, headerStyle, headerTopRowStyle,
  tripTitleStyle, tripSubtitleStyle,
  actionsRowStyle, addPlaceButtonStyle, headerButtonStyle, logInButtonStyle,
  bodyStyle, emptyStateStyle,
  getDayHeaderStyle, getDayDateStyle, dayRowStyle, getDividerStyle,
  dragHandleStyle, dragHandleIconStyle,
  legConnectorStyle, legLineStyle, legPillStyle,
  overnightConnectorStyle, overnightLineStyle, overnightPillStyle,
  hamburgerButtonStyle, menuWrapperStyle, menuDropdownStyle,
  menuItemStyle, menuDividerStyle, menuItemDangerStyle,
} from './styles';

export function ItineraryList({
  trip, places, selectedId, onSelect,
  isOwner, onAddPlace, onEditPlace, onDeletePlace,
  onLogout, onDashboard, onManageCollaborators, onRenameTrip, onSetStartDate, onDeleteTrip, shareButton, onReorder,
  onOpenBudget, onSaveTrip, onLogIn, isGuest = false,
}: ItineraryListProps) {
  const { days, byDay, dayLabel, legs, overnightLeg, handleDragEnd } = useItineraryList(places, onReorder, isGuest, trip.startDate);
  const placeIds = places.map((p) => p.id);
  const { getRank, setRank, isLoggedIn } = useRankings(placeIds);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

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
          <div style={actionsRowStyle}>
            {shareButton}
            {isGuest && onSaveTrip && (
              <button onClick={onSaveTrip} style={headerButtonStyle}>
                💾 Save Trip
              </button>
            )}
            {isGuest && !isLoggedIn && onLogIn && (
              <button onClick={onLogIn} style={logInButtonStyle}>
                Log In
              </button>
            )}
            {isGuest && isLoggedIn && onDashboard && (
              <button onClick={onDashboard} style={logInButtonStyle}>
                My Trips →
              </button>
            )}
            {!isGuest && (
              <div ref={menuRef} style={menuWrapperStyle}>
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  style={hamburgerButtonStyle}
                  aria-label="Menu"
                >
                  ☰
                </button>
                {menuOpen && (
                  <div style={menuDropdownStyle}>
                    {onOpenBudget && (
                      <button style={menuItemStyle} onClick={() => { onOpenBudget(); setMenuOpen(false); }}>
                        💰 Budget
                      </button>
                    )}
                    {isOwner && onManageCollaborators && (
                      <button style={menuItemStyle} onClick={() => { onManageCollaborators(); setMenuOpen(false); }}>
                        👥 Collaborate
                      </button>
                    )}
                    {onRenameTrip && (
                      <button style={menuItemStyle} onClick={() => { onRenameTrip(); setMenuOpen(false); }}>
                        ✏️ Rename Trip
                      </button>
                    )}
                    {onSetStartDate && (
                      <button style={menuItemStyle} onClick={() => { onSetStartDate(); setMenuOpen(false); }}>
                        📅 {trip.startDate ? 'Change Dates' : 'Set Start Date'}
                      </button>
                    )}
                    {onDeleteTrip && (
                      <button style={menuItemDangerStyle} onClick={() => { onDeleteTrip(); setMenuOpen(false); }}>
                        🗑 Delete Trip
                      </button>
                    )}
                    <div style={menuDividerStyle} />
                    {onDashboard && (
                      <button style={menuItemStyle} onClick={() => { onDashboard(); setMenuOpen(false); }}>
                        ← Trips
                      </button>
                    )}
                    {onLogout && (
                      <button style={menuItemDangerStyle} onClick={() => { onLogout(); setMenuOpen(false); }}>
                        Sign Out
                      </button>
                    )}
                  </div>
                )}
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
            const nightLeg = overnightLeg(day);
            return (
              <div key={day}>
                <div style={dayRowStyle}>
                  <div style={getDayHeaderStyle(color)}>Day {day}</div>
                  {dayLabel(day) && (
                    <div style={getDayDateStyle(color)}>{dayLabel(day)}</div>
                  )}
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
                                      getRank={getRank}
                                      setRank={setRank}
                                      isLoggedIn={isLoggedIn}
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
                                getRank={getRank}
                                setRank={setRank}
                                isLoggedIn={isLoggedIn}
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

                {nightLeg && (
                  <div style={overnightConnectorStyle}>
                    <div style={overnightLineStyle} />
                    <span style={overnightPillStyle}>
                      🌙 to Day {days[i + 1]} · {nightLeg.duration} · {nightLeg.distance}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </DragDropContext>
      </div>
    </div>
  );
}
