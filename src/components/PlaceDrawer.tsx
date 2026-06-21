import { useEffect, useState } from 'react';
import type { Place } from '../types';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function HoursDisplay({ hours }: { hours: string }) {
  const [expanded, setExpanded] = useState(false);
  const days = hours.split(' | ');
  const todayName = DAY_NAMES[new Date().getDay()];
  const todayLine = days.find((d) => d.startsWith(todayName));
  const todayHours = todayLine ? todayLine.replace(`${todayName}: `, '') : null;

  return (
    <div style={{ margin: '14px 0 0' }}>
      <button
        onClick={() => setExpanded((x) => !x)}
        style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          width: '100%', textAlign: 'left',
          padding: '10px 14px', borderRadius: '8px',
          backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0',
          cursor: 'pointer',
        }}
      >
        <span style={{ fontSize: '15px' }}>🕐</span>
        <span style={{ fontSize: '13px', color: '#166534', fontWeight: '600', flex: 1 }}>
          {todayHours ?? days[0]}
        </span>
        <span style={{ fontSize: '11px', color: '#6b7280' }}>{expanded ? '▲' : '▼'}</span>
      </button>
      {expanded && (
        <div style={{
          backgroundColor: '#f9fafb', borderRadius: '0 0 8px 8px',
          border: '1px solid #e5e7eb', borderTop: 'none',
          padding: '8px 14px',
        }}>
          {days.map((line) => {
            const [day, time] = line.split(': ');
            const isToday = day === todayName;
            return (
              <div key={day} style={{
                display: 'flex', justifyContent: 'space-between',
                padding: '4px 0', fontSize: '12px',
                fontWeight: isToday ? '700' : '400',
                color: isToday ? '#1e1b4b' : '#6b7280',
              }}>
                <span>{day}</span>
                <span>{time}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const DAY_COLORS = ['#7c3aed', '#0d9488', '#db2777'];

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  Winery:     { bg: '#fdf2f8', text: '#9d174d' },
  Attraction: { bg: '#fffbeb', text: '#b45309' },
  Park:       { bg: '#f0fdf4', text: '#166534' },
  Restaurant: { bg: '#fff7ed', text: '#c2410c' },
  Lodging:    { bg: '#f0f9ff', text: '#0369a1' },
  Place:      { bg: '#f8fafc', text: '#475569' },
};

interface PlaceDrawerProps {
  place: Place | null;
  onClose: () => void;
  isEditMode?: boolean;
  onEdit?: (place: Place) => void;
  isMobile?: boolean;
}

export function PlaceDrawer({ place, onClose, isEditMode, onEdit }: PlaceDrawerProps) {
  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Lock body scroll when open
  useEffect(() => {
    if (place) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [place]);

  if (!place) return null;

  const accentColor = DAY_COLORS[(place.day - 1) % DAY_COLORS.length];
  const cat = place.category ? (CATEGORY_COLORS[place.category] ?? { bg: '#f8fafc', text: '#475569' }) : null;

  return (
    <>
      {/* Backdrop — only over the list panel */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', top: 0, bottom: 0, left: 0,
          width: 'min(460px, 100vw)',
          backgroundColor: 'rgba(0,0,0,0.3)',
          zIndex: 300,
          animation: 'fadeIn 0.2s ease',
        }}
      />

      {/* Drawer */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 'auto',
        width: 'min(460px, 100vw)',
        maxHeight: '90vh',
        backgroundColor: '#fff',
        borderRadius: '20px 20px 0 0',
        zIndex: 400,
        overflowY: 'auto',
        animation: 'slideUp 0.25s ease',
        boxShadow: '0 -8px 40px rgba(0,0,0,0.2)',
      }}>
        {/* Drag handle */}
        <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 4px' }}>
          <div style={{ width: '40px', height: '4px', borderRadius: '2px', backgroundColor: '#e5e7eb' }} />
        </div>

        {/* Close + Edit buttons */}
        <div style={{ position: 'absolute', top: '16px', right: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
          {isEditMode && place && (
            <button
              onClick={() => { onEdit?.(place); onClose(); }}
              style={{
                padding: '6px 14px', borderRadius: '20px', border: 'none',
                background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
                color: '#fff', fontSize: '13px', fontWeight: '600', cursor: 'pointer',
              }}
            >
              ✏️ Edit
            </button>
          )}
          <button
            onClick={onClose}
            style={{
              width: '32px', height: '32px', borderRadius: '50%',
              border: 'none', backgroundColor: '#f3f4f6',
              color: '#6b7280', fontSize: '18px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        {/* Photo */}
        {place.photoUrl && (
          <img
            src={place.photoUrl}
            alt={place.name}
            style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block' }}
          />
        )}

        <div style={{ padding: '20px 20px 40px' }}>
          {/* Category + Day badge */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
            {cat && (
              <span style={{
                padding: '3px 10px', borderRadius: '12px',
                backgroundColor: cat.bg, color: cat.text,
                fontSize: '12px', fontWeight: '700',
                border: `1px solid ${cat.text}30`,
              }}>
                {place.category}
              </span>
            )}
            <span style={{
              padding: '3px 10px', borderRadius: '12px',
              backgroundColor: accentColor, color: '#fff',
              fontSize: '12px', fontWeight: '700',
            }}>
              Day {place.day}
            </span>
          </div>

          {/* Name */}
          <h2 style={{ margin: '0 0 4px', fontSize: '22px', fontWeight: '800', color: '#1e1b4b', lineHeight: 1.2 }}>
            {place.name}
          </h2>

          {/* Rating */}
          {place.rating && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: '6px 0' }}>
              <span style={{ color: '#f59e0b', fontSize: '16px' }}>
                {'★'.repeat(Math.floor(place.rating))}
                {place.rating % 1 >= 0.5 ? '½' : ''}
                {'☆'.repeat(5 - Math.ceil(place.rating))}
              </span>
              <span style={{ fontSize: '13px', color: '#6b7280' }}>
                {place.rating.toFixed(1)}{place.reviewCount ? ` (${place.reviewCount.toLocaleString()} reviews)` : ''}
              </span>
            </div>
          )}

          {/* Address */}
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#6b7280' }}>{place.address}</p>

          {/* Hours */}
          {place.hours && <HoursDisplay hours={place.hours} />}

          {/* Appointment */}
          {place.appointments && (() => {
            const appt = {
              'Required':    { icon: '📅', label: 'Appointment required', bg: '#fef3c7', color: '#92400e', border: '#fde68a' },
              'Recommended': { icon: '📋', label: 'Appointment recommended', bg: '#eff6ff', color: '#1e40af', border: '#bfdbfe' },
              'walk ins':    { icon: '🚶', label: 'Walk-ins welcome', bg: '#f0fdf4', color: '#166534', border: '#bbf7d0' },
            }[place.appointments];
            if (!appt) return null;
            return (
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                margin: '10px 0 0', padding: '6px 12px', borderRadius: '8px',
                fontSize: '13px', fontWeight: '600',
                backgroundColor: appt.bg, color: appt.color,
                border: `1px solid ${appt.border}`,
              }}>
                {appt.icon} {appt.label}
              </div>
            );
          })()}

          {/* Description */}
          {(place.longDescription || place.description) && (
            <p style={{ margin: '16px 0 0', fontSize: '15px', color: '#374151', lineHeight: '1.65' }}>
              {place.longDescription ?? place.description}
            </p>
          )}

          {/* Notes */}
          {place.notes && (
            <p style={{
              margin: '12px 0 0', fontSize: '13px', color: '#374151', fontStyle: 'italic',
              backgroundColor: '#fdf4ff', padding: '8px 12px', borderRadius: '8px',
              border: `1px solid ${accentColor}33`,
            }}>
              {place.notes}
            </p>
          )}

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                flex: 1, minWidth: '120px',
                padding: '12px', borderRadius: '10px', textAlign: 'center',
                backgroundColor: '#4285f4', color: '#fff',
                fontSize: '14px', fontWeight: '600', textDecoration: 'none',
              }}
            >
              🗺 Directions
            </a>
            {place.website && (
              <a
                href={place.website} target="_blank" rel="noopener noreferrer"
                style={{
                  flex: 1, minWidth: '120px',
                  padding: '12px', borderRadius: '10px', textAlign: 'center',
                  backgroundColor: accentColor, color: '#fff',
                  fontSize: '14px', fontWeight: '600', textDecoration: 'none',
                }}
              >
                🌐 Website
              </a>
            )}
            {place.phone && (
              <a
                href={`tel:${place.phone}`}
                style={{
                  flex: 1, minWidth: '120px',
                  padding: '12px', borderRadius: '10px', textAlign: 'center',
                  backgroundColor: '#f0fdf4', color: '#166534',
                  border: '1px solid #bbf7d0',
                  fontSize: '14px', fontWeight: '600', textDecoration: 'none',
                }}
              >
                📞 Call
              </a>
            )}
            {place.menuUrl && (
              <a
                href={place.menuUrl} target="_blank" rel="noopener noreferrer"
                style={{
                  flex: 1, minWidth: '120px',
                  padding: '12px', borderRadius: '10px', textAlign: 'center',
                  backgroundColor: '#0d9488', color: '#fff',
                  fontSize: '14px', fontWeight: '600', textDecoration: 'none',
                }}
              >
                🍽 Menu
              </a>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUp { from { transform: translateY(100%) } to { transform: translateY(0) } }
      `}</style>
    </>
  );
}
