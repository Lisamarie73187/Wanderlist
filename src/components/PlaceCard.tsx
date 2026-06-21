import type { Place } from '../types';

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  Winery:     { bg: '#fdf2f8', text: '#9d174d' },   // deep rose
  Attraction: { bg: '#fffbeb', text: '#b45309' },   // amber
  Park:       { bg: '#f0fdf4', text: '#166534' },   // forest green
  Restaurant: { bg: '#fff7ed', text: '#c2410c' },   // burnt orange
  Lodging:    { bg: '#f0f9ff', text: '#0369a1' },   // slate blue
  Place:      { bg: '#f8fafc', text: '#475569' },   // slate gray
};

interface PlaceCardProps {
  place: Place;
  isSelected: boolean;
  onSelect: (place: Place) => void;
  index: number;
  accentColor: string;
  isEditMode?: boolean;
  onEdit?: (place: Place) => void;
  onDelete?: (place: Place) => void;
}

function StarRating({ rating, reviewCount }: { rating: number; reviewCount?: number }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
      <span style={{ color: '#f59e0b', fontSize: '14px', letterSpacing: '-1px' }}>
        {'★'.repeat(full)}
        {half ? '½' : ''}
        {'☆'.repeat(empty)}
      </span>
      <span style={{ fontSize: '12px', color: '#6b7280' }}>
        {rating.toFixed(1)}{reviewCount ? ` (${reviewCount.toLocaleString()})` : ''}
      </span>
    </div>
  );
}

export function PlaceCard({ place, isSelected, onSelect, index, accentColor, isEditMode, onEdit, onDelete }: PlaceCardProps) {
  return (
    <div
      onClick={() => onSelect(place)}
      style={{
        marginBottom: '12px',
        borderRadius: '10px',
        border: isSelected ? `2px solid ${accentColor}` : '2px solid #e9d5ff',
        backgroundColor: isSelected ? '#fdf4ff' : '#ffffff',
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        boxShadow: isSelected
          ? `0 2px 8px ${accentColor}33`
          : '0 1px 3px rgba(0,0,0,0.06)',
        overflow: 'hidden',
      }}
    >
      {place.photoUrl && (
        <div style={{ position: 'relative' }}>
          <img
            src={place.photoUrl}
            alt={place.name}
            style={{ width: '100%', height: '160px', objectFit: 'cover', display: 'block' }}
          />
          <div
            style={{
              position: 'absolute',
              top: '8px',
              left: '8px',
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              backgroundColor: accentColor,
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '13px',
              fontWeight: '700',
              boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
            }}
          >
            {index + 1}
          </div>
        </div>
      )}

      <div style={{ padding: '14px' }}>
        {!place.photoUrl && (
          <div style={{ marginBottom: '8px' }}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                backgroundColor: accentColor,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '13px',
                fontWeight: '700',
              }}
            >
              {index + 1}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '600', color: '#1e1b4b', lineHeight: '1.3', flex: 1 }}>
            {place.name}
          </h3>
          <div style={{ display: 'flex', gap: '4px', alignItems: 'center', flexShrink: 0 }}>
            {isEditMode && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); onEdit?.(place); }}
                  title="Edit"
                  style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '15px', padding: '2px 4px', borderRadius: '4px', color: '#7c3aed' }}
                >✏️</button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete?.(place); }}
                  title="Remove"
                  style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '15px', padding: '2px 4px', borderRadius: '4px', color: '#ef4444' }}
                >🗑</button>
              </>
            )}
            {place.category && (() => {
              const cat = CATEGORY_COLORS[place.category] ?? { bg: '#f8fafc', text: '#475569' };
              return (
                <span style={{
                  flexShrink: 0,
                  padding: '2px 8px',
                  borderRadius: '12px',
                  backgroundColor: cat.bg,
                  color: cat.text,
                  fontSize: '11px',
                  fontWeight: '700',
                  border: `1px solid ${cat.text}30`,
                }}>
                  {place.category}
                </span>
              );
            })()}
          </div>
        </div>

        {place.rating && (
          <StarRating rating={place.rating} reviewCount={place.reviewCount} />
        )}

        <p style={{ margin: '6px 0 0', fontSize: '12px', color: '#6b7280' }}>{place.address}</p>

        {place.description && (
          <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#374151', lineHeight: '1.5' }}>
            {place.description}
          </p>
        )}

        {place.notes && (
          <p
            style={{
              margin: '8px 0 0',
              fontSize: '12px',
              color: '#374151',
              fontStyle: 'italic',
              backgroundColor: '#fdf4ff',
              padding: '4px 8px',
              borderRadius: '4px',
              border: `1px solid ${accentColor}33`,
            }}
          >
            {place.notes}
          </p>
        )}

        {place.appointments && (() => {
          const appt = {
            'Required':    { icon: '📅', label: 'Appointment required', bg: '#fef3c7', color: '#92400e', border: '#fde68a' },
            'Recommended': { icon: '📋', label: 'Appointment recommended', bg: '#eff6ff', color: '#1e40af', border: '#bfdbfe' },
            'walk ins':    { icon: '🚶', label: 'Walk-ins welcome', bg: '#f0fdf4', color: '#166534', border: '#bbf7d0' },
          }[place.appointments];
          if (!appt) return null;
          return (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              marginTop: '8px', padding: '4px 10px', borderRadius: '6px',
              fontSize: '12px', fontWeight: '600',
              backgroundColor: appt.bg, color: appt.color,
              border: `1px solid ${appt.border}`,
            }}>
              {appt.icon} {appt.label}
            </div>
          );
        })()}

        <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
          {place.website && (
            <a
              href={place.website}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              style={{
                padding: '5px 12px',
                borderRadius: '6px',
                backgroundColor: accentColor,
                color: '#fff',
                fontSize: '12px',
                fontWeight: '500',
                textDecoration: 'none',
              }}
            >
              Website →
            </a>
          )}
          {place.menuUrl && (
            <a
              href={place.menuUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              style={{
                padding: '5px 12px',
                borderRadius: '6px',
                backgroundColor: '#0d9488',
                color: '#fff',
                fontSize: '12px',
                fontWeight: '500',
                textDecoration: 'none',
              }}
            >
              Menu →
            </a>
          )}
          {place.phone && (
            <a
              href={`tel:${place.phone}`}
              onClick={(e) => e.stopPropagation()}
              style={{
                padding: '5px 12px',
                borderRadius: '6px',
                backgroundColor: '#f0fdf4',
                color: '#166534',
                border: '1px solid #bbf7d0',
                fontSize: '12px',
                fontWeight: '500',
                textDecoration: 'none',
              }}
            >
              📞 Call
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
