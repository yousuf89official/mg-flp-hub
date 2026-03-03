import { useState, useEffect, useCallback } from 'react';
import { useDatabase } from '../contexts/DatabaseContext';
import { taskRepository, TaskRow, ChecklistItemRow } from '../database/repositories/taskRepository';

export function useTasks(userId?: string, statusFilter: string = 'all') {
  const db = useDatabase();
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      if (userId) {
        const data = await taskRepository.getByUserAndStatus(db, userId, statusFilter);
        setTasks(data);
      } else {
        const data = statusFilter === 'all' ? await taskRepository.getAll(db) : await taskRepository.getByStatus(db, statusFilter);
        setTasks(data);
      }
    } catch (e) {
      console.error('useTasks error:', e);
    }
    setLoading(false);
  }, [db, userId, statusFilter]);

  useEffect(() => { refresh(); }, [refresh]);

  return { tasks, loading, refresh };
}

export function useTaskChecklist(taskId: string | null) {
  const db = useDatabase();
  const [items, setItems] = useState<ChecklistItemRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!taskId) { setItems([]); setLoading(false); return; }
    setLoading(true);
    const data = await taskRepository.getChecklist(db, taskId);
    setItems(data);
    setLoading(false);
  }, [db, taskId]);

  useEffect(() => { refresh(); }, [refresh]);

  const toggleItem = useCallback(async (itemId: string) => {
    await taskRepository.toggleChecklistItem(db, itemId);
    await refresh();
  }, [db, refresh]);

  const done = items.filter(i => i.done).length;
  const total = items.length;

  return { items, loading, refresh, toggleItem, done, total };
}

export function useTaskActions() {
  const db = useDatabase();

  const startTask = useCallback(async (taskId: string) => {
    await taskRepository.updateStatus(db, taskId, 'in_progress');
  }, [db]);

  const submitTask = useCallback(async (taskId: string) => {
    await taskRepository.updateStatus(db, taskId, 'submitted');
  }, [db]);

  return { startTask, submitTask };
}
