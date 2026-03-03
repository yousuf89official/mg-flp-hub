import type { SQLiteDatabase } from 'expo-sqlite';
import { achievementRepository } from '../database/repositories/achievementRepository';
import { notificationRepository } from '../database/repositories/notificationRepository';
import { userRepository } from '../database/repositories/userRepository';
import { submissionRepository } from '../database/repositories/submissionRepository';
import { trainingRepository } from '../database/repositories/trainingRepository';

interface AchievementDef {
  type: string;
  title: string;
  description: string;
  icon: string;
  points: number;
}

const ACHIEVEMENTS: AchievementDef[] = [
  { type: 'first_post', title: 'First Post', description: 'Submit your first content', icon: '🎉', points: 50 },
  { type: 'on_fire', title: 'On Fire', description: '3 submissions approved in a row', icon: '🔥', points: 150 },
  { type: 'perfect_score', title: 'Perfect Score', description: '100% task completion', icon: '💯', points: 200 },
  { type: 'top_performer', title: 'Top Performer', description: 'Reach top 3 on leaderboard', icon: '🏆', points: 300 },
  { type: 'content_machine', title: 'Content Machine', description: '10 submissions created', icon: '⚡', points: 250 },
  { type: 'trendsetter', title: 'Trendsetter', description: 'Get 1000+ views on a post', icon: '📈', points: 200 },
  { type: 'mg_ambassador', title: 'MG Ambassador', description: 'Complete all training modules', icon: '🌟', points: 500 },
  { type: 'five_approved', title: 'Rising Star', description: '5 approved submissions', icon: '⭐', points: 100 },
];

function getDef(type: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find(a => a.type === type);
}

async function grantAchievement(
  db: SQLiteDatabase,
  userId: string,
  type: string
): Promise<AchievementDef | null> {
  const has = await achievementRepository.hasAchievement(db, userId, type);
  if (has) return null;

  const def = getDef(type);
  if (!def) return null;

  const id = `ach-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  await achievementRepository.create(db, {
    id,
    userId,
    type: def.type,
    title: def.title,
    description: def.description,
    icon: def.icon,
    pointsAwarded: def.points,
    unlockedAt: new Date().toISOString(),
  });

  // Award bonus points
  await userRepository.addPoints(db, userId, def.points);
  await userRepository.recalculateRanks(db);

  // Create notification
  await notificationRepository.create(db, {
    id: `notif-ach-${Date.now()}`,
    userId,
    type: 'achievement',
    title: `${def.icon} Achievement Unlocked!`,
    body: `${def.title} — ${def.description}. +${def.points} bonus points!`,
    relatedId: id,
  });

  return def;
}

/**
 * Check and grant achievements after a submission is created.
 * Call this after submissionRepository.create().
 */
export async function checkSubmissionAchievements(
  db: SQLiteDatabase,
  userId: string
): Promise<AchievementDef[]> {
  const earned: AchievementDef[] = [];

  const stats = await submissionRepository.getFlpStats(db, userId);

  // First Post
  if (stats.total >= 1) {
    const a = await grantAchievement(db, userId, 'first_post');
    if (a) earned.push(a);
  }

  // Content Machine (10 submissions)
  if (stats.total >= 10) {
    const a = await grantAchievement(db, userId, 'content_machine');
    if (a) earned.push(a);
  }

  return earned;
}

/**
 * Check and grant achievements after a submission is approved.
 * Call this after submissionRepository.approve().
 */
export async function checkApprovalAchievements(
  db: SQLiteDatabase,
  flpId: string
): Promise<AchievementDef[]> {
  const earned: AchievementDef[] = [];

  const stats = await submissionRepository.getFlpStats(db, flpId);

  // Rising Star (5 approved)
  if (stats.approved >= 5) {
    const a = await grantAchievement(db, flpId, 'five_approved');
    if (a) earned.push(a);
  }

  // On Fire (3 approved in a row — check last 3 submissions)
  const recent = await db.getAllAsync<{ status: string }>(
    'SELECT status FROM submissions WHERE flpId = ? ORDER BY submittedAt DESC LIMIT 3',
    [flpId]
  );
  if (recent.length >= 3 && recent.every(s => s.status === 'approved')) {
    const a = await grantAchievement(db, flpId, 'on_fire');
    if (a) earned.push(a);
  }

  // Trendsetter (1000+ views)
  if (stats.totalViews >= 1000) {
    const a = await grantAchievement(db, flpId, 'trendsetter');
    if (a) earned.push(a);
  }

  // Top Performer (rank 1-3)
  const user = await userRepository.getById(db, flpId);
  if (user && user.rank <= 3) {
    const a = await grantAchievement(db, flpId, 'top_performer');
    if (a) earned.push(a);
  }

  return earned;
}

/**
 * Check training completion achievement.
 * Call this after trainingRepository.completeModule().
 */
export async function checkTrainingAchievements(
  db: SQLiteDatabase,
  userId: string
): Promise<AchievementDef[]> {
  const earned: AchievementDef[] = [];

  const completed = await trainingRepository.getCompletedCount(db, userId);
  const total = await trainingRepository.getTotalCount(db);

  if (total > 0 && completed >= total) {
    const a = await grantAchievement(db, userId, 'mg_ambassador');
    if (a) earned.push(a);
  }

  return earned;
}

/**
 * Check task completion achievement.
 * Call this when all tasks for a user are done.
 */
export async function checkTaskAchievements(
  db: SQLiteDatabase,
  userId: string
): Promise<AchievementDef[]> {
  const earned: AchievementDef[] = [];

  const result = await db.getFirstAsync<{ total: number; completed: number }>(
    `SELECT COUNT(*) as total, SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed FROM tasks WHERE assignedTo = ?`,
    [userId]
  );

  if (result && result.total > 0 && result.completed >= result.total) {
    const a = await grantAchievement(db, userId, 'perfect_score');
    if (a) earned.push(a);
  }

  return earned;
}

export const achievementService = {
  checkSubmissionAchievements,
  checkApprovalAchievements,
  checkTrainingAchievements,
  checkTaskAchievements,
};
