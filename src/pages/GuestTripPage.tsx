import { ItineraryList } from '../components/ItineraryList';
import { MapView } from '../components/MapView';
import { PlaceDrawer } from '../components/PlaceDrawer';
import { AddPlaceModal } from '../components/AddPlaceModal';
import { EditPlaceModal } from '../components/EditPlaceModal';
import { SaveTripModal } from '../components/SaveTripModal';
import { LogInModal } from '../components/LogInModal';
import { useGuestTripPage } from '../hooks/useGuestTripPage';

export function GuestTripPage() {
  const {
    trip, places, setPlaces,
    selectedId, drawerPlace, setDrawerPlace,
    mobileView, setMobileView,
    isMobile,
    showAddPlace, setShowAddPlace,
    editPlace, setEditPlace,
    showSaveTrip, setShowSaveTrip,
    showLogIn, setShowLogIn,
    maxDay,
    handleSelectPlace, handleDelete,
    handlePlaceAdded, handlePlaceSaved,
    navigate,
  } = useGuestTripPage();

  const showLeftPanel = !isMobile || mobileView === 'list';
  const showMap = !isMobile || mobileView === 'map';

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div style={{
        width: isMobile ? '100%' : '460px',
        minWidth: isMobile ? 'unset' : '400px',
        flexShrink: 0,
        display: showLeftPanel ? 'flex' : 'none',
        flexDirection: 'column',
        height: '100vh',
      }}>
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
      </div>

      <div style={{
        flex: 1,
        display: showMap ? 'block' : 'none',
        position: 'relative',
        height: '100vh',
        width: isMobile ? '100%' : undefined,
      }}>
        <MapView
          places={places}
          selectedId={selectedId}
          onSelect={handleSelectPlace}
          visible={!isMobile || mobileView === 'map'}
        />
      </div>

      <PlaceDrawer
        place={drawerPlace}
        onClose={() => setDrawerPlace(null)}
        isEditMode
        onEdit={(p) => setEditPlace(p)}
      />

      {isMobile && (
        <div style={{
          position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
          zIndex: 200, background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
          borderRadius: '30px', padding: '4px',
          boxShadow: '0 4px 20px rgba(124,58,237,0.4)', display: 'flex',
        }}>
          <button
            onClick={() => setMobileView('list')}
            style={{ padding: '10px 20px', borderRadius: '26px', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer', background: mobileView === 'list' ? '#fff' : 'transparent', color: mobileView === 'list' ? '#7c3aed' : '#fff', transition: 'all 0.2s ease' }}
          >☰ List</button>
          <button
            onClick={() => setMobileView('map')}
            style={{ padding: '10px 20px', borderRadius: '26px', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer', background: mobileView === 'map' ? '#fff' : 'transparent', color: mobileView === 'map' ? '#db2777' : '#fff', transition: 'all 0.2s ease' }}
          >🗺 Map</button>
        </div>
      )}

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
    </div>
  );
}
