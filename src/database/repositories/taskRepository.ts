import type { SQLiteDatabase } from 'expo-sqlite';

export interface TaskRow {
  id: string;
  title: string;
  description: string;
  pillar: 'connection' | 'purpose' | 'culture';
  funnelStage: 'awareness' | 'consideration' | 'purchase';
  priority: 'high' | 'medium' | 'low';
  status: 'assigned' | 'in_progress' | 'submitted' | 'approved' | 'rejected';
  assignedTo: string | null;
  points: number;
  deadline: string | null;
  createdAt: string;
}

export interface ChecklistItemRow {
  id: string;
  taskId: string;
  label: string;
  done: number; // 0 or 1
  sortOrder: number;
}

export const taskRepository = {
  async getAll(db: SQLiteDatabase): Promise<TaskRow[]> {
    return db.getAllAsync<TaskRow>('SELECT * FROM tasks ORDER BY deadline ASC');
  },

  async getById(db: SQLiteDatabase, id: string): Promise<TaskRow | null> {
    return db.getFirstAsync<TaskRow>('SELECT * FROM tasks WHERE id = ?', [id]);
  },

  async getByUser(db: SQLiteDatabase, userId: string): Promise<TaskRow[]> {
    return db.getAllAsync<TaskRow>('SELECT * FROM tasks WHERE assignedTo = ? ORDER BY deadline ASC', [userId]);
  },

  async getByStatus(db: SQLiteDatabase, status: string): Promise<TaskRow[]> {
    return db.getAllAsync<TaskRow>('SELECT * FROM tasks WHERE status = ? ORDER BY deadline ASC', [status]);
  },

  async getByUserAndStatus(db: SQLiteDatabase, userId: string, status: string): Promise<TaskRow[]> {
    if (status === 'all') return this.getByUser(db, userId);
    return db.getAllAsync<TaskRow>('SELECT * FROM tasks WHERE assignedTo = ? AND status = ? ORDER BY deadline ASC', [userId, status]);
  },

  async updateStatus(db: SQLiteDatabase, taskId: string, status: string): Promise<void> {
    await db.runAsync('UPDATE tasks SET status = ? WHERE id = ?', [status, taskId]);
  },

  async getChecklist(db: SQLiteDatabase, taskId: string): Promise<ChecklistItemRow[]> {
    return db.getAllAsync<ChecklistItemRow>('SELECT * FROM task_checklist_items WHERE taskId = ? ORDER BY sortOrder', [taskId]);
  },

  async toggleChecklistItem(db: SQLiteDatabase, itemId: string): Promise<void> {
    await db.runAsync('UPDATE task_checklist_items SET done = CASE WHEN done = 0 THEN 1 ELSE 0 END WHERE id = ?', [itemId]);
  },

  async getChecklistProgress(db: SQLiteDatabase, taskId: string): Promise<{ done: number; total: number }> {
    const result = await db.getFirstAsync<{ done: number; total: number }>(
      'SELECT SUM(done) as done, COUNT(*) as total FROM task_checklist_items WHERE taskId = ?',
      [taskId]
    );
    return result ?? { done: 0, total: 0 };
  },

  async getActiveCount(db: SQLiteDatabase, userId: string): Promise<number> {
    const result = await db.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) as count FROM tasks WHERE assignedTo = ? AND status NOT IN ('approved')",
      [userId]
    );
    return result?.count ?? 0;
  },
};
