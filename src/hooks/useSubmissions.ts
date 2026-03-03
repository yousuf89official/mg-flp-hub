import { useState, useEffect, useCallback } from 'react';
import { useDatabase } from '../contexts/DatabaseContext';
import { submissionRepository, SubmissionRow } from '../database/repositories/submissionRepository';
import { checkSubmissionAchievements, checkApprovalAchievements } from '../services/achievementService';

export function useSubmissions(flpId?: string, statusFilter: string = 'all') {
  const db = useDatabase();
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      if (flpId) {
        const data = await submissionRepository.getByFlp(db, flpId);
        setSubmissions(statusFilter === 'all' ? data : data.filter(s => s.status === statusFilter));
      } else {
        const data = await submissionRepository.getByStatus(db, statusFilter);
        setSubmissions(data);
      }
    } catch (e) {
      console.error('useSubmissions error:', e);
    }
    setLoading(false);
  }, [db, flpId, statusFilter]);

  useEffect(() => { refresh(); }, [refresh]);

  return { submissions, loading, refresh };
}

export function useSubmissionActions() {
  const db = useDatabase();

  const createSubmission = useCallback(async (data: {
    taskId?: string;
    flpId: string;
    flpName: string;
    title: string;
    caption: string;
    mediaUri?: string;
    socialUrl?: string;
  }) => {
    const id = `sub-${Date.now()}`;
    await submissionRepository.create(db, {
      id,
      taskId: data.taskId ?? null,
      flpId: data.flpId,
      flpName: data.flpName,
      title: data.title,
      caption: data.caption,
      mediaUri: data.mediaUri ?? null,
      socialUrl: data.socialUrl ?? null,
      status: 'pending',
      submittedAt: new Date().toISOString(),
    });
    // Check for submission milestones
    await checkSubmissionAchievements(db, data.flpId).catch(() => {});
    return id;
  }, [db]);

  const approveSubmission = useCallback(async (submissionId: string, reviewerId: string, feedback: string) => {
    const sub = await submissionRepository.getById(db, submissionId);
    await submissionRepository.approve(db, submissionId, reviewerId, feedback);
    // Check approval milestones for the FLP
    if (sub) await checkApprovalAchievements(db, sub.flpId).catch(() => {});
  }, [db]);

  const rejectSubmission = useCallback(async (submissionId: string, reviewerId: string, feedback: string) => {
    await submissionRepository.reject(db, submissionId, reviewerId, feedback);
  }, [db]);

  return { createSubmission, approveSubmission, rejectSubmission };
}

export function useSubmissionStats() {
  const db = useDatabase();
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 });

  const refresh = useCallback(async () => {
    const data = await submissionRepository.getCountByStatus(db);
    setCounts(data);
  }, [db]);

  useEffect(() => { refresh(); }, [refresh]);

  return { counts, refresh };
}
