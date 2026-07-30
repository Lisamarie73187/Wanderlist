import { useEffect, useRef, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import {
  Map, Save, ArrowRight, ArrowLeft, Menu, Wallet, Users, Pencil,
  Calendar, Trash2, Mountain, GripVertical, Car, Moon, Sparkles,
} from 'lucide-react';
import { Icon } from '../ui';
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
  getDayHeaderStyle, getDayDateStyle, dayRowStyle, getDividerStyle, getSuggestButtonStyle,
  dragHandleStyle, dragHandleIconStyle,
  legConnectorStyle, legLineStyle, legPillStyle,
  overnightConnectorStyle, overnightLineStyle, overnightPillStyle,
  hamburgerButtonStyle, menuWrapperStyle, menuDropdownStyle,
  menuItemStyle, menuDividerStyle, menuItemDangerStyle,
} from './styles';

export function ItineraryList({
  trip, places, comments, selectedId, onSelect,
  isOwner, onAddPlace, onEditPlace, onDeletePlace,
  onLogout, onDashboard, onManageCollaborators, onRenameTrip, onSetStartDate, onDeleteTrip, shareButton, onReorder,
  onOpenBudget, onSaveTrip, onLogIn, isGuest = false, onSuggestPlaces,
}: ItineraryListProps) {
  const { days, byDay, dayLabel, legs, overnightLeg, handleDragEnd } = useItineraryList(places, onReorder, isGuest, trip.startDate, trip.endDate);
  const placeIds = places.map((p) => p.id);
  const { getRank, setRank, isLoggedIn } = useRankings(placeIds);
  const commentCountFor = (placeId: string) => comments?.filter((c) => c.placeId === placeId).length ?? 0;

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
            <h1 style={tripTitleStyle}><Icon icon={Map} size="lg" /> {trip.name}</h1>
            <p style={tripSubtitleStyle}>
              {days.length} {days.length === 1 ? 'day' : 'days'} · {places.length} {places.length === 1 ? 'stop' : 'stops'}
            </p>
          </div>
          <div style={actionsRowStyle}>
            {shareButton}
            {isGuest && onSaveTrip && (
              <button onClick={onSaveTrip} style={headerButtonStyle}>
                <Icon icon={Save} size="sm" /> Save Trip
              </button>
            )}
            {isGuest && !isLoggedIn && onLogIn && (
              <button onClick={onLogIn} style={logInButtonStyle}>
                Log In
              </button>
            )}
            {isGuest && isLoggedIn && onDashboard && (
              <button onClick={onDashboard} style={logInButtonStyle}>
                My Trips <Icon icon={ArrowRight} size="sm" />
              </button>
            )}
            {!isGuest && (
              <div ref={menuRef} style={menuWrapperStyle}>
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  style={hamburgerButtonStyle}
                  aria-label="Menu"
                >
                  <Icon icon={Menu} size="lg" />
                </button>
                {menuOpen && (
                  <div style={menuDropdownStyle}>
                    {onOpenBudget && (
                      <button style={menuItemStyle} onClick={() => { onOpenBudget(); setMenuOpen(false); }}>
                        <Icon icon={Wallet} size="md" /> Budget
                      </button>
                    )}
                    {isOwner && onManageCollaborators && (
                      <button style={menuItemStyle} onClick={() => { onManageCollaborators(); setMenuOpen(false); }}>
                        <Icon icon={Users} size="md" /> Collaborate
                      </button>
                    )}
                    {onRenameTrip && (
                      <button style={menuItemStyle} onClick={() => { onRenameTrip(); setMenuOpen(false); }}>
                        <Icon icon={Pencil} size="md" /> Rename Trip
                      </button>
                    )}
                    {onSetStartDate && (
                      <button style={menuItemStyle} onClick={() => { onSetStartDate(); setMenuOpen(false); }}>
                        <Icon icon={Calendar} size="md" /> {trip.startDate ? 'Trip Dates' : 'Set Trip Dates'}
                      </button>
                    )}
                    {onDeleteTrip && (
                      <button style={menuItemDangerStyle} onClick={() => { onDeleteTrip(); setMenuOpen(false); }}>
                        <Icon icon={Trash2} size="md" /> Delete Trip
                      </button>
                    )}
                    <div style={menuDividerStyle} />
                    {onDashboard && (
                      <button style={menuItemStyle} onClick={() => { onDashboard(); setMenuOpen(false); }}>
                        <Icon icon={ArrowLeft} size="md" /> Trips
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
            <Icon icon={Mountain} size="xl" tone="subtle" />
            <p style={{ fontWeight: '600', color: '#6b7280', marginTop: '8px' }}>No places yet.</p>
            {isOwner && <p style={{ fontSize: '13px' }}>Click "+ Add a Place" to get started.</p>}
          </div>
        )}

        <DragDropContext onDragEnd={handleDragEnd}>
          {days.map((day, i) => {
            const color = DAY_COLORS[(day - 1) % DAY_COLORS.length];
            const nightLeg = overnightLeg(day);
            return (
              <div key={day}>
                <div style={dayRowStyle}>
                  <div style={getDayHeaderStyle(color)}>Day {day}</div>
                  {dayLabel(day) && (
                    <div style={getDayDateStyle(color)}>{dayLabel(day)}</div>
                  )}
                  <div style={getDividerStyle(color)} />
                  {isOwner && onSuggestPlaces && (
                    <button
                      onClick={() => onSuggestPlaces(day)}
                      style={getSuggestButtonStyle(color)}
                      aria-label={`Suggest places for Day ${day}`}
                      title={`Suggest places for Day ${day}`}
                    >
                      <Icon icon={Sparkles} size="md" />
                    </button>
                  )}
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
                                      <span style={dragHandleIconStyle}><Icon icon={GripVertical} /></span>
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
                                      commentCount={commentCountFor(place.id)}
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
                                commentCount={commentCountFor(place.id)}
                              />
                            )}
                            {leg && (
                              <div style={legConnectorStyle}>
                                <div style={{ ...legLineStyle, background: color, opacity: 0.3 }} />
                                <span style={legPillStyle}>
                                  <Icon icon={Car} size="sm" /> {leg.duration} · {leg.distance}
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
                      <Icon icon={Moon} size="sm" /> to Day {days[i + 1]} · {nightLeg.duration} · {nightLeg.distance}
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
