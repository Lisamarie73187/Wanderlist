import { ArrowRight } from 'lucide-react';
import { Modal, Text, Field, Input, Button, Icon } from '../ui';
import type { LogInModalProps } from './types';
import { useLogInModal } from './useLogInModal';
import * as styles from './styles';

export function LogInModal({ onClose }: LogInModalProps) {
  const {
    mode, email, setEmail, password, setPassword,
    error, loading, handleSubmit, toggleMode,
  } = useLogInModal(onClose);

  return (
    <Modal
      onClose={onClose}
      anchor="center"
      maxWidth={440}
      style={{ padding: '32px 28px' }}
      title={
        <Text variant="heading" style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'var(--weight-extrabold)' }}>
          {mode === 'login' ? 'Welcome Back' : 'Create an Account'}
        </Text>
      }
    >
      <Text variant="body" tone="muted" style={{ marginTop: '4px', marginBottom: '24px' }}>
        {mode === 'login'
          ? 'Sign in to get to your saved trips.'
          : 'Create an account to start saving trips.'}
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
          loading={loading}
          style={{ width: '100%', padding: '14px', fontSize: '16px', borderRadius: '12px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
        >
          {loading
            ? '…'
            : <>{mode === 'login' ? 'Sign In' : 'Create Account'} <Icon icon={ArrowRight} size="md" /></>}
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
