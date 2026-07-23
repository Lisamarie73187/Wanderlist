import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGuestTrip } from './useGuestTrip';
import type { Place } from '../types';

export function useGuestTripPage() {
  const navigate = useNavigate();
  const { trip, places, setPlaces, setTripName } = useGuestTrip();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerPlace, setDrawerPlace] = useState<Place | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [showAddPlace, setShowAddPlace] = useState(false);
  const [editPlace, setEditPlace] = useState<Place | null>(null);
  const [showSaveTrip, setShowSaveTrip] = useState(false);
  const [showLogIn, setShowLogIn] = useState(false);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const maxDay = places.length > 0 ? Math.max(...places.map((p) => p.day)) : 3;

  function handleSelectPlace(place: Place) {
    setSelectedId(place.id === selectedId ? null : place.id);
    setDrawerPlace(place);
  }

  function handleDelete(place: Place) {
    if (!window.confirm(`Remove "${place.name}" from this itinerary?`)) return;
    setPlaces((prev) => prev.filter((p) => p.id !== place.id));
  }

  function handlePlaceAdded(place: Place) {
    setPlaces((prev) => [...prev, place]);
  }

  function handlePlaceSaved(updated: Place) {
    setPlaces((prev) => prev.map((p) => p.id === updated.id ? updated : p));
  }

  return {
    trip, places, setPlaces, setTripName,
    selectedId, drawerPlace, setDrawerPlace,
    mobileView, setMobileView,
    isMobile,
    showAddPlace, setShowAddPlace,
    editPlace, setEditPlace,
    showSaveTrip, setShowSaveTrip,
    showLogIn, setShowLogIn,
    maxDay,
    handleSelectPlace, handleDelete,
    handlePlaceAdded, handlePlaceSaved,
    navigate,
  };
}
