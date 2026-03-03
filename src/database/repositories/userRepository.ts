import type { SQLiteDatabase } from 'expo-sqlite';

export interface UserRow {
  id: string;
  name: string;
  email: string;
  role: 'flp' | 'dealer' | 'hq' | 'creator';
  dealerName: string;
  region: string;
  avatarUrl: string | null;
  points: number;
  rank: number;
  createdAt: string;
}

export const userRepository = {
  async getByEmail(db: SQLiteDatabase, email: string): Promise<UserRow | null> {
    return db.getFirstAsync<UserRow>('SELECT * FROM users WHERE email = ?', [email]);
  },

  async getById(db: SQLiteDatabase, id: string): Promise<UserRow | null> {
    return db.getFirstAsync<UserRow>('SELECT * FROM users WHERE id = ?', [id]);
  },

  async getAll(db: SQLiteDatabase): Promise<UserRow[]> {
    return db.getAllAsync<UserRow>('SELECT * FROM users ORDER BY name');
  },

  async getByRole(db: SQLiteDatabase, role: string): Promise<UserRow[]> {
    return db.getAllAsync<UserRow>('SELECT * FROM users WHERE role = ? ORDER BY name', [role]);
  },

  async getAllFlps(db: SQLiteDatabase): Promise<UserRow[]> {
    return db.getAllAsync<UserRow>('SELECT * FROM users WHERE role = ? ORDER BY points DESC', ['flp']);
  },

  async updatePoints(db: SQLiteDatabase, userId: string, points: number): Promise<void> {
    await db.runAsync('UPDATE users SET points = ? WHERE id = ?', [points, userId]);
  },

  async addPoints(db: SQLiteDatabase, userId: string, amount: number): Promise<void> {
    await db.runAsync('UPDATE users SET points = points + ? WHERE id = ?', [amount, userId]);
  },

  async recalculateRanks(db: SQLiteDatabase): Promise<void> {
    const flps = await db.getAllAsync<{ id: string }>('SELECT id FROM users WHERE role = ? ORDER BY points DESC', ['flp']);
    for (let i = 0; i < flps.length; i++) {
      await db.runAsync('UPDATE users SET rank = ? WHERE id = ?', [i + 1, flps[i].id]);
    }
  },
};
