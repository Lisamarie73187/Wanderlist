import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveSession } from '../lib/session';

export function LandingPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) { setError('Passwords do not match'); return; }
    if (password.length < 4) { setError('Password must be at least 4 characters'); return; }
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/trips/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, password }),
      });
      if (!res.ok) { setError('Failed to create trip. Try again.'); return; }
      const data = await res.json();
      saveSession(data.slug, { tripId: data.tripId, token: data.token, expiresAt: data.expiresAt });
      navigate(`/trip/${data.slug}`);
    } catch {
      setError('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      padding: '20px',
    }}>
      <div style={{
        background: '#fff',
        borderRadius: '20px',
        padding: '48px 40px',
        width: '100%',
        maxWidth: '440px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🗺</div>
          <h1 style={{ margin: '0 0 8px', fontSize: '30px', fontWeight: '800', color: '#1e1b4b' }}>
            Trip Planner
          </h1>
          <p style={{ margin: 0, color: '#6b7280', fontSize: '15px' }}>
            Create a shared travel itinerary
          </p>
        </div>

        <form onSubmit={handleCreate}>
          <label style={{ display: 'block', marginBottom: '16px' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>
              Trip name
            </span>
            <input
              type="text"
              placeholder="e.g. Oregon Wine Country 2026"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              style={inputStyle}
            />
          </label>

          <label style={{ display: 'block', marginBottom: '16px' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>
              Password
            </span>
            <input
              type="password"
              placeholder="Share this to allow co-editing"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={inputStyle}
            />
          </label>

          <label style={{ display: 'block', marginBottom: '24px' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>
              Confirm password
            </span>
            <input
              type="password"
              placeholder="Confirm password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              style={inputStyle}
            />
          </label>

          {error && (
            <p style={{ margin: '-8px 0 16px', fontSize: '13px', color: '#ef4444' }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !name || !password || !confirm}
            style={{
              width: '100%', padding: '14px',
              borderRadius: '12px', border: 'none',
              background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
              color: '#fff', fontSize: '16px', fontWeight: '700',
              cursor: loading || !name || !password || !confirm ? 'not-allowed' : 'pointer',
              opacity: loading || !name || !password || !confirm ? 0.7 : 1,
              transition: 'opacity 0.15s',
            }}
          >
            {loading ? 'Creating…' : 'Create Trip →'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#9ca3af' }}>
          Anyone with the trip URL can view it. Share the password to allow editing.
        </p>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '12px 14px',
  borderRadius: '10px',
  border: '2px solid #e5e7eb',
  fontSize: '15px',
  outline: 'none',
  transition: 'border-color 0.15s',
};
