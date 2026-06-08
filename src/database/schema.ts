export const CREATE_TABLES_SQL = [
  `CREATE TABLE IF NOT EXISTS word_books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL,
    word_count INTEGER DEFAULT 0
  );`,
  `CREATE TABLE IF NOT EXISTS words (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    book_id INTEGER NOT NULL,
    english TEXT NOT NULL,
    chinese TEXT,
    example TEXT,
    phonetic TEXT,
    mastery_level INTEGER DEFAULT 0,
    correct_count INTEGER DEFAULT 0,
    wrong_count INTEGER DEFAULT 0,
    next_review_at TEXT,
    last_reviewed_at TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (book_id) REFERENCES word_books(id)
  );`,
  `CREATE TABLE IF NOT EXISTS study_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_type TEXT NOT NULL,
    word_count INTEGER NOT NULL,
    correct_count INTEGER NOT NULL,
    duration_seconds INTEGER,
    created_at TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS daily_streaks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL UNIQUE,
    learned_count INTEGER DEFAULT 0,
    reviewed_count INTEGER DEFAULT 0,
    total_seconds INTEGER DEFAULT 0
  );`,
];
