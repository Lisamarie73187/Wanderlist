import { useInvitePage } from '../hooks/useInvitePage';

const labelStyle: React.CSSProperties = {
  fontSize: '13px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px',
};

const inputStyle: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box',
  padding: '12px 14px', borderRadius: '10px',
  border: '2px solid #e5e7eb', fontSize: '15px', outline: 'none',
};

const shellStyle: React.CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
  fontFamily: 'system-ui, -apple-system, sans-serif',
  padding: '20px',
};

const cardStyle: React.CSSProperties = {
  background: '#fff',
  borderRadius: '20px',
  padding: '48px 40px',
  width: '100%',
  maxWidth: '440px',
  boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
};

export function InvitePage() {
  const {
    status, email, password, setPassword,
    confirm, setConfirm, error, saving,
    handleSubmit,
  } = useInvitePage();

  if (status === 'checking') {
    return (
      <div style={shellStyle}>
        <div style={{ ...cardStyle, textAlign: 'center', color: '#6b7280' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>🗺</div>
          <p>Checking your invitation…</p>
        </div>
      </div>
    );
  }

  if (status === 'invalid') {
    return (
      <div style={shellStyle}>
        <div style={{ ...cardStyle, textAlign: 'center', color: '#6b7280' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>🤔</div>
          <p style={{ fontWeight: '600', color: '#1e1b4b' }}>This invitation link isn't valid</p>
          <p style={{ fontSize: '14px' }}>It may have expired or already been used. Ask for a new invite.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={shellStyle}>
      <div style={cardStyle}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🗺</div>
          <h1 style={{ margin: '0 0 8px', fontSize: '30px', fontWeight: '800', color: '#1e1b4b' }}>
            You're invited
          </h1>
          <p style={{ margin: 0, color: '#6b7280', fontSize: '15px' }}>
            Set a password for {email} to get started.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <label style={{ display: 'block', marginBottom: '16px' }}>
            <span style={labelStyle}>Password</span>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
              required
              style={inputStyle}
            />
          </label>

          <label style={{ display: 'block', marginBottom: '24px' }}>
            <span style={labelStyle}>Confirm password</span>
            <input
              type="password"
              placeholder="••••••••"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              style={inputStyle}
            />
          </label>

          {error && (
            <p style={{ margin: '-8px 0 16px', fontSize: '13px', color: '#ef4444' }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={saving || !password || !confirm}
            style={{
              width: '100%', padding: '14px',
              borderRadius: '12px', border: 'none',
              background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
              color: '#fff', fontSize: '16px', fontWeight: '700',
              cursor: 'pointer', opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? '…' : 'Create Account →'}
          </button>
        </form>
      </div>
    </div>
  );
}
