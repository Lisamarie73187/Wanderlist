import { useEffect, useState } from 'react';
import { Clock, ChevronUp, ChevronDown, Pencil, X, Map, Globe, Phone } from 'lucide-react';
import type { PlaceDrawerProps, HoursDisplayProps } from './types';
import { PlaceImage } from '../PlaceImage';
import { CommentThread } from '../CommentThread';
import { Icon, StarRating } from '../ui';
import { DAY_COLORS, CATEGORY_COLORS } from './styles';
import {
  backdropStyle, drawerStyle, dragHandleWrapStyle, dragHandleBarStyle,
  buttonRowStyle, editButtonStyle, closeButtonStyle,
  photoWrapStyle, photoStyle, bodyStyle, badgeRowStyle,
  getCategoryBadgeStyle, getDayBadgeStyle,
  namStyle, ratingRowStyle, addressStyle,
  descriptionStyle, getNotesStyle,
  actionRowStyle, directionsLinkStyle, getWebsiteLinkStyle, phoneLinkStyle,
  hoursWrapStyle, hoursButtonStyle, hoursTodayStyle, hoursToggleStyle,
  hoursExpandedStyle, getHoursRowStyle,
} from './styles';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function HoursDisplay({ hours }: HoursDisplayProps) {
  const [expanded, setExpanded] = useState(false);
  const days = hours.split(' | ');
  const todayName = DAY_NAMES[new Date().getDay()];
  const todayLine = days.find((d) => d.startsWith(todayName));
  const todayHours = todayLine ? todayLine.replace(`${todayName}: `, '') : null;
  const toggleExpanded = () => setExpanded((x) => !x);

  return (
    <div style={hoursWrapStyle}>
      <button onClick={toggleExpanded} style={hoursButtonStyle}>
        <Icon icon={Clock} size="md" />
        <span style={hoursTodayStyle}>{todayHours ?? days[0]}</span>
        <span style={hoursToggleStyle}><Icon icon={expanded ? ChevronUp : ChevronDown} size="sm" /></span>
      </button>
      {expanded && (
        <div style={hoursExpandedStyle}>
          {days.map((line) => {
            const [day, time] = line.split(': ');
            const isToday = day === todayName;
            return (
              <div key={day} style={getHoursRowStyle(isToday)}>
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

export function PlaceDrawer({
  place, onClose, isEditMode, onEdit,
  comments, currentUserId, onAddComment, onUpdateComment, onDeleteComment,
}: PlaceDrawerProps) {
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

  const accentColor = place ? DAY_COLORS[(place.day - 1) % DAY_COLORS.length] : DAY_COLORS[0];
  const cat = place?.category ? (CATEGORY_COLORS[place.category] ?? { bg: '#f8fafc', text: '#475569' }) : null;

  if (!place) return null;

  return (
    <>
      <div onClick={onClose} style={backdropStyle} />

      <div style={drawerStyle}>
        <div style={dragHandleWrapStyle}>
          <div style={dragHandleBarStyle} />
        </div>

        <div style={buttonRowStyle}>
          {isEditMode && place && (
            <button
              onClick={() => { onEdit?.(place); onClose(); }}
              style={editButtonStyle}
            >
              <Icon icon={Pencil} size="sm" /> Edit
            </button>
          )}
          <button onClick={onClose} style={closeButtonStyle} aria-label="Close"><Icon icon={X} size="md" /></button>
        </div>

        <div style={photoWrapStyle}>
          <PlaceImage place={place} style={photoStyle} />
        </div>

        <div style={bodyStyle}>
          <div style={badgeRowStyle}>
            {cat && (
              <span style={getCategoryBadgeStyle(cat.bg, cat.text)}>
                {place.category}
              </span>
            )}
            <span style={getDayBadgeStyle(accentColor)}>Day {place.day}</span>
          </div>

          <h2 style={namStyle}>{place.name}</h2>

          {place.rating && (
            <div style={ratingRowStyle}>
              <StarRating rating={place.rating} reviewCount={place.reviewCount} size="md" />
            </div>
          )}

          <p style={addressStyle}>{place.address}</p>

          {place.hours && <HoursDisplay hours={place.hours} />}

          {(place.longDescription || place.description) && (
            <p style={descriptionStyle}>
              {place.longDescription ?? place.description}
            </p>
          )}

          {place.notes && place.notes.length > 0 && (
            <ul style={getNotesStyle(accentColor)}>
              {place.notes.map((n, i) => (
                <li key={i} style={{ marginBottom: i < place.notes!.length - 1 ? '4px' : 0 }}>{n}</li>
              ))}
            </ul>
          )}

          {comments && onAddComment && onUpdateComment && onDeleteComment && (
            <CommentThread
              comments={comments}
              currentUserId={currentUserId}
              onAdd={onAddComment}
              onUpdate={onUpdateComment}
              onDelete={onDeleteComment}
            />
          )}

          <div style={actionRowStyle}>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={directionsLinkStyle}
            >
              <Icon icon={Map} size="sm" /> Directions
            </a>
            {(place.website || place.menuUrl) && (
              <a
                href={place.website || place.menuUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={getWebsiteLinkStyle(accentColor)}
              >
                <Icon icon={Globe} size="sm" /> Website
              </a>
            )}
            {place.phone && (
              <a href={`tel:${place.phone}`} style={phoneLinkStyle}>
                <Icon icon={Phone} size="sm" /> Call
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
