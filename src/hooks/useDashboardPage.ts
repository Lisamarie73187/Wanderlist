import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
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

    const slug = `${newTripName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50)}-${Math.random().toString(36).slice(2, 8)}`;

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

  return {
    user, authLoading, loading,
    myTrips, sharedTrips,
    newTripName, setNewTripName,
    creating, showCreate, setShowCreate,
    error,
    handleCreate, handleLogout, cancelCreate, navigateToTrip,
  };
}
