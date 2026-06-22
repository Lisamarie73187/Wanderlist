import type { Place } from '../../types';
import type { AddPlaceModalProps } from './types';
import { useAddPlaceModal } from './useAddPlaceModal';
import {
  backdropStyle, panelStyle, headerStyle, headingStyle, closeButtonStyle,
  searchWrapperStyle, searchInputStyle, searchingLabelStyle, dropdownStyle,
  dropdownItemStyle, dropdownItemNameStyle, dropdownItemAddressStyle,
  selectedCardStyle, selectedPhotoStyle, selectedNameStyle, selectedRatingStyle,
  selectedAddressStyle, selectedHoursStyle,
  labelStyle, inputStyle, fieldWrapStyle,
  noteRowStyle, removeNoteButtonStyle, addNoteRowStyle, addNoteButtonStyle,
  errorStyle, getAddButtonStyle,
} from './styles';

export function AddPlaceModal({ tripId, userId, maxDay, onClose, onAdded }: AddPlaceModalProps) {
  const {
    query, results, selected, day, setDay,
    longDescription, setLongDescription,
    appointments, setAppointments,
    notes, newNote, setNewNote,
    searching, loading, error,
    handleQueryChange, handleSelect,
    addNote, removeNote, updateNote, handleNewNoteKeyDown,
    handleAdd,
  } = useAddPlaceModal(tripId, userId, onClose, onAdded);

  return (
    <div onClick={onClose} style={backdropStyle}>
      <div onClick={(e) => e.stopPropagation()} style={panelStyle}>
        <div style={headerStyle}>
          <h2 style={headingStyle}>Add a Place</h2>
          <button onClick={onClose} style={closeButtonStyle}>×</button>
        </div>

        <div style={searchWrapperStyle}>
          <input
            type="text"
            placeholder="Search for a place…"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            autoFocus
            style={searchInputStyle}
          />
          {searching && (
            <span style={searchingLabelStyle}>Searching…</span>
          )}
          {results.length > 0 && !selected && (
            <div style={dropdownStyle}>
              {results.map((r) => (
                <button
                  key={r.googlePlaceId}
                  onClick={() => handleSelect(r)}
                  style={dropdownItemStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#f9fafb')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
                >
                  <div style={dropdownItemNameStyle}>{r.name}</div>
                  <div style={dropdownItemAddressStyle}>{r.address}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {selected && (
          <div style={selectedCardStyle}>
            {selected.photoUrl && (
              <img src={selected.photoUrl} alt={selected.name} style={selectedPhotoStyle} />
            )}
            <div style={selectedNameStyle}>{selected.name}</div>
            {selected.rating && (
              <div style={selectedRatingStyle}>
                {'★'.repeat(Math.round(selected.rating))} {selected.rating.toFixed(1)}
                {selected.reviewCount ? ` (${selected.reviewCount.toLocaleString()})` : ''}
              </div>
            )}
            <div style={selectedAddressStyle}>{selected.address}</div>
            {selected.hours && (
              <div style={selectedHoursStyle}>🕐 {selected.hours.split(' | ')[0]}</div>
            )}
          </div>
        )}

        {selected && (
          <>
            <label style={fieldWrapStyle}>
              <span style={labelStyle}>Day</span>
              <select value={day} onChange={(e) => setDay(Number(e.target.value))} style={inputStyle}>
                {Array.from({ length: Math.min(Math.max(maxDay + 1, 3), 10) }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>{d > maxDay ? `Day ${d} (new)` : `Day ${d}`}</option>
                ))}
              </select>
            </label>

            <label style={fieldWrapStyle}>
              <span style={labelStyle}>Description (optional)</span>
              <textarea
                placeholder="Add extra details, tips, or context…"
                value={longDescription}
                onChange={(e) => setLongDescription(e.target.value)}
                rows={3}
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

            <div style={{ marginBottom: '20px' }}>
              <span style={labelStyle}>Notes (optional)</span>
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
                  placeholder="e.g. Ask for the barrel room tour"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  onKeyDown={handleNewNoteKeyDown}
                  style={{ ...inputStyle, marginBottom: 0, flex: 1 }}
                />
                <button type="button" onClick={addNote} style={addNoteButtonStyle}>+</button>
              </div>
            </div>

            {error && <p style={errorStyle}>{error}</p>}

            <button onClick={handleAdd} disabled={loading} style={getAddButtonStyle(loading)}>
              {loading ? 'Adding…' : '+ Add to Itinerary'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
