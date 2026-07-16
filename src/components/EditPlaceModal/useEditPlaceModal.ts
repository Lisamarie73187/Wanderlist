import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Place } from '../../types';

export function useEditPlaceModal(place: Place, onSaved: (updated: Place) => void, onClose: () => void, isGuest = false) {
  const [day, setDay] = useState(place.day);
  const [longDescription, setLongDescription] = useState(place.longDescription ?? '');
  const [appointments, setAppointments] = useState<Place['appointments'] | ''>(place.appointments ?? '');
  const [notes, setNotes] = useState<string[]>(place.notes ?? []);
  const [newNote, setNewNote] = useState('');
  const [menuUrl, setMenuUrl] = useState(place.menuUrl ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

  async function handleSave() {
    setLoading(true);
    setError('');

    if (isGuest) {
      onSaved({
        ...place,
        day,
        longDescription: longDescription || undefined,
        appointments: (appointments || undefined) as Place['appointments'],
        notes: notes.length > 0 ? notes : undefined,
        menuUrl: menuUrl || undefined,
      });
      onClose();
      setLoading(false);
      return;
    }

    const { error: updateErr } = await supabase
      .from('places')
      .update({
        day,
        long_description: longDescription || null,
        appointments: appointments || null,
        notes: notes.length > 0 ? JSON.stringify(notes) : null,
        menu_url: menuUrl || null,
      })
      .eq('id', place.id);

    if (updateErr) {
      setError('Failed to save');
    } else {
      onSaved({
        ...place,
        day,
        longDescription: longDescription || undefined,
        appointments: (appointments || undefined) as Place['appointments'],
        notes: notes.length > 0 ? notes : undefined,
        menuUrl: menuUrl || undefined,
      });
      onClose();
    }
    setLoading(false);
  }

  return {
    day, setDay,
    longDescription, setLongDescription,
    appointments, setAppointments,
    notes, newNote, setNewNote,
    menuUrl, setMenuUrl,
    loading, error,
    addNote, removeNote, updateNote, handleNewNoteKeyDown,
    handleSave,
  };
}
