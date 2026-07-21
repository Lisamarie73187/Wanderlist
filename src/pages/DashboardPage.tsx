import { useDashboardPage } from '../hooks/useDashboardPage';

export function DashboardPage() {
  const {
    user, authLoading, loading,
    myTrips, sharedTrips,
    newTripName, setNewTripName,
    creating, showCreate, setShowCreate,
    error,
    editingTripId, editingName, setEditingName, savingEdit,
    startEditing, cancelEditing, handleRename, handleDeleteTrip,
    handleCreate, handleLogout, cancelCreate, navigateToTrip,
  } = useDashboardPage();

  if (authLoading || loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui' }}>
        <p style={{ color: '#6b7280' }}>Loading…</p>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #7c3aed 0%, #db2877 100%)',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      padding: '40px 20px',
    }}>
      <div style={{ maxWidth: '560px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#fff' }}>🗺 My Trips</h1>
            <p style={{ margin: '4px 0 0', fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              padding: '8px 16px', borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.4)',
              background: 'rgba(255,255,255,0.15)', color: '#fff',
              fontSize: '13px', fontWeight: '600', cursor: 'pointer',
            }}
          >
            Sign Out
          </button>
        </div>

        {error && !showCreate && !editingTripId && (
          <div style={{
            background: 'rgba(255,255,255,0.95)', borderRadius: '12px',
            padding: '12px 16px', marginBottom: '16px',
            fontSize: '13px', fontWeight: '600', color: '#ef4444',
          }}>
            {error}
          </div>
        )}

        {/* My trips */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
          {myTrips.length === 0 && !showCreate && (
            <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '16px', padding: '40px', textAlign: 'center', color: '#fff' }}>
              <p style={{ fontSize: '32px', margin: '0 0 12px' }}>✈️</p>
              <p style={{ fontWeight: '600', margin: '0 0 4px' }}>No trips yet</p>
              <p style={{ fontSize: '13px', opacity: 0.7, margin: 0 }}>Create your first trip below</p>
            </div>
          )}
          {myTrips.map((trip) => (
            editingTripId === trip.id ? (
              <form
                key={trip.id}
                onSubmit={handleRename}
                style={{ background: '#fff', borderRadius: '14px', padding: '18px 20px', boxShadow: '0 2px 12px rgba(0,0,0,0.1)' }}
              >
                <input
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  autoFocus
                  required
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    padding: '10px 12px', borderRadius: '10px',
                    border: '2px solid #e5e7eb', fontSize: '15px', outline: 'none',
                    marginBottom: '12px',
                  }}
                />
                {error && <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#ef4444' }}>{error}</p>}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="submit"
                    disabled={savingEdit || !editingName.trim()}
                    style={{
                      flex: 1, padding: '10px', borderRadius: '10px', border: 'none',
                      background: 'linear-gradient(135deg, #7c3aed 0%, #db2877 100%)',
                      color: '#fff', fontSize: '14px', fontWeight: '700', cursor: 'pointer',
                      opacity: savingEdit ? 0.7 : 1,
                    }}
                  >
                    {savingEdit ? 'Saving…' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={cancelEditing}
                    style={{
                      padding: '10px 16px', borderRadius: '10px', border: '2px solid #e5e7eb',
                      background: '#fff', fontSize: '14px', fontWeight: '600', cursor: 'pointer', color: '#6b7280',
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <TripCard
                key={trip.id}
                trip={trip}
                onClick={() => navigateToTrip(trip.slug)}
                onEdit={() => startEditing(trip)}
                onDelete={() => handleDeleteTrip(trip)}
              />
            )
          ))}
        </div>

        {/* Create trip */}
        {showCreate ? (
          <form onSubmit={handleCreate} style={{ background: '#fff', borderRadius: '16px', padding: '24px', marginBottom: '20px' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: '700', color: '#1e1b4b' }}>New Trip</h3>
            <input
              type="text"
              placeholder="e.g. Oregon Wine Country 2026"
              value={newTripName}
              onChange={(e) => setNewTripName(e.target.value)}
              autoFocus
              required
              style={{
                width: '100%', boxSizing: 'border-box',
                padding: '12px 14px', borderRadius: '10px',
                border: '2px solid #e5e7eb', fontSize: '15px', outline: 'none',
                marginBottom: '12px',
              }}
            />
            {error && <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#ef4444' }}>{error}</p>}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="submit"
                disabled={creating || !newTripName.trim()}
                style={{
                  flex: 1, padding: '12px', borderRadius: '10px', border: 'none',
                  background: 'linear-gradient(135deg, #7c3aed 0%, #db2877 100%)',
                  color: '#fff', fontSize: '15px', fontWeight: '700', cursor: 'pointer',
                  opacity: creating ? 0.7 : 1,
                }}
              >
                {creating ? 'Creating…' : 'Create Trip'}
              </button>
              <button
                type="button"
                onClick={cancelCreate}
                style={{
                  padding: '12px 16px', borderRadius: '10px', border: '2px solid #e5e7eb',
                  background: '#fff', fontSize: '15px', fontWeight: '600', cursor: 'pointer', color: '#6b7280',
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowCreate(true)}
            style={{
              width: '100%', padding: '14px', borderRadius: '14px',
              border: '2px dashed rgba(255,255,255,0.5)',
              background: 'rgba(255,255,255,0.1)', color: '#fff',
              fontSize: '15px', fontWeight: '600', cursor: 'pointer',
              marginBottom: sharedTrips.length > 0 ? '32px' : '0',
            }}
          >
            + New Trip
          </button>
        )}

        {/* Shared with me */}
        {sharedTrips.length > 0 && (
          <>
            <h2 style={{ margin: '0 0 16px', fontSize: '18px', fontWeight: '700', color: 'rgba(255,255,255,0.9)' }}>
              Shared with me
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {sharedTrips.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  onClick={() => navigateToTrip(trip.slug)}
                  badge="Collaborator"
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function TripCard({ trip, onClick, badge, onEdit, onDelete }: {
  trip: { name: string; created_at: string };
  onClick: () => void;
  badge?: string;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  return (
    <div
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px',
        background: '#fff', borderRadius: '14px', padding: '18px 20px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
      }}
    >
      <button
        onClick={onClick}
        style={{
          flex: 1, minWidth: 0, textAlign: 'left',
          background: 'none', border: 'none', padding: 0, cursor: 'pointer',
        }}
      >
        <div style={{ fontWeight: '700', fontSize: '16px', color: '#1e1b4b' }}>{trip.name}</div>
        <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>
          Created {new Date(trip.created_at).toLocaleDateString()}
        </div>
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        {badge && (
          <span style={{
            padding: '3px 10px', borderRadius: '12px',
            background: '#ede9fe', color: '#7c3aed',
            fontSize: '11px', fontWeight: '700',
          }}>
            {badge}
          </span>
        )}
        {onEdit && (
          <button onClick={onEdit} aria-label={`Rename ${trip.name}`} style={cardActionStyle}>
            ✏️
          </button>
        )}
        {onDelete && (
          <button onClick={onDelete} aria-label={`Delete ${trip.name}`} style={cardActionStyle}>
            🗑
          </button>
        )}
      </div>
    </div>
  );
}

const cardActionStyle: React.CSSProperties = {
  padding: '6px 8px', borderRadius: '8px',
  border: '1px solid #e5e7eb', background: '#fff',
  fontSize: '13px', lineHeight: 1, cursor: 'pointer',
};
