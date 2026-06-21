import { useState, useCallback } from 'react';
import { getSession, saveSession, clearSession, type TripSession } from '../lib/session';

interface UseEditSessionResult {
  isEditMode: boolean;
  login: (session: TripSession) => void;
  logout: () => void;
}

export function useEditSession(slug: string): UseEditSessionResult {
  const [isEditMode, setIsEditMode] = useState(() => getSession(slug) !== null);

  const login = useCallback((session: TripSession) => {
    saveSession(slug, session);
    setIsEditMode(true);
  }, [slug]);

  const logout = useCallback(() => {
    clearSession(slug);
    setIsEditMode(false);
  }, [slug]);

  return { isEditMode, login, logout };
}
