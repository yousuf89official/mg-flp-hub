import type { SQLiteDatabase } from 'expo-sqlite';

export interface ContentTemplateRow {
  id: string;
  title: string;
  description: string;
  pillar: 'connection' | 'purpose' | 'culture';
  funnelStage: 'awareness' | 'consideration' | 'purchase';
  format: 'video' | 'image' | 'carousel';
  campaign: string | null;
  thumbnail: string | null;
  doList: string; // JSON array string
  dontList: string; // JSON array string
  createdAt: string;
}

export const contentRepository = {
  async getAll(db: SQLiteDatabase): Promise<ContentTemplateRow[]> {
    return db.getAllAsync<ContentTemplateRow>('SELECT * FROM content_templates ORDER BY createdAt DESC');
  },

  async getById(db: SQLiteDatabase, id: string): Promise<ContentTemplateRow | null> {
    return db.getFirstAsync<ContentTemplateRow>('SELECT * FROM content_templates WHERE id = ?', [id]);
  },

  async getByFilters(db: SQLiteDatabase, pillar?: string, funnelStage?: string, search?: string): Promise<ContentTemplateRow[]> {
    let sql = 'SELECT * FROM content_templates WHERE 1=1';
    const params: any[] = [];

    if (pillar && pillar !== 'all') {
      sql += ' AND pillar = ?';
      params.push(pillar);
    }
    if (funnelStage && funnelStage !== 'all') {
      sql += ' AND funnelStage = ?';
      params.push(funnelStage);
    }
    if (search) {
      sql += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY createdAt DESC';
    return db.getAllAsync<ContentTemplateRow>(sql, params);
  },
};
