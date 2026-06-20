import type { Place } from '../types';

interface PlaceCardProps {
  place: Place;
  isSelected: boolean;
  onSelect: (place: Place) => void;
  index: number;
  accentColor: string;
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

export function PlaceCard({ place, isSelected, onSelect, index, accentColor }: PlaceCardProps) {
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
          <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '600', color: '#1e1b4b', lineHeight: '1.3' }}>
            {place.name}
          </h3>
          {place.category && (
            <span
              style={{
                flexShrink: 0,
                padding: '2px 8px',
                borderRadius: '12px',
                backgroundColor: `${accentColor}18`,
                color: accentColor,
                fontSize: '11px',
                fontWeight: '600',
              }}
            >
              {place.category}
            </span>
          )}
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

        {place.phone && (
          <a
            href={`tel:${place.phone}`}
            onClick={(e) => e.stopPropagation()}
            style={{ display: 'block', marginTop: '8px', fontSize: '12px', color: '#0d9488', textDecoration: 'none' }}
          >
            {place.phone}
          </a>
        )}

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
        </div>
      </div>
    </div>
  );
}
