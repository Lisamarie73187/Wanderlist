import { useState } from 'react';
import { Users } from 'lucide-react';
import { Modal, Text, Row, Stack, Card, Input, Button, Icon } from '../ui';
import type { CollaboratorsPanelProps } from './types';
import { useCollaboratorsPanel } from './useCollaboratorsPanel';

export function CollaboratorsPanel({ tripId, onClose }: CollaboratorsPanelProps) {
  const { collaborators, invite, remove } = useCollaboratorsPanel(tripId);

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleEmailChange = (val: string) => {
    setEmail(val);
    setError('');
    setSuccess('');
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const result = await invite(email.trim());
    if ('error' in result) {
      setError(result.error);
    } else {
      setSuccess(result.message);
      setEmail('');
    }
    setLoading(false);
  };

  const handleRemove = async (collaboratorUserId: string) => {
    setRemoving(collaboratorUserId);
    setError('');

    const result = await remove(collaboratorUserId);
    if (result) setError(result.error);
    setRemoving(null);
  };

  return (
    <Modal
      onClose={onClose}
      anchor="top"
      maxWidth={480}
      title={<Text variant="heading" style={{ fontSize: 'var(--font-size-xl)', display: 'inline-flex', alignItems: 'center', gap: '8px' }}><Icon icon={Users} size="lg" /> Collaborators</Text>}
    >
      <Text variant="body" tone="muted" style={{ marginBottom: '20px' }}>
        Invite people to edit this trip. If they don't have an account yet, we'll email them an
        invitation to create one.
      </Text>

      <form onSubmit={handleInvite}>
        <Row gap={2} style={{ marginBottom: '20px' }}>
          <Input
            type="email"
            placeholder="friend@example.com"
            value={email}
            onChange={(e) => handleEmailChange(e.target.value)}
            required
            style={{ flex: 1 }}
          />
          <Button
            type="submit"
            disabled={!email.trim()}
            loading={loading}
            style={{ padding: '10px 18px', fontSize: '14px', fontWeight: '600', whiteSpace: 'nowrap' }}
          >
            {loading ? '…' : 'Invite'}
          </Button>
        </Row>
      </form>

      {error && <Text variant="body" tone="danger" style={{ marginBottom: '16px' }}>{error}</Text>}
      {success && <Text variant="body" style={{ color: '#059669', marginBottom: '16px' }}>{success}</Text>}

      {collaborators.length === 0 ? (
        <Text variant="body" tone="subtle" style={{ textAlign: 'center', padding: '20px 0' }}>No collaborators yet</Text>
      ) : (
        <Stack gap={2}>
          {collaborators.map((c) => (
            <Card key={c.user_id} tone="sunken" radius="lg" padding="sm" elevation="none" style={{ border: '1px solid var(--color-border)' }}>
              <Row justify="between" align="center">
                <Text as="span" variant="body" tone="muted">{c.email}</Text>
                <button
                  onClick={() => handleRemove(c.user_id)}
                  disabled={removing === c.user_id}
                  style={{
                    border: 'none', background: 'none', cursor: 'pointer',
                    fontSize: 'var(--font-size-base)', color: 'var(--color-danger)',
                    fontWeight: 'var(--weight-semibold)',
                    opacity: removing === c.user_id ? 0.5 : 1,
                  }}
                >
                  Remove
                </button>
              </Row>
            </Card>
          ))}
        </Stack>
      )}
    </Modal>
  );
}
