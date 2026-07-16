import type { SaveTripModalProps } from './types';
import { useSaveTripModal } from './useSaveTripModal';
import {
  backdropStyle, panelStyle, headerStyle, headingStyle, subheadingStyle, closeButtonStyle,
  labelStyle, inputStyle, fieldWrapStyle, errorStyle, getSubmitButtonStyle,
  toggleRowStyle, toggleButtonStyle,
} from './styles';

export function SaveTripModal({ trip, places, onClose }: SaveTripModalProps) {
  const {
    mode, email, setEmail, password, setPassword,
    error, loading, handleSubmit, toggleMode,
  } = useSaveTripModal(trip, places, onClose);

  return (
    <div onClick={onClose} style={backdropStyle}>
      <div onClick={(e) => e.stopPropagation()} style={panelStyle}>
        <div style={headerStyle}>
          <h2 style={headingStyle}>{mode === 'login' ? 'Sign In to Save' : 'Create an Account'}</h2>
          <button onClick={onClose} style={closeButtonStyle}>×</button>
        </div>
        <p style={subheadingStyle}>
          {mode === 'login'
            ? 'Sign in to save this itinerary to your account.'
            : `Create an account to save "${trip.name}" and access it anytime.`}
        </p>

        <form onSubmit={handleSubmit}>
          <label style={fieldWrapStyle}>
            <span style={labelStyle}>Email</span>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={inputStyle}
            />
          </label>

          <label style={fieldWrapStyle}>
            <span style={labelStyle}>Password</span>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={inputStyle}
            />
          </label>

          {error && <p style={errorStyle}>{error}</p>}

          <button
            type="submit"
            disabled={loading || !email || !password}
            style={getSubmitButtonStyle(loading)}
          >
            {loading ? '…' : mode === 'login' ? 'Sign In & Save →' : 'Create Account & Save →'}
          </button>
        </form>

        <p style={toggleRowStyle}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={toggleMode} style={toggleButtonStyle}>
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}
