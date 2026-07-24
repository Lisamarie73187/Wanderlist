import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import type { CollaboratorRow } from './types';

const getToken = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token;
};

export const useCollaboratorsPanel = (tripId: string) => {
  const [collaborators, setCollaborators] = useState<CollaboratorRow[]>([]);

  const loadCollaborators = useCallback(async () => {
    const { data } = await supabase
      .from('trip_collaborators')
      .select('user_id, email')
      .eq('trip_id', tripId);
    setCollaborators((data ?? []) as CollaboratorRow[]);
  }, [tripId]);

  useEffect(() => { loadCollaborators(); }, [loadCollaborators]);

  const invite = async (email: string): Promise<{ message: string } | { error: string }> => {
    const token = await getToken();
    const res = await fetch('/api/collaborators/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ tripId, email }),
    });
    const data = await res.json();
    if (!res.ok) return { error: data.error ?? 'Failed to invite collaborator' };

    await loadCollaborators();
    return {
      message: data.invited
        ? `Invitation sent to ${email}. They'll get an email to set up their account.`
        : `${email} can now edit this trip`,
    };
  };

  const remove = async (collaboratorUserId: string): Promise<{ error: string } | null> => {
    const token = await getToken();
    const res = await fetch('/api/collaborators/remove', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ tripId, collaboratorUserId }),
    });
    if (!res.ok) {
      const data = await res.json();
      return { error: data.error ?? 'Failed to remove collaborator' };
    }
    await loadCollaborators();
    return null;
  };

  return { collaborators, invite, remove };
};
