import type { SQLiteDatabase } from 'expo-sqlite';

export interface TrainingModuleRow {
  id: string;
  title: string;
  description: string;
  category: string;
  content: string;
  duration: number;
  sortOrder: number;
}

export interface TrainingProgressRow {
  id: string;
  userId: string;
  moduleId: string;
  completed: number;
  completedAt: string | null;
}

export interface TrainingModuleWithProgress extends TrainingModuleRow {
  completed: boolean;
  completedAt: string | null;
}

export const trainingRepository = {
  async getAllModules(db: SQLiteDatabase): Promise<TrainingModuleRow[]> {
    return db.getAllAsync<TrainingModuleRow>('SELECT * FROM training_modules ORDER BY sortOrder');
  },

  async getModuleById(db: SQLiteDatabase, id: string): Promise<TrainingModuleRow | null> {
    return db.getFirstAsync<TrainingModuleRow>('SELECT * FROM training_modules WHERE id = ?', [id]);
  },

  async getModulesWithProgress(db: SQLiteDatabase, userId: string): Promise<TrainingModuleWithProgress[]> {
    return db.getAllAsync<TrainingModuleWithProgress>(
      `SELECT tm.*, COALESCE(tp.completed, 0) as completed, tp.completedAt
       FROM training_modules tm
       LEFT JOIN training_progress tp ON tm.id = tp.moduleId AND tp.userId = ?
       ORDER BY tm.sortOrder`,
      [userId]
    );
  },

  async completeModule(db: SQLiteDatabase, userId: string, moduleId: string): Promise<void> {
    const id = `tp-${Date.now()}`;
    await db.runAsync(
      `INSERT OR REPLACE INTO training_progress (id, userId, moduleId, completed, completedAt) VALUES (?, ?, ?, 1, datetime('now'))`,
      [id, userId, moduleId]
    );
  },

  async getCompletedCount(db: SQLiteDatabase, userId: string): Promise<number> {
    const result = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM training_progress WHERE userId = ? AND completed = 1',
      [userId]
    );
    return result?.count ?? 0;
  },

  async getTotalCount(db: SQLiteDatabase): Promise<number> {
    const result = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM training_modules'
    );
    return result?.count ?? 0;
  },
};
