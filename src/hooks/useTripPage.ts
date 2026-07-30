import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTrip } from './useTrip';
import { useAuth } from './useAuth';
import { useComments } from './useComments';
import { supabase } from '../lib/supabase';
import { deleteTrip, renameTrip, setTripDates } from '../lib/tripMutations';
import type { Trip } from '../types';

interface Member {
  user_id: string;
  email: string;
}

export const useTripPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { trip, setTrip, places, setPlaces, loading, error } = useTrip(slug!);

  const [isCollaborator, setIsCollaborator] = useState(false);
  const [collaboratorChecked, setCollaboratorChecked] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);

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

  const { comments, addComment, updateComment, deleteComment } = useComments(trip?.id ?? '', members);

  const canEdit = isOwner || isCollaborator;
  const maxDay = places.length > 0 ? Math.max(...places.map((p) => p.day)) : 3;
  const readyToShow = !authLoading && !loading && (isOwner || collaboratorChecked);

  const deletePlace = async (placeId: string) => {
    setPlaces((prev) => prev.filter((p) => p.id !== placeId));
    await supabase.from('places').delete().eq('id', placeId);
  };

  const saveTripName = async (currentTrip: Trip, name: string): Promise<{ slug: string } | { error: string }> => {
    const { slug: newSlug, error: renameErr } = await renameTrip(currentTrip.id, name);
    if (renameErr || !newSlug) return { error: renameErr ?? 'Failed to rename trip' };

    setTrip((prev) => (prev ? { ...prev, name, slug: newSlug } : prev));
    return { slug: newSlug };
  };

  const saveDates = async (
    tripId: string,
    nextStartDate: string | null,
    nextEndDate: string | null,
  ): Promise<{ error: string } | null> => {
    const saveErr = await setTripDates(tripId, nextStartDate, nextEndDate);
    if (saveErr) return { error: saveErr };

    setTrip((prev) => (prev ? {
      ...prev,
      startDate: nextStartDate ?? undefined,
      endDate: nextEndDate ?? undefined,
    } : prev));
    return null;
  };

  const removeTrip = async (tripId: string): Promise<{ error: string } | null> => {
    const deleteErr = await deleteTrip(tripId);
    if (deleteErr) return { error: deleteErr };
    return null;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    navigate('/dashboard');
  };

  return {
    user, trip, places, setPlaces,
    loading, error, authLoading,
    isOwner, canEdit, maxDay, readyToShow,
    members,
    comments, addComment, updateComment, deleteComment,
    deletePlace, saveTripName, saveDates, removeTrip, logout,
    navigate,
  };
};
