import { getDatabase } from '../database/db';
import type { Word, WordBook } from '../types';
import { getToday } from '../utils/dateHelper';

export async function createBook(name: string): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO word_books (name, created_at) VALUES (?, ?)',
    [name, getToday()]
  );
  return result.lastInsertRowId;
}

export async function getBooks(): Promise<WordBook[]> {
  const db = await getDatabase();
  return db.getAllAsync<WordBook>('SELECT * FROM word_books ORDER BY created_at DESC');
}

export async function addWordsToBook(
  bookId: number,
  words: { english: string; chinese?: string }[]
): Promise<void> {
  const db = await getDatabase();
  for (const word of words) {
    await db.runAsync(
      'INSERT INTO words (book_id, english, chinese, created_at) VALUES (?, ?, ?, ?)',
      [bookId, word.english, word.chinese || '', getToday()]
    );
  }
  await db.runAsync(
    'UPDATE word_books SET word_count = (SELECT COUNT(*) FROM words WHERE book_id = ?) WHERE id = ?',
    [bookId, bookId]
  );
}

export async function getWordsByBook(bookId: number): Promise<Word[]> {
  const db = await getDatabase();
  return db.getAllAsync<Word>(
    'SELECT * FROM words WHERE book_id = ? ORDER BY created_at DESC',
    [bookId]
  );
}

export async function getAllWords(): Promise<Word[]> {
  const db = await getDatabase();
  return db.getAllAsync<Word>('SELECT * FROM words ORDER BY created_at DESC');
}

export async function getNewWords(limit: number = 20): Promise<Word[]> {
  const db = await getDatabase();
  return db.getAllAsync<Word>(
    'SELECT * FROM words WHERE mastery_level = 0 ORDER BY RANDOM() LIMIT ?',
    [limit]
  );
}

export async function getTodayReviewWords(): Promise<Word[]> {
  const db = await getDatabase();
  const today = getToday();
  return db.getAllAsync<Word>(
    'SELECT * FROM words WHERE next_review_at <= ? AND mastery_level < 2 ORDER BY next_review_at ASC',
    [today]
  );
}

export async function updateWordReview(
  wordId: number,
  masteryLevel: number,
  isCorrect: boolean,
  nextReviewAt: string
): Promise<void> {
  const db = await getDatabase();
  const field = isCorrect ? 'correct_count' : 'wrong_count';
  await db.runAsync(
    `UPDATE words SET mastery_level = ?, ${field} = ${field} + 1, next_review_at = ?, last_reviewed_at = ? WHERE id = ?`,
    [masteryLevel, nextReviewAt, getToday(), wordId]
  );
}

export async function deleteWord(wordId: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM words WHERE id = ?', [wordId]);
}

export async function searchWords(keyword: string): Promise<Word[]> {
  const db = await getDatabase();
  const like = `%${keyword}%`;
  return db.getAllAsync<Word>(
    'SELECT * FROM words WHERE english LIKE ? OR chinese LIKE ? ORDER BY created_at DESC',
    [like, like]
  );
}
