import { useState, useRef, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { searchPlaces, getPlaceDetail, type PlaceSearchResult } from '../lib/placesApi';
import type { Place } from '../types';

interface AddPlaceModalProps {
  tripId: string;
  userId: string;
  maxDay: number;
  onClose: () => void;
  onAdded: (row: Record<string, unknown>) => void;
}

export function AddPlaceModal({ tripId, userId, maxDay, onClose, onAdded }: AddPlaceModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PlaceSearchResult[]>([]);
  const [selected, setSelected] = useState<PlaceSearchResult | null>(null);
  const [day, setDay] = useState(1);
  const [longDescription, setLongDescription] = useState('');
  const [appointments, setAppointments] = useState<Place['appointments'] | ''>('');
  const [notes, setNotes] = useState<string[]>([]);
  const [newNote, setNewNote] = useState('');
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleQueryChange = useCallback((val: string) => {
    setQuery(val);
    setSelected(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!val.trim()) { setResults([]); return; }
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await searchPlaces(val);
        setResults(res);
      } catch {
        // ignore search errors
      } finally {
        setSearching(false);
      }
    }, 350);
  }, []);

  async function handleSelect(result: PlaceSearchResult) {
    setResults([]);
    setQuery(result.name);
    setSearching(true);
    try {
      const detail = await getPlaceDetail(result.googlePlaceId);
      setSelected(detail);
    } catch {
      setSelected(result);
    } finally {
      setSearching(false);
    }
  }

  async function handleAdd() {
    if (!selected) return;
    setLoading(true);
    setError('');

    const { data: last } = await supabase
      .from('places')
      .select('order_index')
      .eq('trip_id', tripId)
      .eq('day', day)
      .order('order_index', { ascending: false })
      .limit(1)
      .single();

    const orderIndex = last ? (last.order_index as number) + 1 : 0;

    const { data: newRow, error: insertErr } = await supabase.from('places').insert({
      trip_id: tripId,
      user_id: userId,
      order_index: orderIndex,
      day,
      name: selected.name,
      address: selected.address,
      lng: selected.coordinates[0],
      lat: selected.coordinates[1],
      website: selected.website ?? null,
      phone: selected.phone ?? null,
      rating: selected.rating ?? null,
      review_count: selected.reviewCount ?? null,
      category: selected.category ?? null,
      hours: selected.hours ?? null,
      photo_url: selected.photoUrl ?? null,
      google_place_id: selected.googlePlaceId ?? null,
      long_description: longDescription || null,
      appointments: appointments || null,
      notes: notes.length > 0 ? JSON.stringify(notes) : null,
    }).select('*').single();

    if (insertErr || !newRow) {
      setError('Failed to add place');
    } else {
      onAdded(newRow as Record<string, unknown>);
      onClose();
    }
    setLoading(false);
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
          width: '100%', maxWidth: '560px',
          marginBottom: '40px',
          padding: '24px 24px 40px',
          boxShadow: '0 8px 40px rgba(0,0,0,0.2)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#1e1b4b' }}>Add a Place</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '22px', cursor: 'pointer', color: '#9ca3af' }}>×</button>
        </div>

        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <input
            type="text"
            placeholder="Search for a place…"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            autoFocus
            style={{
              width: '100%', boxSizing: 'border-box',
              padding: '12px 14px', borderRadius: '10px',
              border: '2px solid #e5e7eb', fontSize: '15px', outline: 'none',
            }}
          />
          {searching && (
            <span style={{ position: 'absolute', right: '14px', top: '14px', color: '#9ca3af', fontSize: '13px' }}>
              Searching…
            </span>
          )}
          {results.length > 0 && !selected && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 600,
              background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.12)', marginTop: '4px', overflow: 'hidden',
            }}>
              {results.map((r) => (
                <button
                  key={r.googlePlaceId}
                  onClick={() => handleSelect(r)}
                  style={{
                    display: 'block', width: '100%', textAlign: 'left',
                    padding: '12px 16px', border: 'none', background: 'none',
                    cursor: 'pointer', borderBottom: '1px solid #f3f4f6',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#f9fafb')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
                >
                  <div style={{ fontWeight: '600', fontSize: '14px', color: '#1e1b4b' }}>{r.name}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>{r.address}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {selected && (
          <div style={{ background: '#f9fafb', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
            {selected.photoUrl && (
              <img src={selected.photoUrl} alt={selected.name} style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '8px', marginBottom: '12px' }} />
            )}
            <div style={{ fontWeight: '700', fontSize: '16px', color: '#1e1b4b' }}>{selected.name}</div>
            {selected.rating && (
              <div style={{ fontSize: '13px', color: '#f59e0b', marginTop: '2px' }}>
                {'★'.repeat(Math.round(selected.rating))} {selected.rating.toFixed(1)}
                {selected.reviewCount ? ` (${selected.reviewCount.toLocaleString()})` : ''}
              </div>
            )}
            <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>{selected.address}</div>
            {selected.hours && <div style={{ fontSize: '12px', color: '#059669', marginTop: '4px' }}>🕐 {selected.hours.split(' | ')[0]}</div>}
          </div>
        )}

        {selected && (
          <>
            <label style={{ display: 'block', marginBottom: '14px' }}>
              <span style={labelStyle}>Day</span>
              <select value={day} onChange={(e) => setDay(Number(e.target.value))} style={inputStyle}>
                {Array.from({ length: Math.min(Math.max(maxDay + 1, 3), 10) }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>{d > maxDay ? `Day ${d} (new)` : `Day ${d}`}</option>
                ))}
              </select>
            </label>

            <label style={{ display: 'block', marginBottom: '14px' }}>
              <span style={labelStyle}>Description (optional)</span>
              <textarea
                placeholder="Add extra details, tips, or context…"
                value={longDescription}
                onChange={(e) => setLongDescription(e.target.value)}
                rows={3}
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

            <div style={{ marginBottom: '20px' }}>
              <span style={labelStyle}>Notes (optional)</span>
              {notes.map((note, i) => (
                <div key={i} style={{ display: 'flex', gap: '6px', marginBottom: '6px', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNotes(notes.map((n, j) => j === i ? e.target.value : n))}
                    style={{ ...inputStyle, marginBottom: 0, flex: 1 }}
                  />
                  <button
                    type="button"
                    onClick={() => setNotes(notes.filter((_, j) => j !== i))}
                    style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '16px', color: '#ef4444', padding: '0 4px', flexShrink: 0 }}
                  >×</button>
                </div>
              ))}
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="text"
                  placeholder="e.g. Ask for the barrel room tour"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && newNote.trim()) { setNotes([...notes, newNote.trim()]); setNewNote(''); e.preventDefault(); } }}
                  style={{ ...inputStyle, marginBottom: 0, flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => { if (newNote.trim()) { setNotes([...notes, newNote.trim()]); setNewNote(''); } }}
                  style={{ padding: '10px 14px', borderRadius: '10px', border: 'none', background: '#7c3aed', color: '#fff', fontWeight: '600', cursor: 'pointer', flexShrink: 0 }}
                >+</button>
              </div>
            </div>

            {error && <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#ef4444' }}>{error}</p>}

            <button
              onClick={handleAdd}
              disabled={loading}
              style={{
                width: '100%', padding: '14px', borderRadius: '12px', border: 'none',
                background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
                color: '#fff', fontSize: '15px', fontWeight: '700',
                cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'Adding…' : '+ Add to Itinerary'}
            </button>
          </>
        )}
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
