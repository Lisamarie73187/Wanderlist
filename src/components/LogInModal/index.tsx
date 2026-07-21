import type { LogInModalProps } from './types';
import { useLogInModal } from './useLogInModal';
import {
  backdropStyle, panelStyle, headerStyle, headingStyle, subheadingStyle, closeButtonStyle,
  labelStyle, inputStyle, fieldWrapStyle, errorStyle, getSubmitButtonStyle,
  toggleRowStyle, toggleButtonStyle,
} from './styles';

export function LogInModal({ onClose }: LogInModalProps) {
  const {
    mode, email, setEmail, password, setPassword,
    error, loading, handleSubmit, toggleMode,
  } = useLogInModal(onClose);

  return (
    <div onClick={onClose} style={backdropStyle}>
      <div onClick={(e) => e.stopPropagation()} style={panelStyle}>
        <div style={headerStyle}>
          <h2 style={headingStyle}>{mode === 'login' ? 'Welcome Back' : 'Create an Account'}</h2>
          <button onClick={onClose} style={closeButtonStyle}>×</button>
        </div>
        <p style={subheadingStyle}>
          {mode === 'login'
            ? 'Sign in to get to your saved trips.'
            : 'Create an account to start saving trips.'}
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
            {loading ? '…' : mode === 'login' ? 'Sign In →' : 'Create Account →'}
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
