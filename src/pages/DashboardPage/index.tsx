import { useState } from 'react';
import { Map, Plane, Pencil, Trash2 } from 'lucide-react';
import { Page, Row, Stack, Card, Text, Input, Button, Icon } from '../../components/ui';
import { useDashboardPage, type TripRow } from './useDashboardPage';
import type { TripCardProps } from './types';

export function DashboardPage() {
  const {
    user, authLoading, loading,
    myTrips, sharedTrips,
    navigate,
    createTrip, renameTrip, removeTrip, logout,
  } = useDashboardPage();

  const [newTripName, setNewTripName] = useState('');
  const [creating, setCreating] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState('');
  const [editingTripId, setEditingTripId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const navigateToTrip = (slug: string) => {
    navigate(`/trip/${slug}`);
  };

  const cancelCreate = () => {
    setShowCreate(false);
    setNewTripName('');
    setError('');
  };

  const startEditing = (trip: TripRow) => {
    setEditingTripId(trip.id);
    setEditingName(trip.name);
    setError('');
  };

  const cancelEditing = () => {
    setEditingTripId(null);
    setEditingName('');
    setError('');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTripName.trim()) return;
    setCreating(true);
    setError('');

    const result = await createTrip(newTripName.trim());
    if ('error' in result) {
      setError(result.error);
      setCreating(false);
      return;
    }
    navigateToTrip(result.slug);
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTripId || !editingName.trim()) return;
    setSavingEdit(true);
    setError('');

    const result = await renameTrip(editingTripId, editingName.trim());
    if ('error' in result) {
      setError(result.error);
      setSavingEdit(false);
      return;
    }
    setSavingEdit(false);
    cancelEditing();
  };

  const handleDeleteTrip = async (trip: TripRow) => {
    const confirmed = window.confirm(
      `Delete "${trip.name}"? This permanently removes the trip and all of its places.`
    );
    if (!confirmed) return;

    setError('');
    const result = await removeTrip(trip);
    if (result) setError(result.error);
  };

  if (authLoading || loading) {
    return (
      <Page align="center">
        <Text variant="body" tone="muted">Loading…</Text>
      </Page>
    );
  }

  return (
    <Page align="top" background="brand" maxWidth={560}>
      <Row justify="between" align="center" style={{ marginBottom: '32px' }}>
        <Stack gap={0}>
          <Text variant="title" tone="on-accent" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}><Icon icon={Map} size="lg" /> My Trips</Text>
          <Text variant="body" style={{ color: 'rgba(255,255,255,0.7)' }}>{user?.email}</Text>
        </Stack>
        <Button
          variant="secondary"
          onClick={logout}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.4)',
            background: 'rgba(255,255,255,0.15)',
            color: '#fff',
            fontSize: '13px',
          }}
        >
          Sign Out
        </Button>
      </Row>

      {error && !showCreate && !editingTripId && (
        <Card padding="sm" radius="md" elevation="none" style={{ background: 'rgba(255,255,255,0.95)', marginBottom: '16px' }}>
          <Text variant="body" tone="danger" weight="semibold">{error}</Text>
        </Card>
      )}

      {/* My trips */}
      <Stack gap={3} style={{ marginBottom: '20px' }}>
        {myTrips.length === 0 && !showCreate && (
          <Card padding="xl" radius="md" elevation="none" style={{ background: 'rgba(255,255,255,0.1)', textAlign: 'center' }}>
            <Text as="div" variant="body" tone="on-accent" style={{ marginBottom: '12px' }}><Icon icon={Plane} size="xl" /></Text>
            <Text variant="body" tone="on-accent" weight="semibold">No trips yet</Text>
            <Text variant="body" style={{ color: 'rgba(255,255,255,0.7)' }}>Create your first trip below</Text>
          </Card>
        )}
        {myTrips.map((trip) => (
          editingTripId === trip.id ? (
            <Card key={trip.id} padding="md" radius="lg" elevation="sm">
              <form onSubmit={handleRename}>
                <Input
                  aria-label="Trip name"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  autoFocus
                  required
                  style={{ marginBottom: '12px' }}
                />
                {error && <Text variant="body" tone="danger" style={{ marginBottom: '12px' }}>{error}</Text>}
                <Row gap={2}>
                  <Button
                    type="submit"
                    disabled={!editingName.trim()}
                    loading={savingEdit}
                    style={{ flex: 1, padding: '10px', fontSize: '14px' }}
                  >
                    {savingEdit ? 'Saving…' : 'Save'}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={cancelEditing}
                    style={{ padding: '10px 16px', fontSize: '14px' }}
                  >
                    Cancel
                  </Button>
                </Row>
              </form>
            </Card>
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
      </Stack>

      {/* Create trip */}
      {showCreate ? (
        <Card padding="lg" radius="md" elevation="none" style={{ marginBottom: '20px' }}>
          <form onSubmit={handleCreate}>
            <Text variant="subheading" style={{ marginBottom: '16px' }}>New Trip</Text>
            <Input
              aria-label="Trip name"
              placeholder="e.g. Oregon Wine Country 2026"
              value={newTripName}
              onChange={(e) => setNewTripName(e.target.value)}
              autoFocus
              required
              style={{ marginBottom: '12px' }}
            />
            {error && <Text variant="body" tone="danger" style={{ marginBottom: '12px' }}>{error}</Text>}
            <Row gap={2}>
              <Button
                type="submit"
                disabled={!newTripName.trim()}
                loading={creating}
                style={{ flex: 1 }}
              >
                {creating ? 'Creating…' : 'Create Trip'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={cancelCreate}
                style={{ padding: '12px 16px' }}
              >
                Cancel
              </Button>
            </Row>
          </form>
        </Card>
      ) : (
        <Button
          variant="secondary"
          onClick={() => setShowCreate(true)}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: '14px',
            border: '2px dashed rgba(255,255,255,0.5)',
            background: 'rgba(255,255,255,0.1)',
            color: '#fff',
            fontSize: '15px',
            marginBottom: sharedTrips.length > 0 ? '32px' : '0',
          }}
        >
          + New Trip
        </Button>
      )}

      {/* Shared with me */}
      {sharedTrips.length > 0 && (
        <>
          <Text variant="heading" style={{ marginBottom: '16px', color: 'rgba(255,255,255,0.9)' }}>
            Shared with me
          </Text>
          <Stack gap={3}>
            {sharedTrips.map((trip) => (
              <TripCard
                key={trip.id}
                trip={trip}
                onClick={() => navigateToTrip(trip.slug)}
                badge="Collaborator"
              />
            ))}
          </Stack>
        </>
      )}
    </Page>
  );
}

function TripCard({ trip, onClick, badge, onEdit, onDelete }: TripCardProps) {
  return (
    <Card padding="md" radius="lg" elevation="sm">
      <Row justify="between" align="center" gap={3}>
        <button
          onClick={onClick}
          style={{ flex: 1, minWidth: 0, textAlign: 'left', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
        >
          <Text variant="subheading">{trip.name}</Text>
          <Text variant="caption" tone="subtle" style={{ marginTop: '4px' }}>
            Created {new Date(trip.created_at).toLocaleDateString()}
          </Text>
        </button>
        <Row align="center" gap={2} style={{ flexShrink: 0 }}>
          {badge && (
            <Text
              as="span"
              variant="caption"
              weight="bold"
              style={{
                padding: '3px 10px',
                borderRadius: '12px',
                background: 'var(--color-badge)',
                color: 'var(--color-accent)',
              }}
            >
              {badge}
            </Text>
          )}
          {onEdit && (
            <button onClick={onEdit} aria-label={`Rename ${trip.name}`} style={iconButtonStyle}>
              <Icon icon={Pencil} size="sm" />
            </button>
          )}
          {onDelete && (
            <button onClick={onDelete} aria-label={`Delete ${trip.name}`} style={iconButtonStyle}>
              <Icon icon={Trash2} size="sm" />
            </button>
          )}
        </Row>
      </Row>
    </Card>
  );
}

const iconButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '6px 8px',
  borderRadius: '8px',
  border: '1px solid #e5e7eb',
  background: '#fff',
  fontSize: '14px',
  lineHeight: 1,
  cursor: 'pointer',
};
