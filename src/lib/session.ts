export interface TripSession {
  tripId: string;
  token: string;
  expiresAt: number;
}

function key(slug: string) {
  return `trip_session_${slug}`;
}

export function getSession(slug: string): TripSession | null {
  try {
    const raw = localStorage.getItem(key(slug));
    if (!raw) return null;
    const session: TripSession = JSON.parse(raw);
    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(key(slug));
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function saveSession(slug: string, session: TripSession) {
  localStorage.setItem(key(slug), JSON.stringify(session));
}

export function clearSession(slug: string) {
  localStorage.removeItem(key(slug));
}
