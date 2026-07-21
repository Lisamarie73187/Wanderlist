import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTrip } from './useTrip';
import { useAuth } from './useAuth';
import { supabase } from '../lib/supabase';
import { deleteTrip, renameTrip, setTripStartDate } from '../lib/tripMutations';
import { parseTripDate } from '../lib/tripDates';
import type { Place } from '../types';

interface Member {
  user_id: string;
  email: string;
}

export function useTripPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { trip, setTrip, places, setPlaces, loading, error } = useTrip(slug!);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerPlace, setDrawerPlace] = useState<Place | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map' | 'budget'>('list');
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [showAddPlace, setShowAddPlace] = useState(false);
  const [editPlace, setEditPlace] = useState<Place | null>(null);
  const [showCollaborators, setShowCollaborators] = useState(false);
  const [isCollaborator, setIsCollaborator] = useState(false);
  const [collaboratorChecked, setCollaboratorChecked] = useState(false);
  const [activeLeftPanel, setActiveLeftPanel] = useState<'list' | 'budget'>('list');
  const [members, setMembers] = useState<Member[]>([]);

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

  useEffect(() => {
    if (!trip) return;
    supabase
      .from('trip_collaborators')
      .select('user_id, email')
      .eq('trip_id', trip.id)
      .then(({ data }) => {
        const collaboratorMembers = (data ?? []) as Member[];

        // The owner isn't a row in trip_collaborators, so prepend them. Use the
        // trip's own owner fields — not the current user, who may be a collaborator.
        if (!trip.userId) {
          setMembers(collaboratorMembers);
          return;
        }

        const ownerId = trip.userId;
        const alreadyIncluded = collaboratorMembers.some((m) => m.user_id === ownerId);
        if (alreadyIncluded) {
          setMembers(collaboratorMembers);
          return;
        }

        // owner_email is backfilled by migration; fall back to the current
        // user's email when they are the owner, so older rows still render.
        const ownerEmail = trip.ownerEmail
          ?? (user?.id === ownerId ? user.email : undefined);

        setMembers([
          { user_id: ownerId, email: ownerEmail ?? 'Trip owner' },
          ...collaboratorMembers,
        ]);
      });
  }, [trip, user]);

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

  async function handleRenameTrip() {
    if (!trip) return;

    const name = window.prompt('Rename trip', trip.name);
    if (name === null) return;

    const trimmed = name.trim();
    if (!trimmed || trimmed === trip.name) return;

    const { slug: newSlug, error: renameErr } = await renameTrip(trip.id, trimmed);
    if (renameErr || !newSlug) {
      window.alert(renameErr ?? 'Failed to rename trip');
      return;
    }

    setTrip((prev) => (prev ? { ...prev, name: trimmed, slug: newSlug } : prev));
    navigate(`/trip/${newSlug}`, { replace: true });
  }

  async function handleSetStartDate() {
    if (!trip) return;

    const entered = window.prompt(
      'Trip start date (YYYY-MM-DD). Day 1 falls on this date. Leave blank to remove dates.',
      trip.startDate ?? '',
    );
    if (entered === null) return;

    const trimmed = entered.trim();

    if (trimmed && !parseTripDate(trimmed)) {
      window.alert('Please enter a valid date as YYYY-MM-DD, e.g. 2026-08-15');
      return;
    }

    const nextDate = trimmed || null;
    const saveErr = await setTripStartDate(trip.id, nextDate);
    if (saveErr) {
      window.alert(saveErr);
      return;
    }

    setTrip((prev) => (prev ? { ...prev, startDate: nextDate ?? undefined } : prev));
  }

  async function handleDeleteTrip() {
    if (!trip) return;

    const confirmed = window.confirm(
      `Delete "${trip.name}"? This permanently removes the trip and all of its places.`
    );
    if (!confirmed) return;

    const deleteErr = await deleteTrip(trip.id);
    if (deleteErr) {
      window.alert(deleteErr);
      return;
    }

    navigate('/dashboard');
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate('/dashboard');
  }

  function handlePlaceAdded(place: Place) {
    setPlaces((prev) => [...prev, place]);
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
    activeLeftPanel, setActiveLeftPanel,
    members,
    handleSelectPlace, handleDelete, handleLogout,
    handleRenameTrip, handleDeleteTrip, handleSetStartDate,
    handlePlaceAdded, handlePlaceSaved,
    navigate,
  };
}
