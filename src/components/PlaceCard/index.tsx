import { Pencil, Trash2, ArrowRight, Phone, MessageCircle } from 'lucide-react';
import type { PlaceCardProps } from './types';
import { usePlaceCard, RANK_LABELS, type Rank } from './usePlaceCard';
import { useTripViewContext } from '../../hooks/TripViewContext';
import { usePlaceImage } from '../../hooks/usePlaceImage';
import { Icon, StarRating } from '../ui';
import {
  getCardStyle, getBadgeStyle, getBadgeOverlayStyle,
  photoStyle, photoWrapperStyle, paddingStyle,
  titleRowStyle, titleStyle, actionRowStyle,
  editButtonStyle, deleteButtonStyle,
  addressStyle, descriptionStyle, getNotesStyle,
  linkRowStyle, getWebsiteLinkStyle, phoneLinkStyle,
  starRowStyle,
  rankingWrapperStyle, getRankingSelectStyle,
  commentChipStyle,
} from './styles';

export function PlaceCard({ place, index, accentColor, getRank, setRank, isLoggedIn, isEditMode, commentCount }: PlaceCardProps) {
  const { selectedId, onSelectPlace, onEditPlace, onDeletePlace } = useTripViewContext();
  const isSelected = selectedId === place.id;
  const { categoryColors, currentRank, handleRank } = usePlaceCard({ place, getRank, setRank });
  const { src: photoSrc, handleError: onPhotoError } = usePlaceImage(place);

  return (
    <div onClick={() => onSelectPlace(place)} style={getCardStyle(isSelected, accentColor)}>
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
                  onClick={(e) => { e.stopPropagation(); onEditPlace(place); }}
                  title="Edit"
                  aria-label="Edit"
                  style={editButtonStyle}
                ><Icon icon={Pencil} size="sm" /></button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDeletePlace(place); }}
                  title="Remove"
                  aria-label="Remove"
                  style={deleteButtonStyle}
                ><Icon icon={Trash2} size="sm" /></button>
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
          <div style={starRowStyle}>
            <StarRating rating={place.rating} reviewCount={place.reviewCount} />
          </div>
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

        {!!commentCount && (
          <button
            onClick={(e) => { e.stopPropagation(); onSelectPlace(place); }}
            style={commentChipStyle}
          >
            <Icon icon={MessageCircle} size="sm" /> {commentCount}
          </button>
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
              Website <Icon icon={ArrowRight} size="sm" />
            </a>
          )}
          {place.phone && (
            <a
              href={`tel:${place.phone}`}
              onClick={(e) => e.stopPropagation()}
              style={phoneLinkStyle}
            >
              <Icon icon={Phone} size="sm" /> Call
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
