import { useState, useEffect, useCallback } from 'react';
import { useDatabase } from '../contexts/DatabaseContext';
import { notificationRepository, NotificationRow } from '../database/repositories/notificationRepository';

export function useNotifications(userId?: string) {
  const db = useDatabase();
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!userId) { setNotifications([]); setUnreadCount(0); setLoading(false); return; }
    setLoading(true);
    try {
      const [data, count] = await Promise.all([
        notificationRepository.getByUser(db, userId),
        notificationRepository.getUnreadCount(db, userId),
      ]);
      setNotifications(data);
      setUnreadCount(count);
    } catch (e) {
      console.error('useNotifications error:', e);
    }
    setLoading(false);
  }, [db, userId]);

  useEffect(() => { refresh(); }, [refresh]);

  const markRead = useCallback(async (id: string) => {
    await notificationRepository.markRead(db, id);
    await refresh();
  }, [db, refresh]);

  const markAllRead = useCallback(async () => {
    if (!userId) return;
    await notificationRepository.markAllRead(db, userId);
    await refresh();
  }, [db, userId, refresh]);

  return { notifications, unreadCount, loading, refresh, markRead, markAllRead };
}
