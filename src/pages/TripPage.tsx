import { ItineraryList } from '../components/ItineraryList';
import { BudgetPanel } from '../components/BudgetPanel';
import { MapView } from '../components/MapView';
import { PlaceDrawer } from '../components/PlaceDrawer';
import { AddPlaceModal } from '../components/AddPlaceModal';
import { EditPlaceModal } from '../components/EditPlaceModal';
import { CollaboratorsPanel } from '../components/CollaboratorsPanel';
import { ShareButton } from '../components/ShareButton';
import { useTripPage } from '../hooks/useTripPage';

export function TripPage() {
  const {
    user, trip, places, setPlaces,
    error, readyToShow,
    selectedId, drawerPlace, setDrawerPlace,
    mobileView, setMobileView,
    isMobile,
    showAddPlace, setShowAddPlace,
    editPlace, setEditPlace,
    showCollaborators, setShowCollaborators,
    isOwner, canEdit, maxDay,
    activeLeftPanel, setActiveLeftPanel,
    members,
    handleSelectPlace, handleDelete, handleLogout,
    handleRenameTrip, handleDeleteTrip, handleSetStartDate,
    handlePlaceAdded, handlePlaceSaved,
    navigate,
  } = useTripPage();

  if (!readyToShow) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui' }}>
        <div style={{ textAlign: 'center', color: '#6b7280' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>🗺</div>
          <p>Loading itinerary…</p>
        </div>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui' }}>
        <div style={{ textAlign: 'center', color: '#6b7280' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>🤔</div>
          <p style={{ fontWeight: '600', color: '#1e1b4b' }}>Trip not found</p>
          <p>Check the URL or ask for a new link.</p>
        </div>
      </div>
    );
  }

  const showLeftPanel = !isMobile || mobileView === 'list' || mobileView === 'budget';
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
        {activeLeftPanel === 'budget' && user ? (
          <BudgetPanel
            tripId={trip.id}
            places={places}
            members={members}
            currentUserId={user.id}
            onBack={() => {
              setActiveLeftPanel('list');
              if (isMobile) setMobileView('list');
            }}
          />
        ) : (
          <ItineraryList
            trip={trip}
            places={places}
            selectedId={selectedId}
            onSelect={handleSelectPlace}
            isOwner={canEdit}
            onAddPlace={() => setShowAddPlace(true)}
            onEditPlace={(p) => setEditPlace(p)}
            onDeletePlace={handleDelete}
            onLogout={handleLogout}
            onDashboard={() => navigate('/dashboard')}
            onManageCollaborators={isOwner ? () => setShowCollaborators(true) : undefined}
            onRenameTrip={isOwner ? handleRenameTrip : undefined}
            onSetStartDate={isOwner ? handleSetStartDate : undefined}
            onDeleteTrip={isOwner ? handleDeleteTrip : undefined}
            onReorder={setPlaces}
            shareButton={<ShareButton />}
            onOpenBudget={canEdit ? () => {
              setActiveLeftPanel('budget');
              if (isMobile) setMobileView('list');
            } : undefined}
          />
        )}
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
        isEditMode={canEdit}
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
            onClick={() => { setMobileView('list'); setActiveLeftPanel('list'); }}
            style={{ padding: '10px 20px', borderRadius: '26px', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer', background: mobileView === 'list' && activeLeftPanel === 'list' ? '#fff' : 'transparent', color: mobileView === 'list' && activeLeftPanel === 'list' ? '#7c3aed' : '#fff', transition: 'all 0.2s ease' }}
          >☰ List</button>
          <button
            onClick={() => setMobileView('map')}
            style={{ padding: '10px 20px', borderRadius: '26px', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer', background: mobileView === 'map' ? '#fff' : 'transparent', color: mobileView === 'map' ? '#db2777' : '#fff', transition: 'all 0.2s ease' }}
          >🗺 Map</button>
          {canEdit && (
            <button
              onClick={() => { setMobileView('budget'); setActiveLeftPanel('budget'); }}
              style={{ padding: '10px 20px', borderRadius: '26px', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer', background: activeLeftPanel === 'budget' ? '#fff' : 'transparent', color: activeLeftPanel === 'budget' ? '#7c3aed' : '#fff', transition: 'all 0.2s ease' }}
            >💰 Budget</button>
          )}
        </div>
      )}

      {showAddPlace && user && (
        <AddPlaceModal
          tripId={trip.id}
          userId={user.id}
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
          onClose={() => setEditPlace(null)}
          onSaved={handlePlaceSaved}
        />
      )}
      {showCollaborators && isOwner && (
        <CollaboratorsPanel
          tripId={trip.id}
          onClose={() => setShowCollaborators(false)}
        />
      )}
    </div>
  );
}
