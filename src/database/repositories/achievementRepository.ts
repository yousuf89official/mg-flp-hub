import type { SQLiteDatabase } from 'expo-sqlite';

export interface AchievementRow {
  id: string;
  userId: string;
  type: string;
  title: string;
  description: string | null;
  icon: string | null;
  pointsAwarded: number;
  unlockedAt: string;
}

export const achievementRepository = {
  async getByUser(db: SQLiteDatabase, userId: string): Promise<AchievementRow[]> {
    return db.getAllAsync<AchievementRow>('SELECT * FROM achievements WHERE userId = ? ORDER BY unlockedAt DESC', [userId]);
  },

  async hasAchievement(db: SQLiteDatabase, userId: string, type: string): Promise<boolean> {
    const result = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM achievements WHERE userId = ? AND type = ?',
      [userId, type]
    );
    return (result?.count ?? 0) > 0;
  },

  async create(db: SQLiteDatabase, achievement: AchievementRow): Promise<void> {
    await db.runAsync(
      `INSERT INTO achievements (id, userId, type, title, description, icon, pointsAwarded) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [achievement.id, achievement.userId, achievement.type, achievement.title, achievement.description, achievement.icon, achievement.pointsAwarded]
    );
  },

  async getCount(db: SQLiteDatabase, userId: string): Promise<number> {
    const result = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM achievements WHERE userId = ?',
      [userId]
    );
    return result?.count ?? 0;
  },
};
