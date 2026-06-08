export interface WordBook {
  id: number;
  name: string;
  created_at: string;
  word_count: number;
}

export interface Word {
  id: number;
  book_id: number;
  english: string;
  chinese: string;
  example: string;
  phonetic: string;
  mastery_level: number; // 0=新词 1=学习中 2=已掌握
  correct_count: number;
  wrong_count: number;
  next_review_at: string | null;
  last_reviewed_at: string | null;
  created_at: string;
}

export interface StudySession {
  id: number;
  session_type: 'learn' | 'review';
  word_count: number;
  correct_count: number;
  duration_seconds: number;
  created_at: string;
}

export interface DailyStreak {
  id: number;
  date: string; // "2026-06-08"
  learned_count: number;
  reviewed_count: number;
  total_seconds: number;
}

export type ConfidenceLevel = 'sure' | 'fuzzy' | 'forgot';
