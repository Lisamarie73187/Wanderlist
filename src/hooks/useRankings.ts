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

export const useRankings = (placeIds: string[]) => {
  const { user } = useAuth();
  const [rankings, setRankings] = useState<Record<string, Rank>>({});

  useEffect(() => {
    if (!user || placeIds.length === 0) return;
    let cancelled = false;

    supabase
      .from('place_rankings')
      .select('place_id, rank')
      .eq('user_id', user.id)
      .in('place_id', placeIds)
      .then(({ data }) => {
        if (cancelled || !data) return;
        const map: Record<string, Rank> = {};
        (data as RankingRow[]).forEach((row) => {
          map[row.place_id] = row.rank as Rank;
        });
        setRankings(map);
      });

    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, placeIds.join(',')]);

  const getRank = useCallback((placeId: string): Rank | null => {
    return rankings[placeId] ?? null;
  }, [rankings]);

  const setRank = useCallback((placeId: string, rank: Rank | null) => {
    if (!user) return;

    const prev = rankings;

    setRankings((current) => {
      const next = { ...current };
      if (rank === null) {
        delete next[placeId];
      } else {
        next[placeId] = rank;
      }
      return next;
    });

    if (rank === null) {
      supabase
        .from('place_rankings')
        .delete()
        .eq('place_id', placeId)
        .eq('user_id', user.id)
        .then(({ error }) => {
          if (error) setRankings(prev);
        });
    } else {
      supabase
        .from('place_rankings')
        .upsert({ place_id: placeId, user_id: user.id, rank })
        .then(({ error }) => {
          if (error) setRankings(prev);
        });
    }
  }, [user, rankings]);

  return { getRank, setRank, isLoggedIn: !!user };
};
