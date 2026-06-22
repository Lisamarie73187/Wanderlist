import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ItineraryList } from '../components/ItineraryList';
import { MapView } from '../components/MapView';
import { PlaceDrawer } from '../components/PlaceDrawer';
import { AddPlaceModal } from '../components/AddPlaceModal';
import { EditPlaceModal } from '../components/EditPlaceModal';
import { CollaboratorsPanel } from '../components/CollaboratorsPanel';
import { ShareButton } from '../components/ShareButton';
import { useTrip, rowToPlace } from '../hooks/useTrip';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import type { Place } from '../types';

export function TripPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { trip, places, setPlaces, loading, error } = useTrip(slug!);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerPlace, setDrawerPlace] = useState<Place | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [showAddPlace, setShowAddPlace] = useState(false);
  const [editPlace, setEditPlace] = useState<Place | null>(null);
  const [showCollaborators, setShowCollaborators] = useState(false);

  const [isCollaborator, setIsCollaborator] = useState(false);
  const [collaboratorChecked, setCollaboratorChecked] = useState(false);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const isOwner = !!(user && trip && trip.userId === user.id);

  useEffect(() => {
    if (!user || !trip || isOwner) { setCollaboratorChecked(true); return; }
    supabase
      .from('trip_collaborators')
      .select('trip_id')
      .eq('trip_id', trip.id)
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data }) => { setIsCollaborator(!!data); setCollaboratorChecked(true); });
  }, [user, trip, isOwner]);

  const canEdit = isOwner || isCollaborator;

  async function handleDelete(place: Place) {
    if (!window.confirm(`Remove "${place.name}" from this itinerary?`)) return;
    setPlaces((prev) => prev.filter((p) => p.id !== place.id));
    await supabase.from('places').delete().eq('id', place.id);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate('/dashboard');
  }

  const maxDay = places.length > 0 ? Math.max(...places.map((p) => p.day)) : 3;
  const readyToShow = !authLoading && !loading && (isOwner || collaboratorChecked);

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

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div style={{
        width: isMobile ? '100%' : '460px',
        minWidth: isMobile ? 'unset' : '400px',
        flexShrink: 0,
        display: isMobile && mobileView !== 'list' ? 'none' : 'flex',
        flexDirection: 'column',
        height: '100vh',
      }}>
        <ItineraryList
          trip={trip}
          places={places}
          selectedId={selectedId}
          onSelect={(place) => { setSelectedId(place.id === selectedId ? null : place.id); setDrawerPlace(place); }}
          isOwner={canEdit}
          onAddPlace={() => setShowAddPlace(true)}
          onEditPlace={(p) => setEditPlace(p)}
          onDeletePlace={handleDelete}
          onLogout={handleLogout}
          onDashboard={() => navigate('/dashboard')}
          onManageCollaborators={isOwner ? () => setShowCollaborators(true) : undefined}
          onReorder={setPlaces}
          shareButton={<ShareButton />}
        />
      </div>

      <div style={{
        flex: 1,
        display: isMobile && mobileView !== 'map' ? 'none' : 'block',
        position: 'relative',
        height: '100vh',
        width: isMobile ? '100%' : undefined,
      }}>
        <MapView
          places={places}
          selectedId={selectedId}
          onSelect={(p) => { setSelectedId(p.id === selectedId ? null : p.id); setDrawerPlace(p); }}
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
            onClick={() => setMobileView('list')}
            style={{ padding: '10px 24px', borderRadius: '26px', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer', background: mobileView === 'list' ? '#fff' : 'transparent', color: mobileView === 'list' ? '#7c3aed' : '#fff', transition: 'all 0.2s ease' }}
          >☰ List</button>
          <button
            onClick={() => setMobileView('map')}
            style={{ padding: '10px 24px', borderRadius: '26px', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer', background: mobileView === 'map' ? '#fff' : 'transparent', color: mobileView === 'map' ? '#db2777' : '#fff', transition: 'all 0.2s ease' }}
          >🗺 Map</button>
        </div>
      )}

      {showAddPlace && user && (
        <AddPlaceModal
          tripId={trip.id}
          userId={user.id}
          maxDay={maxDay}
          onClose={() => setShowAddPlace(false)}
          onAdded={(row) => setPlaces((prev) => [...prev, rowToPlace(row)])}
        />
      )}
      {editPlace && (
        <EditPlaceModal
          place={editPlace}
          maxDay={maxDay}
          onClose={() => setEditPlace(null)}
          onSaved={(updated) => setPlaces((prev) => prev.map((p) => p.id === updated.id ? updated : p))}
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
