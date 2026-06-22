import type { PlaceDrawerProps, HoursDisplayProps } from './types';
import { usePlaceDrawer, useHoursDisplay } from './usePlaceDrawer';
import {
  backdropStyle, drawerStyle, dragHandleWrapStyle, dragHandleBarStyle,
  buttonRowStyle, editButtonStyle, closeButtonStyle,
  photoStyle, bodyStyle, badgeRowStyle,
  getCategoryBadgeStyle, getDayBadgeStyle,
  namStyle, ratingRowStyle, starStyle, reviewCountStyle, addressStyle,
  getAppointmentStyle, descriptionStyle, getNotesStyle,
  actionRowStyle, directionsLinkStyle, getWebsiteLinkStyle, phoneLinkStyle,
  hoursWrapStyle, hoursButtonStyle, hoursTodayStyle, hoursToggleStyle,
  hoursExpandedStyle, getHoursRowStyle,
} from './styles';

function HoursDisplay({ hours }: HoursDisplayProps) {
  const { days, todayName, todayHours, expanded, toggleExpanded } = useHoursDisplay(hours);

  return (
    <div style={hoursWrapStyle}>
      <button onClick={toggleExpanded} style={hoursButtonStyle}>
        <span style={{ fontSize: '15px' }}>🕐</span>
        <span style={hoursTodayStyle}>{todayHours ?? days[0]}</span>
        <span style={hoursToggleStyle}>{expanded ? '▲' : '▼'}</span>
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

export function PlaceDrawer({ place, onClose, isEditMode, onEdit }: PlaceDrawerProps) {
  const { accentColor, cat, appointmentConfig } = usePlaceDrawer(place, onClose);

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
              ✏️ Edit
            </button>
          )}
          <button onClick={onClose} style={closeButtonStyle}>×</button>
        </div>

        {place.photoUrl && (
          <img src={place.photoUrl} alt={place.name} style={photoStyle} />
        )}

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
              <span style={starStyle}>
                {'★'.repeat(Math.floor(place.rating))}
                {place.rating % 1 >= 0.5 ? '½' : ''}
                {'☆'.repeat(5 - Math.ceil(place.rating))}
              </span>
              <span style={reviewCountStyle}>
                {place.rating.toFixed(1)}{place.reviewCount ? ` (${place.reviewCount.toLocaleString()} reviews)` : ''}
              </span>
            </div>
          )}

          <p style={addressStyle}>{place.address}</p>

          {place.hours && <HoursDisplay hours={place.hours} />}

          {appointmentConfig && (
            <div style={getAppointmentStyle(appointmentConfig.bg, appointmentConfig.color, appointmentConfig.border)}>
              {appointmentConfig.icon} {appointmentConfig.label}
            </div>
          )}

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

          <div style={actionRowStyle}>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={directionsLinkStyle}
            >
              🗺 Directions
            </a>
            {(place.website || place.menuUrl) && (
              <a
                href={place.website || place.menuUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={getWebsiteLinkStyle(accentColor)}
              >
                🌐 Website
              </a>
            )}
            {place.phone && (
              <a href={`tel:${place.phone}`} style={phoneLinkStyle}>
                📞 Call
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
