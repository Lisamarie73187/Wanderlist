import { useState } from 'react';
import { ItineraryList } from '../../components/ItineraryList';
import { BudgetPanel } from '../../components/BudgetPanel';
import { MapView } from '../../components/MapView';
import { PlaceDrawer } from '../../components/PlaceDrawer';
import { AddPlaceModal } from '../../components/AddPlaceModal';
import { EditPlaceModal } from '../../components/EditPlaceModal';
import { CollaboratorsPanel } from '../../components/CollaboratorsPanel';
import { TripDatesModal } from '../../components/TripDatesModal';
import { ShareButton } from '../../components/ShareButton';
import { TripLayout } from '../../components/TripLayout';
import { Map, SearchX, Menu, Wallet } from 'lucide-react';
import { Page, Text, Icon } from '../../components/ui';
import { useTripPage } from '../../hooks/useTripPage';
import { useTripView } from '../../hooks/useTripView';
import { TripViewProvider } from '../../hooks/TripViewContext';

export function TripPage() {
  const {
    user, trip, places, setPlaces,
    error,
    isOwner, canEdit, readyToShow,
    members,
    comments, addComment, updateComment, deleteComment,
    deletePlace, saveTripName, saveDates, removeTrip, logout,
    navigate,
  } = useTripPage();

  const view = useTripView({ places, setPlaces, removePlace: deletePlace });

  const [mobileView, setMobileView] = useState<'list' | 'map' | 'budget'>('list');
  const [showCollaborators, setShowCollaborators] = useState(false);
  const [showTripDates, setShowTripDates] = useState(false);
  const [suggestDay, setSuggestDay] = useState<number | 'trip' | null>(null);
  const [activeLeftPanel, setActiveLeftPanel] = useState<'list' | 'budget'>('list');
  const { isMobile } = view;

  const handleRenameTrip = async () => {
    if (!trip) return;

    const name = window.prompt('Rename trip', trip.name);
    if (name === null) return;

    const trimmed = name.trim();
    if (!trimmed || trimmed === trip.name) return;

    const result = await saveTripName(trip, trimmed);
    if ('error' in result) {
      window.alert(result.error);
      return;
    }
    navigate(`/trip/${result.slug}`, { replace: true });
  };

  const handleDeleteTrip = async () => {
    if (!trip) return;

    const confirmed = window.confirm(
      `Delete "${trip.name}"? This permanently removes the trip and all of its places.`
    );
    if (!confirmed) return;

    const result = await removeTrip(trip.id);
    if (result) {
      window.alert(result.error);
      return;
    }
    navigate('/dashboard');
  };

  if (!readyToShow) {
    return (
      <Page align="center">
        <div style={{ textAlign: 'center' }}>
          <Text as="div" variant="body" style={{ marginBottom: '12px' }}><Icon icon={Map} size="xl" tone="subtle" /></Text>
          <Text variant="body" tone="muted">Loading itinerary…</Text>
        </div>
      </Page>
    );
  }

  if (error || !trip) {
    return (
      <Page align="center">
        <div style={{ textAlign: 'center' }}>
          <Text as="div" variant="body" style={{ marginBottom: '12px' }}><Icon icon={SearchX} size="xl" tone="subtle" /></Text>
          <Text variant="subheading" weight="semibold">Trip not found</Text>
          <Text variant="body" tone="muted">Check the URL or ask for a new link.</Text>
        </div>
      </Page>
    );
  }

  const showLeftPanel = !isMobile || mobileView === 'list' || mobileView === 'budget';
  const showMap = !isMobile || mobileView === 'map';

  return (
    <TripViewProvider value={view.viewContext}>
    <TripLayout
      isMobile={isMobile}
      showLeftPanel={showLeftPanel}
      showMap={showMap}
      leftPanel={
        activeLeftPanel === 'budget' && user ? (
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
            comments={comments}
            isOwner={canEdit}
            onAddPlace={view.openAddPlace}
            onLogout={logout}
            onDashboard={() => navigate('/dashboard')}
            onManageCollaborators={isOwner ? () => setShowCollaborators(true) : undefined}
            onRenameTrip={isOwner ? handleRenameTrip : undefined}
            onSetStartDate={isOwner ? () => setShowTripDates(true) : undefined}
            onDeleteTrip={isOwner ? handleDeleteTrip : undefined}
            onReorder={setPlaces}
            shareButton={<ShareButton />}
            onOpenBudget={canEdit ? () => {
              setActiveLeftPanel('budget');
              if (isMobile) setMobileView('list');
            } : undefined}
            onSuggestPlaces={canEdit ? (day) => setSuggestDay(day ?? 'trip') : undefined}
          />
        )
      }
      mapView={
        <MapView
          places={places}
          selectedId={view.selectedId}
          onSelect={view.viewContext.onSelectPlace}
          visible={!isMobile || mobileView === 'map'}
          tripId={trip.id}
          userId={user?.id}
          suggestDay={suggestDay}
          onOpenSuggestions={canEdit ? () => setSuggestDay('trip') : undefined}
          onCloseSuggestions={() => setSuggestDay(null)}
          onSuggestionAdded={view.handlePlaceAdded}
        />
      }
      placeDrawer={
        <PlaceDrawer
          place={view.drawerPlace}
          onClose={view.closeDrawer}
          isEditMode={canEdit}
          onEdit={view.openEditPlace}
          comments={view.drawerPlace ? comments.filter((c) => c.placeId === view.drawerPlace!.id) : []}
          currentUserId={user?.id}
          onAddComment={(body, photo) => view.drawerPlace && user && addComment(view.drawerPlace.id, user.id, body, photo)}
          onUpdateComment={updateComment}
          onDeleteComment={deleteComment}
        />
      }
      navButtons={[
        {
          key: 'list',
          label: <><Icon icon={Menu} size="sm" /> List</>,
          active: mobileView === 'list' && activeLeftPanel === 'list',
          activeColor: '#7c3aed',
          onClick: () => { setMobileView('list'); setActiveLeftPanel('list'); },
        },
        {
          key: 'map',
          label: <><Icon icon={Map} size="sm" /> Map</>,
          active: mobileView === 'map',
          activeColor: '#db2777',
          onClick: () => setMobileView('map'),
        },
        ...(canEdit ? [{
          key: 'budget',
          label: <><Icon icon={Wallet} size="sm" /> Budget</>,
          active: activeLeftPanel === 'budget',
          activeColor: '#7c3aed',
          onClick: () => { setMobileView('budget'); setActiveLeftPanel('budget'); },
        }] : []),
      ]}
    >
      {view.showAddPlace && user && (
        <AddPlaceModal
          tripId={trip.id}
          userId={user.id}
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
          onClose={view.closeEditPlace}
          onSaved={view.handlePlaceSaved}
        />
      )}
      {showCollaborators && isOwner && (
        <CollaboratorsPanel
          tripId={trip.id}
          onClose={() => setShowCollaborators(false)}
        />
      )}
      {showTripDates && isOwner && (
        <TripDatesModal
          trip={trip}
          onClose={() => setShowTripDates(false)}
          onSaveDates={saveDates}
        />
      )}
    </TripLayout>
    </TripViewProvider>
  );
}
