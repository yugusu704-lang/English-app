import type { Word, ConfidenceLevel } from '../types';
import { getToday, addDays } from '../utils/dateHelper';

function getCurrentInterval(word: Word): number {
  if (!word.next_review_at) return 1;
  const today = getToday();
  const created = word.created_at;
  const lastReviewed = word.last_reviewed_at || created;
  const days = Math.max(1, Math.round(
    (new Date(word.next_review_at).getTime() - new Date(lastReviewed).getTime()) / (1000 * 60 * 60 * 24)
  ));
  return days;
}

export function calculateNextReview(
  word: Word,
  confidence: ConfidenceLevel
): { nextReviewDate: string; newMasteryLevel: number } {
  let intervalDays: number;
  let newMastery: number;

  if (confidence === 'forgot') {
    intervalDays = 1;
    newMastery = 1;
  } else if (confidence === 'fuzzy') {
    intervalDays = Math.max(1, Math.round(getCurrentInterval(word) * 1.5));
    newMastery = 1;
  } else {
    intervalDays = Math.max(1, getCurrentInterval(word) * 2);
    newMastery = intervalDays >= 30 ? 2 : 1;
  }

  return {
    nextReviewDate: addDays(getToday(), intervalDays),
    newMasteryLevel: newMastery,
  };
}
