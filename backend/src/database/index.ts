import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import config from '../config';

export class DatabaseManager {
  private db: Database.Database;

  constructor(dbPath?: string) {
    const databasePath = dbPath || config.database.path;
    
    // Ensure the data directory exists
    const dir = path.dirname(databasePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    this.db = new Database(databasePath);
    this.db.pragma('journal_mode = WAL');
    this.initialize();
  }

  private initialize(): void {
    // Create tables
    this.createTables();
    console.log('Database initialized successfully');
  }

  private createTables(): void {
    // Users table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        email TEXT,
        profession TEXT,
        years_of_experience INTEGER,
        age_range TEXT,
        education_level TEXT,
        native_language TEXT,
        gender TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        last_active TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Game sessions table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS game_sessions (
        session_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        question_text TEXT NOT NULL,
        topic_answer TEXT NOT NULL,
        total_score REAL,
        total_time_seconds INTEGER,
        session_start_time TEXT DEFAULT CURRENT_TIMESTAMP,
        session_end_time TEXT,
        session_completed INTEGER DEFAULT 0,
        num_hints_used INTEGER DEFAULT 0,
        llm_model_used TEXT,
        device_type TEXT,
        app_version TEXT,
        FOREIGN KEY (user_id) REFERENCES users(user_id)
      )
    `);

    // Anagrams table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS anagrams (
        anagram_id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER NOT NULL,
        anagram_position INTEGER NOT NULL,
        original_word TEXT NOT NULL,
        anagram_word TEXT NOT NULL,
        is_related_word INTEGER NOT NULL,
        user_guess TEXT,
        is_correct INTEGER DEFAULT 0,
        hint_used INTEGER DEFAULT 0,
        points_awarded REAL DEFAULT 0,
        time_to_solve_seconds INTEGER,
        time_started TEXT,
        guess_timestamp TEXT,
        FOREIGN KEY (session_id) REFERENCES game_sessions(session_id)
      )
    `);

    // Similarity scores table (for future use)
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS similarity_scores (
        similarity_id INTEGER PRIMARY KEY AUTOINCREMENT,
        anagram_id INTEGER NOT NULL,
        levenshtein_distance INTEGER,
        normalized_levenshtein REAL,
        jaro_winkler_score REAL,
        cosine_similarity REAL,
        phonetic_match INTEGER DEFAULT 0,
        length_difference INTEGER,
        common_characters INTEGER,
        calculated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (anagram_id) REFERENCES anagrams(anagram_id)
      )
    `);

    // User questionnaire table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS user_questionnaire (
        questionnaire_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL UNIQUE,
        cognitive_games_frequency TEXT,
        word_game_experience TEXT,
        primary_language_proficiency TEXT,
        daily_reading_hours REAL,
        puzzle_solving_hobby INTEGER DEFAULT 0,
        education_field TEXT,
        technical_background INTEGER DEFAULT 0,
        plays_crosswords INTEGER DEFAULT 0,
        plays_scrabble INTEGER DEFAULT 0,
        plays_wordle INTEGER DEFAULT 0,
        response_timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id)
      )
    `);

    // Session events table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS session_events (
        event_id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER NOT NULL,
        anagram_id INTEGER,
        event_type TEXT NOT NULL,
        event_timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
        additional_data TEXT,
        FOREIGN KEY (session_id) REFERENCES game_sessions(session_id),
        FOREIGN KEY (anagram_id) REFERENCES anagrams(anagram_id)
      )
    `);

    // Create indexes for better query performance
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_sessions_user ON game_sessions(user_id);
      CREATE INDEX IF NOT EXISTS idx_anagrams_session ON anagrams(session_id);
      CREATE INDEX IF NOT EXISTS idx_events_session ON session_events(session_id);
      CREATE INDEX IF NOT EXISTS idx_similarity_anagram ON similarity_scores(anagram_id);
    `);
  }

  public getDatabase(): Database.Database {
    return this.db;
  }

  public close(): void {
    this.db.close();
  }

  public backup(backupPath: string): void {
    this.db.backup(backupPath);
  }
}

// Singleton instance
let dbInstance: DatabaseManager | null = null;

export const getDB = (): DatabaseManager => {
  if (!dbInstance) {
    dbInstance = new DatabaseManager();
  }
  return dbInstance;
};

export default getDB;
