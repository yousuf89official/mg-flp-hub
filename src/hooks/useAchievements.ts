import { useState, useEffect, useCallback } from 'react';
import { useDatabase } from '../contexts/DatabaseContext';
import { achievementRepository, AchievementRow } from '../database/repositories/achievementRepository';

export function useAchievements(userId?: string) {
  const db = useDatabase();
  const [achievements, setAchievements] = useState<AchievementRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!userId) { setAchievements([]); setLoading(false); return; }
    setLoading(true);
    try {
      const data = await achievementRepository.getByUser(db, userId);
      setAchievements(data);
    } catch (e) {
      console.error('useAchievements error:', e);
    }
    setLoading(false);
  }, [db, userId]);

  useEffect(() => { refresh(); }, [refresh]);

  return { achievements, loading, refresh };
}
