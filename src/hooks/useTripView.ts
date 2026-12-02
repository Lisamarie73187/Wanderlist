import { useState, type Dispatch, type SetStateAction } from 'react';
import type { Place } from '../types';
import type { TripViewContextValue } from './TripViewContext';
import { useIsMobile } from './useIsMobile';

interface UseTripViewArgs {
  places: Place[];
  setPlaces: Dispatch<SetStateAction<Place[]>>;
  /** Persists a deletion (guest: state only; owner: state + Supabase). */
  removePlace: (placeId: string) => void | Promise<void>;
}

/**
 * UI state shared by TripPage and GuestTripPage: place selection, the drawer,
 * add/edit modals, and the optimistic place handlers.
 */
export const useTripView = ({ places, setPlaces, removePlace }: UseTripViewArgs) => {
  const isMobile = useIsMobile();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerPlace, setDrawerPlace] = useState<Place | null>(null);
  const [showAddPlace, setShowAddPlace] = useState(false);
  const [editPlace, setEditPlace] = useState<Place | null>(null);

  const maxDay = places.length > 0 ? Math.max(...places.map((p) => p.day)) : 3;

  const handleSelectPlace = (place: Place) => {
    setSelectedId(place.id === selectedId ? null : place.id);
    setDrawerPlace(place);
  };

  const closeDrawer = () => {
    setDrawerPlace(null);
    setSelectedId(null);
  };

  const handleDeletePlace = async (place: Place) => {
    if (!window.confirm(`Remove "${place.name}" from this itinerary?`)) return;
    await removePlace(place.id);
  };

  const handlePlaceAdded = (place: Place) => {
    setPlaces((prev) => [...prev, place]);
  };

  const handlePlaceSaved = (updated: Place) => {
    setPlaces((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const viewContext: TripViewContextValue = {
    selectedId,
    onSelectPlace: handleSelectPlace,
    onEditPlace: setEditPlace,
    onDeletePlace: handleDeletePlace,
  };

  return {
    isMobile, selectedId, drawerPlace, maxDay, viewContext,
    showAddPlace, openAddPlace: () => setShowAddPlace(true), closeAddPlace: () => setShowAddPlace(false),
    editPlace, openEditPlace: setEditPlace, closeEditPlace: () => setEditPlace(null),
    closeDrawer, handlePlaceAdded, handlePlaceSaved,
  };
};
