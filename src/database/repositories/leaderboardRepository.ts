import type { SQLiteDatabase } from 'expo-sqlite';

export interface LeaderboardEntry {
  id: string;
  name: string;
  email: string;
  dealerName: string;
  region: string;
  points: number;
  rank: number;
  totalSubmissions: number;
  approvedSubmissions: number;
  totalViews: number;
  totalEngagement: number;
  totalLeads: number;
  avgViews: number;
  avgEngagement: number;
}

export const leaderboardRepository = {
  async getLeaderboard(db: SQLiteDatabase, sortBy: string = 'points'): Promise<LeaderboardEntry[]> {
    const query = `
      SELECT
        u.id, u.name, u.email, u.dealerName, u.region, u.points, u.rank,
        COALESCE(COUNT(s.id), 0) as totalSubmissions,
        COALESCE(SUM(CASE WHEN s.status = 'approved' THEN 1 ELSE 0 END), 0) as approvedSubmissions,
        COALESCE(SUM(s.views), 0) as totalViews,
        COALESCE(SUM(s.engagement), 0) as totalEngagement,
        COALESCE(SUM(s.leads), 0) as totalLeads,
        CASE WHEN COUNT(s.id) > 0 THEN COALESCE(SUM(s.views), 0) / COUNT(s.id) ELSE 0 END as avgViews,
        CASE WHEN COUNT(s.id) > 0 THEN COALESCE(SUM(s.engagement), 0) / COUNT(s.id) ELSE 0 END as avgEngagement
      FROM users u
      LEFT JOIN submissions s ON u.id = s.flpId
      WHERE u.role = 'flp'
      GROUP BY u.id
      ORDER BY ${sortBy === 'views' ? 'totalViews' : sortBy === 'engagement' ? 'totalEngagement' : sortBy === 'leads' ? 'totalLeads' : 'u.points'} DESC
    `;
    return db.getAllAsync<LeaderboardEntry>(query);
  },

  async getUserRank(db: SQLiteDatabase, userId: string): Promise<number> {
    const result = await db.getFirstAsync<{ rank: number }>(
      'SELECT rank FROM users WHERE id = ?',
      [userId]
    );
    return result?.rank ?? 0;
  },
};
