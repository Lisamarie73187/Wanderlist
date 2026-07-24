import type { ReactNode } from 'react';

export interface TripLayoutNavButton {
  key: string;
  label: ReactNode;
  active: boolean;
  activeColor: string;
  onClick: () => void;
}

export interface TripLayoutProps {
  isMobile: boolean;
  /** Whether the left panel (list/budget) should be visible in the current mobile view. */
  showLeftPanel: boolean;
  /** Whether the map pane should be visible in the current mobile view. */
  showMap: boolean;
  /** Content for the left panel — ItineraryList, or BudgetPanel when swapped in. */
  leftPanel: ReactNode;
  /** A rendered <MapView />. */
  mapView: ReactNode;
  /** A rendered <PlaceDrawer />. */
  placeDrawer: ReactNode;
  /** Mobile nav pill buttons — 2 for guest (List/Map), 3 for owner (+ Budget). */
  navButtons: TripLayoutNavButton[];
  /** Modals and other overlays specific to the page (Add/EditPlaceModal, SaveTripModal, etc). */
  children?: ReactNode;
}
