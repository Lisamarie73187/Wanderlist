import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Modal, Text, Field, Input, Button, Icon } from '../ui';
import type { SaveTripModalProps } from './types';
import { useSaveTripModal } from './useSaveTripModal';
import * as styles from './styles';

export function SaveTripModal({ trip, places, onClose }: SaveTripModalProps) {
  const {
    mode, email, setEmail, password, setPassword,
    error, setError, loading, submit, toggleMode,
    navigate, saveTrip,
  } = useSaveTripModal(trip, places);

  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = await submit();
    if (!user) return;

    setSaving(true);
    setError('');

    const result = await saveTrip(user);
    if ('error' in result) {
      setError(result.error);
      setSaving(false);
      return;
    }

    onClose();
    navigate(`/trip/${result.slug}`);
  };

  return (
    <Modal
      onClose={onClose}
      anchor="center"
      maxWidth={440}
      style={{ padding: '32px 28px' }}
      title={
        <Text variant="heading" style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'var(--weight-extrabold)' }}>
          {mode === 'login' ? 'Sign In to Save' : 'Create an Account'}
        </Text>
      }
    >
      <Text variant="body" tone="muted" style={{ marginTop: '4px', marginBottom: '24px' }}>
        {mode === 'login'
          ? 'Sign in to save this itinerary to your account.'
          : `Create an account to save "${trip.name}" and access it anytime.`}
      </Text>

      <form onSubmit={handleSubmit}>
        <Field label="Email" style={{ marginBottom: '16px' }}>
          <Input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>

        <Field label="Password" style={{ marginBottom: '16px' }}>
          <Input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>

        {error && <Text variant="body" tone="danger" style={{ marginBottom: '16px' }}>{error}</Text>}

        <Button
          type="submit"
          disabled={!email || !password}
          loading={loading || saving}
          style={{ width: '100%', padding: '14px', fontSize: '16px', borderRadius: '12px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
        >
          {loading || saving
            ? '…'
            : <>{mode === 'login' ? 'Sign In & Save' : 'Create Account & Save'} <Icon icon={ArrowRight} size="md" /></>}
        </Button>
      </form>

      <Text variant="body" tone="muted" style={styles.toggleRowStyle}>
        {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
        <button onClick={toggleMode} style={styles.toggleButtonStyle}>
          {mode === 'login' ? 'Sign up' : 'Sign in'}
        </button>
      </Text>
    </Modal>
  );
}
