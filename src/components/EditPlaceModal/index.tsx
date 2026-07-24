import { useState } from 'react';
import { X } from 'lucide-react';
import { Modal, Text, Field, Input, TextArea, Select, Button, Icon } from '../ui';
import type { EditPlaceModalProps } from './types';
import { useEditPlaceModal } from './useEditPlaceModal';
import * as styles from './styles';

export function EditPlaceModal({ place, maxDay, isGuest, onClose, onSaved }: EditPlaceModalProps) {
  const { savePlace } = useEditPlaceModal(place, isGuest);

  const [day, setDay] = useState(place.day);
  const [longDescription, setLongDescription] = useState(place.longDescription ?? '');
  const [notes, setNotes] = useState<string[]>(place.notes ?? []);
  const [newNote, setNewNote] = useState('');
  const [menuUrl, setMenuUrl] = useState(place.menuUrl ?? '');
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

  const handleSave = async () => {
    setLoading(true);
    setError('');

    const result = await savePlace({ day, longDescription, appointments: place.appointments ?? '', notes, menuUrl });
    if ('error' in result) {
      setError(result.error);
      setLoading(false);
      return;
    }
    onSaved(result);
    onClose();
    setLoading(false);
  };

  return (
    <Modal
      onClose={onClose}
      anchor="bottom"
      maxWidth={560}
      title={<Text variant="heading" style={{ fontSize: 'var(--font-size-xl)' }}>Edit Place</Text>}
    >
      <Text variant="body" weight="semibold" tone="muted" style={{ marginBottom: '20px' }}>{place.name}</Text>

      <Field label="Day">
        <Select value={day} onChange={(e) => setDay(Number(e.target.value))}>
          {Array.from({ length: Math.max(maxDay, 3) }, (_, i) => i + 1).map((d) => (
            <option key={d} value={d}>Day {d}</option>
          ))}
        </Select>
      </Field>

      <Field label="Description">
        <TextArea
          value={longDescription}
          onChange={(e) => setLongDescription(e.target.value)}
          rows={4}
        />
      </Field>

      <div style={{ marginBottom: '14px' }}>
        <Text as="span" variant="label" tone="muted" style={{ marginBottom: '6px' }}>Notes</Text>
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
            placeholder="Add a note…"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            onKeyDown={handleNewNoteKeyDown}
            style={{ flex: 1 }}
          />
          <Button type="button" onClick={addNote} style={styles.addNoteButtonStyle}>+</Button>
        </div>
      </div>

      <Field label="Website URL" style={{ marginBottom: '24px' }}>
        <Input
          type="url"
          placeholder="https://…"
          value={menuUrl}
          onChange={(e) => setMenuUrl(e.target.value)}
        />
      </Field>

      {error && <Text variant="body" tone="danger" style={{ marginBottom: '12px' }}>{error}</Text>}

      <Button onClick={handleSave} loading={loading} style={{ width: '100%', padding: '14px', borderRadius: '12px' }}>
        {loading ? 'Saving…' : 'Save Changes'}
      </Button>
    </Modal>
  );
}
