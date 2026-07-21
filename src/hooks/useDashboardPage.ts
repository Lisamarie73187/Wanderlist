import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { generateSlug } from '../lib/slug';
import { deleteTrip, renameTrip } from '../lib/tripMutations';
import { useAuth } from './useAuth';

interface TripRow {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export function useDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [myTrips, setMyTrips] = useState<TripRow[]>([]);
  const [sharedTrips, setSharedTrips] = useState<TripRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTripName, setNewTripName] = useState('');
  const [creating, setCreating] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState('');
  const [editingTripId, setEditingTripId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const loadTrips = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    const [ownedResult, collabResult] = await Promise.all([
      supabase
        .from('trips')
        .select('id, name, slug, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('trip_collaborators')
        .select('trips(id, name, slug, created_at)')
        .eq('user_id', user.id),
    ]);

    setMyTrips(ownedResult.data ?? []);
    setSharedTrips(
      ((collabResult.data ?? []) as unknown as Array<{ trips: TripRow | null }>)
        .map((r) => r.trips)
        .filter((t): t is TripRow => t !== null)
    );
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!authLoading && !user) navigate('/');
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (user) loadTrips();
  }, [user, loadTrips]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !newTripName.trim()) return;
    setCreating(true);
    setError('');

    const slug = generateSlug(newTripName.trim());

    const { data: trip, error: tripErr } = await supabase
      .from('trips')
      .insert({ name: newTripName.trim(), slug, user_id: user.id })
      .select('slug')
      .single();

    if (tripErr || !trip) {
      setError('Failed to create trip');
      setCreating(false);
      return;
    }

    navigate(`/trip/${trip.slug}`);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate('/');
  }

  function cancelCreate() {
    setShowCreate(false);
    setNewTripName('');
    setError('');
  }

  function navigateToTrip(slug: string) {
    navigate(`/trip/${slug}`);
  }

  function startEditing(trip: TripRow) {
    setEditingTripId(trip.id);
    setEditingName(trip.name);
    setError('');
  }

  function cancelEditing() {
    setEditingTripId(null);
    setEditingName('');
    setError('');
  }

  async function handleRename(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTripId || !editingName.trim()) return;

    const tripId = editingTripId;
    const name = editingName.trim();
    setSavingEdit(true);
    setError('');

    const { slug, error: renameErr } = await renameTrip(tripId, name);

    if (renameErr || !slug) {
      setError(renameErr ?? 'Failed to rename trip');
      setSavingEdit(false);
      return;
    }

    setMyTrips((prev) => prev.map((t) => (t.id === tripId ? { ...t, name, slug } : t)));
    setSavingEdit(false);
    cancelEditing();
  }

  async function handleDeleteTrip(trip: TripRow) {
    const confirmed = window.confirm(
      `Delete "${trip.name}"? This permanently removes the trip and all of its places.`
    );
    if (!confirmed) return;

    setError('');
    const previous = myTrips;
    setMyTrips((prev) => prev.filter((t) => t.id !== trip.id));

    const deleteErr = await deleteTrip(trip.id);
    if (deleteErr) {
      setMyTrips(previous);
      setError(deleteErr);
    }
  }

  return {
    user, authLoading, loading,
    myTrips, sharedTrips,
    newTripName, setNewTripName,
    creating, showCreate, setShowCreate,
    error,
    editingTripId, editingName, setEditingName, savingEdit,
    startEditing, cancelEditing, handleRename, handleDeleteTrip,
    handleCreate, handleLogout, cancelCreate, navigateToTrip,
  };
}
