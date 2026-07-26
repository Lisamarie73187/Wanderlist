import { useRef, useState } from 'react';
import { supabase } from '../lib/supabase';

export interface Suggestion {
  id: string;
  category: string;
  name: string;
  address: string;
  coordinates: [number, number];
  reason?: string;
  description?: string;
  day?: number;
  website?: string;
  photoUrl?: string;
}

export interface ExploreCategory {
  label: string;
  query: string;
  photoUrl?: string;
}

const getToken = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token;
};

const postJson = async <T>(url: string, body: Record<string, unknown>): Promise<{ data?: T; error?: string }> => {
  const token = await getToken();
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) return { error: data.error ?? 'Request failed' };
  return { data };
};

export const useSuggestions = () => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latestRequestId = useRef(0);

  const [categories, setCategories] = useState<ExploreCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const latestCategoriesRequestId = useRef(0);

  const fetchSuggestions = async (tripId: string, options: { query: string; day?: number }) => {
    const requestId = ++latestRequestId.current;
    setLoading(true);
    setError(null);

    const { data, error: reqError } = await postJson<{ suggestions: Suggestion[] }>(
      '/api/suggestions/generate', { tripId, ...options },
    );
    if (requestId !== latestRequestId.current) return;

    if (reqError) {
      setError(reqError);
      setSuggestions([]);
    } else {
      setSuggestions(data?.suggestions ?? []);
    }
    setLoading(false);
  };

  const browseCategory = async (tripId: string, query: string, day?: number) => {
    const requestId = ++latestRequestId.current;
    setLoading(true);
    setError(null);

    const { data, error: reqError } = await postJson<{ suggestions: Suggestion[] }>(
      '/api/suggestions/category-search', { tripId, query, day },
    );
    if (requestId !== latestRequestId.current) return;

    if (reqError) {
      setError(reqError);
      setSuggestions([]);
    } else {
      setSuggestions(data?.suggestions ?? []);
    }
    setLoading(false);
  };

  const fetchCategories = async (tripId: string, day?: number) => {
    const requestId = ++latestCategoriesRequestId.current;
    setCategoriesLoading(true);

    const { data } = await postJson<{ categories: ExploreCategory[] }>(
      '/api/suggestions/categories', { tripId, day },
    );
    if (requestId !== latestCategoriesRequestId.current) return;

    setCategories(data?.categories ?? []);
    setCategoriesLoading(false);
  };

  const dismiss = (id: string) => {
    setSuggestions((prev) => prev.filter((s) => s.id !== id));
  };

  const reset = () => {
    setSuggestions([]);
    setError(null);
  };

  return {
    suggestions, loading, error, fetchSuggestions, browseCategory, dismiss, reset,
    categories, categoriesLoading, fetchCategories,
  };
};
