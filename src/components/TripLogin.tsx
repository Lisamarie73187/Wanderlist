import { useState } from 'react';
import type { TripSession } from '../lib/session';

interface TripLoginProps {
  slug: string;
  onSuccess: (session: TripSession) => void;
  onClose: () => void;
}

export function TripLogin({ slug, onSuccess, onClose }: TripLoginProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/trips/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, password }),
      });

      if (!res.ok) {
        setError('Incorrect password');
        return;
      }

      const data = await res.json();
      onSuccess({ tripId: data.tripId, token: data.token, expiresAt: data.expiresAt });
    } catch {
      setError('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 500,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: '16px', padding: '32px',
          width: '100%', maxWidth: '380px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        }}
      >
        <h2 style={{ margin: '0 0 6px', fontSize: '20px', fontWeight: '700', color: '#1e1b4b' }}>
          Edit Trip
        </h2>
        <p style={{ margin: '0 0 24px', fontSize: '14px', color: '#6b7280' }}>
          Enter the trip password to enable editing.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            placeholder="Trip password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            style={{
              width: '100%', boxSizing: 'border-box',
              padding: '12px 14px', borderRadius: '10px',
              border: error ? '2px solid #ef4444' : '2px solid #e5e7eb',
              fontSize: '15px', outline: 'none', marginBottom: '8px',
            }}
          />
          {error && (
            <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#ef4444' }}>{error}</p>
          )}
          <button
            type="submit"
            disabled={loading || !password}
            style={{
              width: '100%', padding: '12px',
              borderRadius: '10px', border: 'none',
              background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
              color: '#fff', fontSize: '15px', fontWeight: '600',
              cursor: loading || !password ? 'not-allowed' : 'pointer',
              opacity: loading || !password ? 0.7 : 1,
            }}
          >
            {loading ? 'Checking…' : 'Unlock Editing'}
          </button>
        </form>
      </div>
    </div>
  );
}
