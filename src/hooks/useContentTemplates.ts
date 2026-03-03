import { useState, useEffect, useCallback } from 'react';
import { useDatabase } from '../contexts/DatabaseContext';
import { contentRepository, ContentTemplateRow } from '../database/repositories/contentRepository';

export function useContentTemplates(pillar?: string, funnelStage?: string, search?: string) {
  const db = useDatabase();
  const [templates, setTemplates] = useState<ContentTemplateRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await contentRepository.getByFilters(db, pillar, funnelStage, search);
      setTemplates(data);
    } catch (e) {
      console.error('useContentTemplates error:', e);
    }
    setLoading(false);
  }, [db, pillar, funnelStage, search]);

  useEffect(() => { refresh(); }, [refresh]);

  return { templates, loading, refresh };
}
