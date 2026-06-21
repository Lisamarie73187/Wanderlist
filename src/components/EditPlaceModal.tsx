import { useState } from 'react';
import type { Place } from '../types';

interface EditPlaceModalProps {
  place: Place;
  tripId: string;
  token: string;
  maxDay: number;
  onClose: () => void;
  onSaved: () => void;
}

export function EditPlaceModal({ place, tripId, token, maxDay, onClose, onSaved }: EditPlaceModalProps) {
  const [day, setDay] = useState(place.day);
  const [longDescription, setLongDescription] = useState(place.longDescription ?? '');
  const [appointments, setAppointments] = useState<Place['appointments'] | ''>(place.appointments ?? '');
  const [notes, setNotes] = useState(place.notes ?? '');
  const [menuUrl, setMenuUrl] = useState(place.menuUrl ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSave() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/places/mutate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          token,
          tripId,
          placeId: place.id,
          place: {
            day,
            longDescription: longDescription || undefined,
            appointments: appointments || undefined,
            notes: notes || undefined,
            menuUrl: menuUrl || undefined,
          },
        }),
      });
      if (!res.ok) { setError('Failed to save'); return; }
      onSaved();
      onClose();
    } catch {
      setError('Something went wrong');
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
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: '20px 20px 0 0',
          width: '100%', maxWidth: '560px',
          maxHeight: '90vh', overflowY: 'auto',
          padding: '24px 24px 40px',
          boxShadow: '0 -8px 40px rgba(0,0,0,0.2)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#1e1b4b' }}>Edit Place</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '22px', cursor: 'pointer', color: '#9ca3af' }}>×</button>
        </div>

        <p style={{ margin: '0 0 20px', fontWeight: '600', fontSize: '15px', color: '#374151' }}>{place.name}</p>

        <label style={{ display: 'block', marginBottom: '14px' }}>
          <span style={labelStyle}>Day</span>
          <select value={day} onChange={(e) => setDay(Number(e.target.value))} style={inputStyle}>
            {Array.from({ length: Math.max(maxDay, 3) }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>Day {d}</option>
            ))}
          </select>
        </label>

        <label style={{ display: 'block', marginBottom: '14px' }}>
          <span style={labelStyle}>Long description</span>
          <textarea
            value={longDescription}
            onChange={(e) => setLongDescription(e.target.value)}
            rows={4}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </label>

        <label style={{ display: 'block', marginBottom: '14px' }}>
          <span style={labelStyle}>Appointments</span>
          <select value={appointments} onChange={(e) => setAppointments(e.target.value as Place['appointments'] | '')} style={inputStyle}>
            <option value="">— none —</option>
            <option value="Required">Required</option>
            <option value="Recommended">Recommended</option>
            <option value="walk ins">Walk-ins welcome</option>
          </select>
        </label>

        <label style={{ display: 'block', marginBottom: '14px' }}>
          <span style={labelStyle}>Notes</span>
          <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} style={inputStyle} />
        </label>

        <label style={{ display: 'block', marginBottom: '24px' }}>
          <span style={labelStyle}>Menu URL</span>
          <input type="url" placeholder="https://…" value={menuUrl} onChange={(e) => setMenuUrl(e.target.value)} style={inputStyle} />
        </label>

        {error && <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#ef4444' }}>{error}</p>}

        <button
          onClick={handleSave}
          disabled={loading}
          style={{
            width: '100%', padding: '14px', borderRadius: '12px', border: 'none',
            background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
            color: '#fff', fontSize: '15px', fontWeight: '700',
            cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  fontSize: '13px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px',
};

const inputStyle: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box',
  padding: '10px 12px', borderRadius: '8px',
  border: '2px solid #e5e7eb', fontSize: '14px', outline: 'none',
  fontFamily: 'inherit',
};
