import { useState, useEffect } from 'react';
import { ItineraryList } from '../../components/ItineraryList';
import { BudgetPanel } from '../../components/BudgetPanel';
import { MapView } from '../../components/MapView';
import { PlaceDrawer } from '../../components/PlaceDrawer';
import { AddPlaceModal } from '../../components/AddPlaceModal';
import { EditPlaceModal } from '../../components/EditPlaceModal';
import { CollaboratorsPanel } from '../../components/CollaboratorsPanel';
import { AiSuggestionsPanel } from '../../components/AiSuggestionsPanel';
import { ShareButton } from '../../components/ShareButton';
import { TripLayout } from '../../components/TripLayout';
import { Map, SearchX, Menu, Wallet } from 'lucide-react';
import { Page, Text, Icon } from '../../components/ui';
import { useTripPage } from '../../hooks/useTripPage';
import { parseTripDate } from '../../lib/tripDates';
import type { Place } from '../../types';

export function TripPage() {
  const {
    user, trip, places, setPlaces,
    error,
    isOwner, canEdit, maxDay, readyToShow,
    members,
    comments, addComment, updateComment, deleteComment,
    deletePlace, saveTripName, saveStartDate, removeTrip, logout,
    navigate,
  } = useTripPage();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerPlace, setDrawerPlace] = useState<Place | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map' | 'budget'>('list');
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [showAddPlace, setShowAddPlace] = useState(false);
  const [editPlace, setEditPlace] = useState<Place | null>(null);
  const [showCollaborators, setShowCollaborators] = useState(false);
  const [suggestDay, setSuggestDay] = useState<number | 'trip' | null>(null);
  const [activeLeftPanel, setActiveLeftPanel] = useState<'list' | 'budget'>('list');

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const handleSelectPlace = (place: Place) => {
    setSelectedId(place.id === selectedId ? null : place.id);
    setDrawerPlace(place);
  };

  const handleDelete = async (place: Place) => {
    if (!window.confirm(`Remove "${place.name}" from this itinerary?`)) return;
    await deletePlace(place.id);
  };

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

  const handleSetStartDate = async () => {
    if (!trip) return;

    const entered = window.prompt(
      'Trip start date (YYYY-MM-DD). Day 1 falls on this date. Leave blank to remove dates.',
      trip.startDate ?? '',
    );
    if (entered === null) return;

    const trimmed = entered.trim();

    if (trimmed && !parseTripDate(trimmed)) {
      window.alert('Please enter a valid date as YYYY-MM-DD, e.g. 2026-08-15');
      return;
    }

    const result = await saveStartDate(trip.id, trimmed || null);
    if (result) window.alert(result.error);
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

  const handlePlaceAdded = (place: Place) => {
    setPlaces((prev) => [...prev, place]);
  };

  const handlePlaceSaved = (updated: Place) => {
    setPlaces((prev) => prev.map((p) => p.id === updated.id ? updated : p));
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
            selectedId={selectedId}
            onSelect={handleSelectPlace}
            isOwner={canEdit}
            onAddPlace={() => setShowAddPlace(true)}
            onEditPlace={(p) => setEditPlace(p)}
            onDeletePlace={handleDelete}
            onLogout={logout}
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
            onSuggestPlaces={canEdit ? (day) => setSuggestDay(day ?? 'trip') : undefined}
          />
        )
      }
      mapView={
        <MapView
          places={places}
          selectedId={selectedId}
          onSuggestPlaces={canEdit ? () => setSuggestDay('trip') : undefined}
          onSelect={handleSelectPlace}
          visible={!isMobile || mobileView === 'map'}
        />
      }
      placeDrawer={
        <PlaceDrawer
          place={drawerPlace}
          onClose={() => setDrawerPlace(null)}
          isEditMode={canEdit}
          onEdit={(p) => setEditPlace(p)}
          comments={drawerPlace ? comments.filter((c) => c.placeId === drawerPlace.id) : []}
          currentUserId={user?.id}
          onAddComment={(body) => drawerPlace && user && addComment(drawerPlace.id, user.id, body)}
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
      {suggestDay !== null && user && (
        <AiSuggestionsPanel
          tripId={trip.id}
          userId={user.id}
          day={suggestDay === 'trip' ? undefined : suggestDay}
          onClose={() => setSuggestDay(null)}
          onAdded={handlePlaceAdded}
        />
      )}
    </TripLayout>
  );
}
