import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { generateSlug } from '../../lib/slug';
import { deleteTrip as deleteTripService, renameTrip as renameTripService } from '../../lib/tripMutations';
import { useAuth } from '../../hooks/useAuth';

export interface TripRow {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export const useDashboardPage = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [myTrips, setMyTrips] = useState<TripRow[]>([]);
  const [sharedTrips, setSharedTrips] = useState<TripRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) navigate('/');
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const loadTrips = async (userId: string) => {
      const [ownedResult, collabResult] = await Promise.all([
        supabase
          .from('trips')
          .select('id, name, slug, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false }),
        supabase
          .from('trip_collaborators')
          .select('trips(id, name, slug, created_at)')
          .eq('user_id', userId),
      ]);

      if (cancelled) return;

      setMyTrips(ownedResult.data ?? []);
      setSharedTrips(
        ((collabResult.data ?? []) as unknown as Array<{ trips: TripRow | null }>)
          .map((r) => r.trips)
          .filter((t): t is TripRow => t !== null)
      );
      setLoading(false);
    };

    loadTrips(user.id);
    return () => { cancelled = true; };
  }, [user]);

  const createTrip = async (name: string): Promise<{ slug: string } | { error: string }> => {
    if (!user) return { error: 'Not signed in' };
    const slug = generateSlug(name);
    const { data: trip, error } = await supabase
      .from('trips')
      .insert({ name, slug, user_id: user.id })
      .select('slug')
      .single();

    if (error || !trip) return { error: 'Failed to create trip' };
    return { slug: trip.slug };
  };

  const renameTrip = async (tripId: string, name: string): Promise<{ slug: string } | { error: string }> => {
    const { slug, error } = await renameTripService(tripId, name);
    if (error || !slug) return { error: error ?? 'Failed to rename trip' };
    setMyTrips((prev) => prev.map((t) => (t.id === tripId ? { ...t, name, slug } : t)));
    return { slug };
  };

  const removeTrip = async (trip: TripRow): Promise<{ error: string } | null> => {
    const previous = myTrips;
    setMyTrips((prev) => prev.filter((t) => t.id !== trip.id));

    const deleteErr = await deleteTripService(trip.id);
    if (deleteErr) {
      setMyTrips(previous);
      return { error: deleteErr };
    }
    return null;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return {
    user, authLoading, loading,
    myTrips, sharedTrips,
    navigate,
    createTrip, renameTrip, removeTrip, logout,
  };
};
