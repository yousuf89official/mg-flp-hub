import type { SQLiteDatabase } from 'expo-sqlite';

export interface NotificationRow {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string | null;
  read: number; // 0 or 1
  relatedId: string | null;
  createdAt: string;
}

export const notificationRepository = {
  async getByUser(db: SQLiteDatabase, userId: string): Promise<NotificationRow[]> {
    return db.getAllAsync<NotificationRow>('SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC', [userId]);
  },

  async getUnreadCount(db: SQLiteDatabase, userId: string): Promise<number> {
    const result = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM notifications WHERE userId = ? AND read = 0',
      [userId]
    );
    return result?.count ?? 0;
  },

  async markRead(db: SQLiteDatabase, notificationId: string): Promise<void> {
    await db.runAsync('UPDATE notifications SET read = 1 WHERE id = ?', [notificationId]);
  },

  async markAllRead(db: SQLiteDatabase, userId: string): Promise<void> {
    await db.runAsync('UPDATE notifications SET read = 1 WHERE userId = ?', [userId]);
  },

  async create(db: SQLiteDatabase, notification: Omit<NotificationRow, 'read' | 'createdAt'>): Promise<void> {
    await db.runAsync(
      `INSERT INTO notifications (id, userId, type, title, body, relatedId) VALUES (?, ?, ?, ?, ?, ?)`,
      [notification.id, notification.userId, notification.type, notification.title, notification.body, notification.relatedId]
    );
  },
};
