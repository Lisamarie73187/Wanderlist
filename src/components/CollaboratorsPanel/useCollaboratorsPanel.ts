import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import type { CollaboratorRow } from './types';

export function useCollaboratorsPanel(tripId: string) {
  const [collaborators, setCollaborators] = useState<CollaboratorRow[]>([]);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadCollaborators = useCallback(async () => {
    const { data } = await supabase
      .from('trip_collaborators')
      .select('user_id, email')
      .eq('trip_id', tripId);
    setCollaborators((data ?? []) as CollaboratorRow[]);
  }, [tripId]);

  useEffect(() => { loadCollaborators(); }, [loadCollaborators]);

  async function getToken() {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token;
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const token = await getToken();
    const res = await fetch('/api/collaborators/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ tripId, email: email.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? 'Failed to invite collaborator');
    } else {
      const invitee = email.trim();
      setSuccess(
        data.invited
          ? `Invitation sent to ${invitee}. They'll get an email to set up their account.`
          : `${invitee} can now edit this trip`
      );
      setEmail('');
      loadCollaborators();
    }
    setLoading(false);
  }

  async function handleRemove(collaboratorUserId: string) {
    setRemoving(collaboratorUserId);
    setError('');

    const token = await getToken();
    const res = await fetch('/api/collaborators/remove', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ tripId, collaboratorUserId }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? 'Failed to remove collaborator');
    } else {
      loadCollaborators();
    }
    setRemoving(null);
  }

  function handleEmailChange(val: string) {
    setEmail(val);
    setError('');
    setSuccess('');
  }

  return {
    collaborators,
    email,
    loading,
    removing,
    error,
    success,
    handleInvite,
    handleRemove,
    handleEmailChange,
  };
}
