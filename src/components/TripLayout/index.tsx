import type { CSSProperties } from 'react';
import './TripLayout.css';
import type { TripLayoutProps } from './types';

/**
 * Split-pane shell shared by GuestTripPage and TripPage: left panel + map
 * pane + place drawer, with a floating mobile nav bar that switches between
 * them. Both pages differ only in what they put in the left panel, which
 * modals they render as children, and how many/which nav buttons they show.
 */
export function TripLayout({
  isMobile,
  showLeftPanel,
  showMap,
  leftPanel,
  mapView,
  placeDrawer,
  navButtons,
  children,
}: TripLayoutProps) {
  return (
    <div className="trip-layout">
      <div
        className="trip-layout-left"
        data-mobile={isMobile}
        data-visible={showLeftPanel}
      >
        {leftPanel}
      </div>

      <div
        className="trip-layout-map"
        data-mobile={isMobile}
        data-visible={showMap}
      >
        {mapView}
      </div>

      {placeDrawer}

      {isMobile && (
        <div className="trip-layout-nav">
          {navButtons.map((button) => (
            <button
              key={button.key}
              onClick={button.onClick}
              className="trip-layout-nav-button"
              data-active={button.active}
              style={{ '--nav-active-color': button.activeColor } as CSSProperties}
            >
              {button.label}
            </button>
          ))}
        </div>
      )}

      {children}
    </div>
  );
}
