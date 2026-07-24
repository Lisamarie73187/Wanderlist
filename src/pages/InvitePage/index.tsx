import { useState } from 'react';
import { Map, SearchX, ArrowRight } from 'lucide-react';
import { Page, Card, Stack, Text, Field, Input, Button, Icon } from '../../components/ui';
import { useInvitePage } from '../../hooks/useInvitePage';

export function InvitePage() {
  const { status, email, savePassword } = useInvitePage();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setSaving(true);
    setError('');

    const result = await savePassword(password);
    if (result) {
      setError(result.error);
      setSaving(false);
    }
  };

  if (status === 'checking') {
    return (
      <Page align="center" background="brand">
        <Card padding="xl" radius="lg" elevation="xl" style={{ textAlign: 'center' }}>
          <Text as="div" variant="body" style={{ marginBottom: '12px' }}><Icon icon={Map} size="xl" tone="subtle" /></Text>
          <Text variant="subheading" tone="muted" weight="regular">Checking your invitation…</Text>
        </Card>
      </Page>
    );
  }

  if (status === 'invalid') {
    return (
      <Page align="center" background="brand">
        <Card padding="xl" radius="lg" elevation="xl" style={{ textAlign: 'center' }}>
          <Text as="div" variant="body" style={{ marginBottom: '12px' }}><Icon icon={SearchX} size="xl" tone="subtle" /></Text>
          <Text variant="subheading" weight="semibold">This invitation link isn't valid</Text>
          <Text variant="body" tone="muted">It may have expired or already been used. Ask for a new invite.</Text>
        </Card>
      </Page>
    );
  }

  return (
    <Page align="center" background="brand">
      <Card padding="xl" radius="lg" elevation="xl">
        <Stack align="center" gap={2} style={{ marginBottom: '32px', textAlign: 'center' }}>
          <Text as="div" variant="body" style={{ marginBottom: '4px' }}><Icon icon={Map} size="xl" tone="accent" /></Text>
          <Text variant="title">You're invited</Text>
          <Text variant="body" tone="muted">Set a password for {email} to get started.</Text>
        </Stack>

        <form onSubmit={handleSubmit}>
          <Stack gap={4}>
            <Field label="Password">
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                required
              />
            </Field>

            <Field label="Confirm password">
              <Input
                type="password"
                placeholder="••••••••"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
            </Field>

            {error && <Text variant="body" tone="danger">{error}</Text>}

            <Button
              type="submit"
              disabled={!password || !confirm}
              loading={saving}
              style={{ width: '100%', padding: '14px', fontSize: '16px', borderRadius: '12px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
            >
              {saving ? '…' : <>Create Account <Icon icon={ArrowRight} size="md" /></>}
            </Button>
          </Stack>
        </form>
      </Card>
    </Page>
  );
}
