import { useState } from 'react';
import { Clock, X } from 'lucide-react';
import { Modal, Text, Field, Input, TextArea, Select, Button, Icon, StarRating } from '../ui';
import type { AddPlaceModalProps } from './types';
import { useAddPlaceModal } from './useAddPlaceModal';
import * as styles from './styles';

export function AddPlaceModal({ tripId, userId, places, maxDay, onClose, onAdded }: AddPlaceModalProps) {
  const {
    query, results, selected,
    searching,
    handleQueryChange, handleSelect,
    addPlace,
  } = useAddPlaceModal(tripId, userId);

  const [day, setDay] = useState(1);
  const [longDescription, setLongDescription] = useState('');
  const [notes, setNotes] = useState<string[]>([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addNote = () => {
    if (newNote.trim()) {
      setNotes([...notes, newNote.trim()]);
      setNewNote('');
    }
  };

  const removeNote = (index: number) => {
    setNotes(notes.filter((_, j) => j !== index));
  };

  const updateNote = (index: number, val: string) => {
    setNotes(notes.map((n, j) => j === index ? val : n));
  };

  const handleNewNoteKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newNote.trim()) {
      addNote();
      e.preventDefault();
    }
  };

  const handleAdd = async () => {
    if (!selected) return;
    setLoading(true);
    setError('');

    const result = await addPlace(selected, places, { day, longDescription, appointments: '', notes });
    if ('error' in result) {
      setError(result.error);
      setLoading(false);
      return;
    }
    onAdded(result);
    onClose();
    setLoading(false);
  };

  return (
    <Modal
      onClose={onClose}
      anchor="top"
      maxWidth={560}
      title={<Text variant="heading" style={{ fontSize: 'var(--font-size-xl)' }}>Add a Place</Text>}
    >
      <div style={styles.searchWrapperStyle}>
        <Input
          type="text"
          placeholder="Search for a place…"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          autoFocus
        />
        {searching && (
          <Text as="span" variant="body" tone="subtle" style={styles.searchingLabelStyle}>Searching…</Text>
        )}
        {results.length > 0 && !selected && (
          <div style={styles.dropdownStyle}>
            {results.map((r) => (
              <button
                key={r.googlePlaceId}
                onClick={() => handleSelect(r)}
                style={styles.dropdownItemStyle}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#f9fafb')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
              >
                <Text variant="body" weight="semibold">{r.name}</Text>
                <Text variant="caption" tone="muted" style={{ marginTop: '2px' }}>{r.address}</Text>
              </button>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <div style={styles.selectedCardStyle}>
          {selected.photoUrl && (
            <img src={selected.photoUrl} alt={selected.name} style={styles.selectedPhotoStyle} />
          )}
          <Text variant="subheading">{selected.name}</Text>
          {selected.rating && (
            <div style={{ marginTop: '2px' }}>
              <StarRating rating={selected.rating} reviewCount={selected.reviewCount} />
            </div>
          )}
          <Text variant="body" tone="muted" style={{ marginTop: '4px' }}>{selected.address}</Text>
          {selected.hours && (
            <Text variant="caption" style={{ color: 'var(--color-success)', marginTop: '4px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <Icon icon={Clock} size="sm" /> {selected.hours.split(' | ')[0]}
            </Text>
          )}
        </div>
      )}

      {selected && (
        <>
          <Field label="Day">
            <Select value={day} onChange={(e) => setDay(Number(e.target.value))}>
              {Array.from({ length: Math.min(Math.max(maxDay + 1, 3), 10) }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>{d > maxDay ? `Day ${d} (new)` : `Day ${d}`}</option>
              ))}
            </Select>
          </Field>

          <Field label="Description (optional)">
            <TextArea
              placeholder="Add extra details, tips, or context…"
              value={longDescription}
              onChange={(e) => setLongDescription(e.target.value)}
              rows={3}
            />
          </Field>

          <div style={{ marginBottom: '20px' }}>
            <Text as="span" variant="label" tone="muted" style={{ marginBottom: '6px' }}>Notes (optional)</Text>
            {notes.map((note, i) => (
              <div key={i} style={styles.noteRowStyle}>
                <Input
                  type="text"
                  value={note}
                  onChange={(e) => updateNote(i, e.target.value)}
                  style={{ flex: 1 }}
                />
                <button type="button" onClick={() => removeNote(i)} style={styles.removeNoteButtonStyle} aria-label="Remove note"><Icon icon={X} size="sm" /></button>
              </div>
            ))}
            <div style={styles.addNoteRowStyle}>
              <Input
                type="text"
                placeholder="e.g. Ask for the barrel room tour"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                onKeyDown={handleNewNoteKeyDown}
                style={{ flex: 1 }}
              />
              <Button type="button" onClick={addNote} style={styles.addNoteButtonStyle}>+</Button>
            </div>
          </div>

          {error && <Text variant="body" tone="danger" style={{ marginBottom: '12px' }}>{error}</Text>}

          <Button onClick={handleAdd} loading={loading} style={{ width: '100%', padding: '14px', borderRadius: '12px' }}>
            {loading ? 'Adding…' : '+ Add to Itinerary'}
          </Button>
        </>
      )}
    </Modal>
  );
}
