import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

export type Rank = 1 | 2 | 3;

export const RANK_LABELS: Record<Rank, string> = {
  1: "Let's do it",
  2: 'Like it',
  3: 'Maybe next time',
};

interface RankingRow {
  place_id: string;
  rank: number;
}

export function useRankings(tripId: string) {
  const { user } = useAuth();
  const [rankings, setRankings] = useState<Record<string, Rank>>({});

  // Load all rankings for this trip's places for the current user
  useEffect(() => {
    if (!user || !tripId) return;

    supabase
      .from('place_rankings')
      .select('place_id, rank')
      .eq('user_id', user.id)
      .then(({ data }) => {
        if (!data) return;
        const map: Record<string, Rank> = {};
        (data as RankingRow[]).forEach((row) => {
          map[row.place_id] = row.rank as Rank;
        });
        setRankings(map);
      });
  }, [user, tripId]);

  const getRank = useCallback((placeId: string): Rank | null => {
    return rankings[placeId] ?? null;
  }, [rankings]);

  const setRank = useCallback((placeId: string, rank: Rank | null) => {
    if (!user) return;

    // Optimistic update
    setRankings((prev) => {
      const next = { ...prev };
      if (rank === null) {
        delete next[placeId];
      } else {
        next[placeId] = rank;
      }
      return next;
    });

    // Persist to Supabase
    if (rank === null) {
      supabase
        .from('place_rankings')
        .delete()
        .eq('place_id', placeId)
        .eq('user_id', user.id);
    } else {
      supabase
        .from('place_rankings')
        .upsert({ place_id: placeId, user_id: user.id, rank });
    }
  }, [user]);

  return { getRank, setRank, isLoggedIn: !!user };
}
