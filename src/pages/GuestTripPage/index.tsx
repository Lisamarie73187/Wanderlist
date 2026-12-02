import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ItineraryList } from '../../components/ItineraryList';
import { MapView } from '../../components/MapView';
import { PlaceDrawer } from '../../components/PlaceDrawer';
import { AddPlaceModal } from '../../components/AddPlaceModal';
import { EditPlaceModal } from '../../components/EditPlaceModal';
import { SaveTripModal } from '../../components/SaveTripModal';
import { LogInModal } from '../../components/LogInModal';
import { TripLayout } from '../../components/TripLayout';
import { Menu, Map } from 'lucide-react';
import { Icon } from '../../components/ui';
import { useGuestTrip } from '../../hooks/useGuestTrip';
import { useTripView } from '../../hooks/useTripView';
import { TripViewProvider } from '../../hooks/TripViewContext';

export function GuestTripPage() {
  const navigate = useNavigate();
  const { trip, places, setPlaces } = useGuestTrip();
  const view = useTripView({
    places,
    setPlaces,
    removePlace: (id) => setPlaces((prev) => prev.filter((p) => p.id !== id)),
  });

  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [showSaveTrip, setShowSaveTrip] = useState(false);
  const [showLogIn, setShowLogIn] = useState(false);

  const showLeftPanel = !view.isMobile || mobileView === 'list';
  const showMap = !view.isMobile || mobileView === 'map';

  return (
    <TripViewProvider value={view.viewContext}>
    <TripLayout
      isMobile={view.isMobile}
      showLeftPanel={showLeftPanel}
      showMap={showMap}
      leftPanel={
        <ItineraryList
          trip={trip}
          places={places}
          isOwner
          isGuest
          onAddPlace={view.openAddPlace}
          onReorder={setPlaces}
          onSaveTrip={() => setShowSaveTrip(true)}
          onLogIn={() => setShowLogIn(true)}
          onDashboard={() => navigate('/dashboard')}
        />
      }
      mapView={
        <MapView
          places={places}
          selectedId={view.selectedId}
          onSelect={view.viewContext.onSelectPlace}
          visible={showMap}
        />
      }
      placeDrawer={
        <PlaceDrawer
          place={view.drawerPlace}
          onClose={view.closeDrawer}
          isEditMode
          onEdit={view.openEditPlace}
        />
      }
      navButtons={[
        {
          key: 'list',
          label: <><Icon icon={Menu} size="sm" /> List</>,
          active: mobileView === 'list',
          activeColor: '#7c3aed',
          onClick: () => setMobileView('list'),
        },
        {
          key: 'map',
          label: <><Icon icon={Map} size="sm" /> Map</>,
          active: mobileView === 'map',
          activeColor: '#db2777',
          onClick: () => setMobileView('map'),
        },
      ]}
    >
      {view.showAddPlace && (
        <AddPlaceModal
          tripId={null}
          userId={null}
          places={places}
          maxDay={view.maxDay}
          onClose={view.closeAddPlace}
          onAdded={view.handlePlaceAdded}
        />
      )}
      {view.editPlace && (
        <EditPlaceModal
          place={view.editPlace}
          maxDay={view.maxDay}
          isGuest
          onClose={view.closeEditPlace}
          onSaved={view.handlePlaceSaved}
        />
      )}
      {showSaveTrip && (
        <SaveTripModal
          trip={trip}
          places={places}
          onClose={() => setShowSaveTrip(false)}
        />
      )}
      {showLogIn && <LogInModal onClose={() => setShowLogIn(false)} />}
    </TripLayout>
    </TripViewProvider>
  );
}
