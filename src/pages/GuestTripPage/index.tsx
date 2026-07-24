import { useState, useEffect } from 'react';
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
import type { Place } from '../../types';

export function GuestTripPage() {
  const navigate = useNavigate();
  const { trip, places, setPlaces } = useGuestTrip();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerPlace, setDrawerPlace] = useState<Place | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [showAddPlace, setShowAddPlace] = useState(false);
  const [editPlace, setEditPlace] = useState<Place | null>(null);
  const [showSaveTrip, setShowSaveTrip] = useState(false);
  const [showLogIn, setShowLogIn] = useState(false);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const maxDay = places.length > 0 ? Math.max(...places.map((p) => p.day)) : 3;

  const handleSelectPlace = (place: Place) => {
    setSelectedId(place.id === selectedId ? null : place.id);
    setDrawerPlace(place);
  };

  const handleDelete = (place: Place) => {
    if (!window.confirm(`Remove "${place.name}" from this itinerary?`)) return;
    setPlaces((prev) => prev.filter((p) => p.id !== place.id));
  };

  const handlePlaceAdded = (place: Place) => {
    setPlaces((prev) => [...prev, place]);
  };

  const handlePlaceSaved = (updated: Place) => {
    setPlaces((prev) => prev.map((p) => p.id === updated.id ? updated : p));
  };

  const showLeftPanel = !isMobile || mobileView === 'list';
  const showMap = !isMobile || mobileView === 'map';

  return (
    <TripLayout
      isMobile={isMobile}
      showLeftPanel={showLeftPanel}
      showMap={showMap}
      leftPanel={
        <ItineraryList
          trip={trip}
          places={places}
          selectedId={selectedId}
          onSelect={handleSelectPlace}
          isOwner
          isGuest
          onAddPlace={() => setShowAddPlace(true)}
          onEditPlace={(p) => setEditPlace(p)}
          onDeletePlace={handleDelete}
          onReorder={setPlaces}
          onSaveTrip={() => setShowSaveTrip(true)}
          onLogIn={() => setShowLogIn(true)}
          onDashboard={() => navigate('/dashboard')}
        />
      }
      mapView={
        <MapView
          places={places}
          selectedId={selectedId}
          onSelect={handleSelectPlace}
          visible={!isMobile || mobileView === 'map'}
        />
      }
      placeDrawer={
        <PlaceDrawer
          place={drawerPlace}
          onClose={() => { setDrawerPlace(null); setSelectedId(null); }}
          isEditMode
          onEdit={(p) => setEditPlace(p)}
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
      {showAddPlace && (
        <AddPlaceModal
          tripId={null}
          userId={null}
          places={places}
          maxDay={maxDay}
          onClose={() => setShowAddPlace(false)}
          onAdded={handlePlaceAdded}
        />
      )}
      {editPlace && (
        <EditPlaceModal
          place={editPlace}
          maxDay={maxDay}
          isGuest
          onClose={() => setEditPlace(null)}
          onSaved={handlePlaceSaved}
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
  );
}
