import type { CollaboratorsPanelProps } from './types';
import { useCollaboratorsPanel } from './useCollaboratorsPanel';
import {
  backdropStyle, panelStyle, headerStyle, headingStyle, closeButtonStyle,
  subtitleStyle, formStyle, inputStyle, getInviteButtonStyle,
  errorStyle, successStyle, emptyStyle, collaboratorListStyle,
  collaboratorRowStyle, collaboratorEmailStyle, getRemoveButtonStyle,
} from './styles';

export function CollaboratorsPanel({ tripId, onClose }: CollaboratorsPanelProps) {
  const {
    collaborators, email, loading, removing, error, success,
    handleInvite, handleRemove, handleEmailChange,
  } = useCollaboratorsPanel(tripId);

  return (
    <div onClick={onClose} style={backdropStyle}>
      <div onClick={(e) => e.stopPropagation()} style={panelStyle}>
        <div style={headerStyle}>
          <h2 style={headingStyle}>👥 Collaborators</h2>
          <button onClick={onClose} style={closeButtonStyle}>×</button>
        </div>

        <p style={subtitleStyle}>
          Invite people to edit this trip. If they don't have an account yet, we'll email them an
          invitation to create one.
        </p>

        <form onSubmit={handleInvite} style={formStyle}>
          <input
            type="email"
            placeholder="friend@example.com"
            value={email}
            onChange={(e) => handleEmailChange(e.target.value)}
            required
            style={inputStyle}
          />
          <button
            type="submit"
            disabled={loading || !email.trim()}
            style={getInviteButtonStyle(loading || !email.trim())}
          >
            {loading ? '…' : 'Invite'}
          </button>
        </form>

        {error && <p style={errorStyle}>{error}</p>}
        {success && <p style={successStyle}>{success}</p>}

        {collaborators.length === 0 ? (
          <p style={emptyStyle}>No collaborators yet</p>
        ) : (
          <div style={collaboratorListStyle}>
            {collaborators.map((c) => (
              <div key={c.user_id} style={collaboratorRowStyle}>
                <span style={collaboratorEmailStyle}>{c.email}</span>
                <button
                  onClick={() => handleRemove(c.user_id)}
                  disabled={removing === c.user_id}
                  style={getRemoveButtonStyle(removing === c.user_id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
