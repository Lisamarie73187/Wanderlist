import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

interface CollaboratorRow {
  user_id: string;
  email: string;
}

interface CollaboratorsPanelProps {
  tripId: string;
  onClose: () => void;
}

export function CollaboratorsPanel({ tripId, onClose }: CollaboratorsPanelProps) {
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
      setSuccess(`${email.trim()} can now edit this trip`);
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

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 500,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        padding: '40px 16px 0',
        overflowY: 'auto',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: '20px',
          width: '100%', maxWidth: '480px',
          marginBottom: '40px',
          padding: '24px 24px 40px',
          boxShadow: '0 8px 40px rgba(0,0,0,0.2)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#1e1b4b' }}>👥 Collaborators</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '22px', cursor: 'pointer', color: '#9ca3af' }}>×</button>
        </div>

        <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#6b7280' }}>
          Invite people to edit this trip. They'll need to create an account with the same email address.
        </p>

        {/* Invite form */}
        <form onSubmit={handleInvite} style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
          <input
            type="email"
            placeholder="friend@example.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); setSuccess(''); }}
            required
            style={{
              flex: 1, padding: '10px 14px', borderRadius: '10px',
              border: '2px solid #e5e7eb', fontSize: '14px', outline: 'none',
            }}
          />
          <button
            type="submit"
            disabled={loading || !email.trim()}
            style={{
              padding: '10px 18px', borderRadius: '10px', border: 'none',
              background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
              color: '#fff', fontSize: '14px', fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
              whiteSpace: 'nowrap',
            }}
          >
            {loading ? '…' : 'Invite'}
          </button>
        </form>

        {error && <p style={{ margin: '-8px 0 16px', fontSize: '13px', color: '#ef4444' }}>{error}</p>}
        {success && <p style={{ margin: '-8px 0 16px', fontSize: '13px', color: '#059669' }}>{success}</p>}

        {/* Collaborator list */}
        {collaborators.length === 0 ? (
          <p style={{ fontSize: '13px', color: '#9ca3af', textAlign: 'center', padding: '20px 0' }}>
            No collaborators yet
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {collaborators.map((c) => (
              <div
                key={c.user_id}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 14px', borderRadius: '10px',
                  background: '#f9fafb', border: '1px solid #e5e7eb',
                }}
              >
                <span style={{ fontSize: '14px', color: '#374151' }}>{c.email}</span>
                <button
                  onClick={() => handleRemove(c.user_id)}
                  disabled={removing === c.user_id}
                  style={{
                    border: 'none', background: 'none', cursor: 'pointer',
                    fontSize: '13px', color: '#ef4444', fontWeight: '600',
                    opacity: removing === c.user_id ? 0.5 : 1,
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
