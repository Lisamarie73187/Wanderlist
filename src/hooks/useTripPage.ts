import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTrip, rowToPlace } from './useTrip';
import { useAuth } from './useAuth';
import { supabase } from '../lib/supabase';
import type { Place } from '../types';

export function useTripPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { trip, places, setPlaces, loading, error } = useTrip(slug!);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerPlace, setDrawerPlace] = useState<Place | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [showAddPlace, setShowAddPlace] = useState(false);
  const [editPlace, setEditPlace] = useState<Place | null>(null);
  const [showCollaborators, setShowCollaborators] = useState(false);
  const [isCollaborator, setIsCollaborator] = useState(false);
  const [collaboratorChecked, setCollaboratorChecked] = useState(false);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const isOwner = !!(user && trip && trip.userId === user.id);

  useEffect(() => {
    if (!user || !trip || isOwner) { setCollaboratorChecked(true); return; }
    supabase
      .from('trip_collaborators')
      .select('trip_id')
      .eq('trip_id', trip.id)
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data }) => { setIsCollaborator(!!data); setCollaboratorChecked(true); });
  }, [user, trip, isOwner]);

  const canEdit = isOwner || isCollaborator;
  const maxDay = places.length > 0 ? Math.max(...places.map((p) => p.day)) : 3;
  const readyToShow = !authLoading && !loading && (isOwner || collaboratorChecked);

  function handleSelectPlace(place: Place) {
    setSelectedId(place.id === selectedId ? null : place.id);
    setDrawerPlace(place);
  }

  async function handleDelete(place: Place) {
    if (!window.confirm(`Remove "${place.name}" from this itinerary?`)) return;
    setPlaces((prev) => prev.filter((p) => p.id !== place.id));
    await supabase.from('places').delete().eq('id', place.id);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate('/dashboard');
  }

  function handlePlaceAdded(row: Record<string, unknown>) {
    setPlaces((prev) => [...prev, rowToPlace(row)]);
  }

  function handlePlaceSaved(updated: Place) {
    setPlaces((prev) => prev.map((p) => p.id === updated.id ? updated : p));
  }

  return {
    user, trip, places, setPlaces,
    loading, error, authLoading,
    selectedId, drawerPlace, setDrawerPlace,
    mobileView, setMobileView,
    isMobile,
    showAddPlace, setShowAddPlace,
    editPlace, setEditPlace,
    showCollaborators, setShowCollaborators,
    isOwner, canEdit, maxDay, readyToShow,
    handleSelectPlace, handleDelete, handleLogout,
    handlePlaceAdded, handlePlaceSaved,
    navigate,
  };
}
