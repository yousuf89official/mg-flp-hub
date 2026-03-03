import type { SQLiteDatabase } from 'expo-sqlite';

export interface SubmissionRow {
  id: string;
  taskId: string | null;
  flpId: string;
  flpName: string;
  title: string;
  caption: string | null;
  mediaUri: string | null;
  socialUrl: string | null;
  status: 'pending' | 'approved' | 'rejected';
  feedback: string | null;
  reviewerId: string | null;
  views: number;
  engagement: number;
  leads: number;
  submittedAt: string;
  reviewedAt: string | null;
}

export const submissionRepository = {
  async getAll(db: SQLiteDatabase): Promise<SubmissionRow[]> {
    return db.getAllAsync<SubmissionRow>('SELECT * FROM submissions ORDER BY submittedAt DESC');
  },

  async getById(db: SQLiteDatabase, id: string): Promise<SubmissionRow | null> {
    return db.getFirstAsync<SubmissionRow>('SELECT * FROM submissions WHERE id = ?', [id]);
  },

  async getByFlp(db: SQLiteDatabase, flpId: string): Promise<SubmissionRow[]> {
    return db.getAllAsync<SubmissionRow>('SELECT * FROM submissions WHERE flpId = ? ORDER BY submittedAt DESC', [flpId]);
  },

  async getByStatus(db: SQLiteDatabase, status: string): Promise<SubmissionRow[]> {
    if (status === 'all') return this.getAll(db);
    return db.getAllAsync<SubmissionRow>('SELECT * FROM submissions WHERE status = ? ORDER BY submittedAt DESC', [status]);
  },

  async getPending(db: SQLiteDatabase): Promise<SubmissionRow[]> {
    return db.getAllAsync<SubmissionRow>("SELECT * FROM submissions WHERE status = 'pending' ORDER BY submittedAt DESC");
  },

  async create(db: SQLiteDatabase, submission: Omit<SubmissionRow, 'views' | 'engagement' | 'leads' | 'reviewedAt' | 'feedback' | 'reviewerId'>): Promise<void> {
    await db.runAsync(
      `INSERT INTO submissions (id, taskId, flpId, flpName, title, caption, mediaUri, socialUrl, status, submittedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [submission.id, submission.taskId, submission.flpId, submission.flpName, submission.title, submission.caption, submission.mediaUri, submission.socialUrl, submission.status, submission.submittedAt]
    );
  },

  async approve(db: SQLiteDatabase, submissionId: string, reviewerId: string, feedback: string): Promise<void> {
    await db.runAsync(
      `UPDATE submissions SET status = 'approved', feedback = ?, reviewerId = ?, reviewedAt = datetime('now') WHERE id = ?`,
      [feedback, reviewerId, submissionId]
    );
  },

  async reject(db: SQLiteDatabase, submissionId: string, reviewerId: string, feedback: string): Promise<void> {
    await db.runAsync(
      `UPDATE submissions SET status = 'rejected', feedback = ?, reviewerId = ?, reviewedAt = datetime('now') WHERE id = ?`,
      [feedback, reviewerId, submissionId]
    );
  },

  async getCountByStatus(db: SQLiteDatabase): Promise<{ pending: number; approved: number; rejected: number }> {
    const result = await db.getAllAsync<{ status: string; count: number }>(
      'SELECT status, COUNT(*) as count FROM submissions GROUP BY status'
    );
    const counts = { pending: 0, approved: 0, rejected: 0 };
    for (const r of result) {
      if (r.status in counts) (counts as any)[r.status] = r.count;
    }
    return counts;
  },

  async getFlpStats(db: SQLiteDatabase, flpId: string): Promise<{ total: number; approved: number; totalViews: number; totalEngagement: number; totalLeads: number }> {
    const result = await db.getFirstAsync<{ total: number; approved: number; totalViews: number; totalEngagement: number; totalLeads: number }>(
      `SELECT COUNT(*) as total, SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved, SUM(views) as totalViews, SUM(engagement) as totalEngagement, SUM(leads) as totalLeads FROM submissions WHERE flpId = ?`,
      [flpId]
    );
    return result ?? { total: 0, approved: 0, totalViews: 0, totalEngagement: 0, totalLeads: 0 };
  },
};
