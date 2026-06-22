import type { Place } from '../../types';
import type { EditPlaceModalProps } from './types';
import { useEditPlaceModal } from './useEditPlaceModal';
import {
  backdropStyle, panelStyle, headerStyle, headingStyle, closeButtonStyle,
  placeNameStyle, labelStyle, inputStyle, fieldWrapStyle,
  noteRowStyle, removeNoteButtonStyle, addNoteRowStyle, addNoteButtonStyle,
  errorStyle, getSaveButtonStyle,
} from './styles';

export function EditPlaceModal({ place, maxDay, onClose, onSaved }: EditPlaceModalProps) {
  const {
    day, setDay,
    longDescription, setLongDescription,
    appointments, setAppointments,
    notes, newNote, setNewNote,
    menuUrl, setMenuUrl,
    loading, error,
    addNote, removeNote, updateNote, handleNewNoteKeyDown,
    handleSave,
  } = useEditPlaceModal(place, onSaved, onClose);

  return (
    <div onClick={onClose} style={backdropStyle}>
      <div onClick={(e) => e.stopPropagation()} style={panelStyle}>
        <div style={headerStyle}>
          <h2 style={headingStyle}>Edit Place</h2>
          <button onClick={onClose} style={closeButtonStyle}>×</button>
        </div>

        <p style={placeNameStyle}>{place.name}</p>

        <label style={fieldWrapStyle}>
          <span style={labelStyle}>Day</span>
          <select value={day} onChange={(e) => setDay(Number(e.target.value))} style={inputStyle}>
            {Array.from({ length: Math.max(maxDay, 3) }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>Day {d}</option>
            ))}
          </select>
        </label>

        <label style={fieldWrapStyle}>
          <span style={labelStyle}>Description</span>
          <textarea
            value={longDescription}
            onChange={(e) => setLongDescription(e.target.value)}
            rows={4}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </label>

        <label style={fieldWrapStyle}>
          <span style={labelStyle}>Appointments</span>
          <select
            value={appointments}
            onChange={(e) => setAppointments(e.target.value as Place['appointments'] | '')}
            style={inputStyle}
          >
            <option value="">— none —</option>
            <option value="Required">Required</option>
            <option value="Recommended">Recommended</option>
            <option value="walk ins">Walk-ins welcome</option>
          </select>
        </label>

        <div style={{ marginBottom: '14px' }}>
          <span style={labelStyle}>Notes</span>
          {notes.map((note, i) => (
            <div key={i} style={noteRowStyle}>
              <input
                type="text"
                value={note}
                onChange={(e) => updateNote(i, e.target.value)}
                style={{ ...inputStyle, marginBottom: 0, flex: 1 }}
              />
              <button type="button" onClick={() => removeNote(i)} style={removeNoteButtonStyle}>×</button>
            </div>
          ))}
          <div style={addNoteRowStyle}>
            <input
              type="text"
              placeholder="Add a note…"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              onKeyDown={handleNewNoteKeyDown}
              style={{ ...inputStyle, marginBottom: 0, flex: 1 }}
            />
            <button type="button" onClick={addNote} style={addNoteButtonStyle}>+</button>
          </div>
        </div>

        <label style={{ ...fieldWrapStyle, marginBottom: '24px' }}>
          <span style={labelStyle}>Website URL</span>
          <input
            type="url"
            placeholder="https://…"
            value={menuUrl}
            onChange={(e) => setMenuUrl(e.target.value)}
            style={inputStyle}
          />
        </label>

        {error && <p style={errorStyle}>{error}</p>}

        <button onClick={handleSave} disabled={loading} style={getSaveButtonStyle(loading)}>
          {loading ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
