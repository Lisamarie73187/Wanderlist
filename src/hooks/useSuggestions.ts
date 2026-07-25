import { useRef, useState } from 'react';
import { supabase } from '../lib/supabase';

export interface Suggestion {
  id: string;
  source: 'google' | 'ridb';
  category: string;
  name: string;
  address: string;
  coordinates: [number, number];
  reason: string;
  day?: number;
  website?: string;
}

interface FetchOptions {
  category?: string;
  day?: number;
}

const getToken = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token;
};

export const useSuggestions = () => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latestRequestId = useRef(0);

  const fetchSuggestions = async (tripId: string, options: FetchOptions = {}) => {
    const requestId = ++latestRequestId.current;
    setLoading(true);
    setError(null);

    try {
      const token = await getToken();
      const res = await fetch('/api/suggestions/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ tripId, ...options }),
      });
      const data = await res.json();
      if (requestId !== latestRequestId.current) return;

      if (!res.ok) {
        setError(data.error ?? 'Failed to generate suggestions');
        setSuggestions([]);
        return;
      }

      setSuggestions(data.suggestions ?? []);
    } catch {
      if (requestId !== latestRequestId.current) return;
      setError('Failed to generate suggestions');
      setSuggestions([]);
    } finally {
      if (requestId === latestRequestId.current) setLoading(false);
    }
  };

  const dismiss = (id: string) => {
    setSuggestions((prev) => prev.filter((s) => s.id !== id));
  };

  const reset = () => {
    setSuggestions([]);
    setError(null);
  };

  return { suggestions, loading, error, fetchSuggestions, dismiss, reset };
};
