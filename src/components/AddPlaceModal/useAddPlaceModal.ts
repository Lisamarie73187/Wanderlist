import { useState, useRef, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { searchPlaces, getPlaceDetail, type PlaceSearchResult } from '../../lib/placesApi';
import type { Place } from '../../types';

export function useAddPlaceModal(
  tripId: string,
  userId: string,
  onClose: () => void,
  onAdded: (row: Record<string, unknown>) => void,
) {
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

  function addNote() {
    if (newNote.trim()) {
      setNotes([...notes, newNote.trim()]);
      setNewNote('');
    }
  }

  function removeNote(index: number) {
    setNotes(notes.filter((_, j) => j !== index));
  }

  function updateNote(index: number, val: string) {
    setNotes(notes.map((n, j) => j === index ? val : n));
  }

  function handleNewNoteKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && newNote.trim()) {
      addNote();
      e.preventDefault();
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

  return {
    query, results, selected, day, setDay,
    longDescription, setLongDescription,
    appointments, setAppointments,
    notes, newNote, setNewNote,
    searching, loading, error,
    handleQueryChange, handleSelect,
    addNote, removeNote, updateNote, handleNewNoteKeyDown,
    handleAdd,
  };
}
