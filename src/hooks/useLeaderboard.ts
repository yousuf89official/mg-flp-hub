import { useState, useEffect, useCallback } from 'react';
import { useDatabase } from '../contexts/DatabaseContext';
import { leaderboardRepository, LeaderboardEntry } from '../database/repositories/leaderboardRepository';

export type SortBy = 'points' | 'views' | 'engagement' | 'leads';

export function useLeaderboard(sortBy: SortBy = 'points') {
  const db = useDatabase();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await leaderboardRepository.getLeaderboard(db, sortBy);
      setEntries(data);
    } catch (e) {
      console.error('useLeaderboard error:', e);
    }
    setLoading(false);
  }, [db, sortBy]);

  useEffect(() => { refresh(); }, [refresh]);

  return { entries, loading, refresh };
}
