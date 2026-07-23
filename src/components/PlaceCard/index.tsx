import type { PlaceCardProps, StarRatingProps } from './types';
import { usePlaceCard, RANK_LABELS, type Rank } from './usePlaceCard';
import { usePlaceImage } from '../../hooks/usePlaceImage';
import {
  getCardStyle, getBadgeStyle, getBadgeOverlayStyle,
  photoStyle, photoWrapperStyle, paddingStyle,
  titleRowStyle, titleStyle, actionRowStyle,
  editButtonStyle, deleteButtonStyle,
  addressStyle, descriptionStyle, getNotesStyle,
  linkRowStyle, getWebsiteLinkStyle, phoneLinkStyle,
  starRowStyle, starStyle, reviewCountStyle,
  rankingWrapperStyle, getRankingSelectStyle,
} from './styles';

function StarRating({ rating, reviewCount }: StarRatingProps) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return (
    <div style={starRowStyle}>
      <span style={starStyle}>
        {'★'.repeat(full)}
        {half ? '½' : ''}
        {'☆'.repeat(empty)}
      </span>
      <span style={reviewCountStyle}>
        {rating.toFixed(1)}{reviewCount ? ` (${reviewCount.toLocaleString()})` : ''}
      </span>
    </div>
  );
}

export function PlaceCard({ place, isSelected, onSelect, index, accentColor, getRank, setRank, isLoggedIn, isEditMode, onEdit, onDelete }: PlaceCardProps) {
  const { categoryColors, currentRank, handleRank } = usePlaceCard({ place, getRank, setRank });
  const { src: photoSrc, handleError: onPhotoError } = usePlaceImage(place);

  return (
    <div onClick={() => onSelect(place)} style={getCardStyle(isSelected, accentColor)}>
      {photoSrc && (
        <div style={photoWrapperStyle}>
          <img src={photoSrc} alt={place.name} style={photoStyle} onError={onPhotoError} />
          <div style={getBadgeOverlayStyle(accentColor)}>{index + 1}</div>
        </div>
      )}

      <div style={paddingStyle}>
        {!photoSrc && (
          <div style={{ marginBottom: '8px' }}>
            <div style={getBadgeStyle(accentColor)}>{index + 1}</div>
          </div>
        )}

        <div style={titleRowStyle}>
          <h3 style={titleStyle}>{place.name}</h3>
          <div style={actionRowStyle}>
            {isEditMode && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); onEdit?.(place); }}
                  title="Edit"
                  style={editButtonStyle}
                >✏️</button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete?.(place); }}
                  title="Remove"
                  style={deleteButtonStyle}
                >🗑</button>
              </>
            )}
            {categoryColors && (
              <span style={{
                flexShrink: 0,
                padding: '2px 8px',
                borderRadius: '12px',
                backgroundColor: categoryColors.bg,
                color: categoryColors.text,
                fontSize: '11px',
                fontWeight: '700',
                border: `1px solid ${categoryColors.text}30`,
              }}>
                {place.category}
              </span>
            )}
          </div>
        </div>

        {place.rating && (
          <StarRating rating={place.rating} reviewCount={place.reviewCount} />
        )}

        <p style={addressStyle}>{place.address}</p>

        {place.description && (
          <p style={descriptionStyle}>{place.description}</p>
        )}

        {place.notes && place.notes.length > 0 && (
          <ul style={getNotesStyle(accentColor)}>
            {place.notes.map((n, i) => (
              <li key={i} style={{ marginBottom: i < place.notes!.length - 1 ? '2px' : 0 }}>{n}</li>
            ))}
          </ul>
        )}

        {isLoggedIn && <div style={rankingWrapperStyle} onClick={(e) => e.stopPropagation()}>
          <select
            value={currentRank ?? ''}
            onChange={(e) => {
              const val = e.target.value;
              handleRank(val === '' ? null : Number(val) as Rank);
            }}
            style={getRankingSelectStyle(currentRank)}
          >
            <option value="">Rate this place</option>
            {([1, 2, 3] as Rank[]).map((rank) => (
              <option key={rank} value={rank}>{RANK_LABELS[rank]}</option>
            ))}
          </select>
        </div>}

        <div style={linkRowStyle}>
          {(place.website || place.menuUrl) && (
            <a
              href={place.website || place.menuUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              style={getWebsiteLinkStyle(accentColor)}
            >
              Website →
            </a>
          )}
          {place.phone && (
            <a
              href={`tel:${place.phone}`}
              onClick={(e) => e.stopPropagation()}
              style={phoneLinkStyle}
            >
              📞 Call
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
