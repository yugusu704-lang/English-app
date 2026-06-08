import { getDatabase } from '../database/db';
import type { DailyStreak } from '../types';
import { getToday } from '../utils/dateHelper';

export async function recordStudySession(
  type: 'learn' | 'review',
  wordCount: number,
  correctCount: number,
  durationSeconds: number
): Promise<void> {
  const db = await getDatabase();
  const today = getToday();

  await db.runAsync(
    'INSERT INTO study_sessions (session_type, word_count, correct_count, duration_seconds, created_at) VALUES (?, ?, ?, ?, ?)',
    [type, wordCount, correctCount, durationSeconds, today]
  );

  const field = type === 'learn' ? 'learned_count' : 'reviewed_count';
  await db.runAsync(
    `INSERT INTO daily_streaks (date, ${field}, total_seconds) VALUES (?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET ${field} = ${field} + ?, total_seconds = total_seconds + ?`,
    [today, wordCount, durationSeconds, wordCount, durationSeconds]
  );
}

export async function getStreak(): Promise<number> {
  const db = await getDatabase();
  let streak = 0;
  const currentDate = new Date();

  while (true) {
    const dateStr = currentDate.toISOString().split('T')[0];
    const record = await db.getFirstAsync<DailyStreak>(
      'SELECT * FROM daily_streaks WHERE date = ?',
      [dateStr]
    );
    if (!record || (record.learned_count === 0 && record.reviewed_count === 0)) break;
    streak++;
    currentDate.setDate(currentDate.getDate() - 1);
  }
  return streak;
}

export async function getTodayStats(): Promise<{ learned: number; reviewed: number }> {
  const db = await getDatabase();
  const today = getToday();
  const record = await db.getFirstAsync<DailyStreak>(
    'SELECT * FROM daily_streaks WHERE date = ?',
    [today]
  );
  return {
    learned: record?.learned_count || 0,
    reviewed: record?.reviewed_count || 0,
  };
}

export async function getRecentStreaks(days: number = 30): Promise<DailyStreak[]> {
  const db = await getDatabase();
  return db.getAllAsync<DailyStreak>(
    'SELECT * FROM daily_streaks ORDER BY date DESC LIMIT ?',
    [days]
  );
}
