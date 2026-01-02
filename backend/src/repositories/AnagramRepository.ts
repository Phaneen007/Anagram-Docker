import { Database } from 'better-sqlite3';
import { Anagram } from '../types';

export class AnagramRepository {
  constructor(private db: Database) {}

  create(anagram: Omit<Anagram, 'anagramId' | 'guessTimestamp'>): number {
    const stmt = this.db.prepare(`
      INSERT INTO anagrams (
        session_id, anagram_position, original_word, anagram_word,
        is_related_word, user_guess, is_correct, hint_used,
        points_awarded, time_to_solve_seconds, time_started
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      anagram.sessionId,
      anagram.anagramPosition,
      anagram.originalWord,
      anagram.anagramWord,
      anagram.isRelatedWord ? 1 : 0,
      anagram.userGuess || null,
      anagram.isCorrect ? 1 : 0,
      anagram.hintUsed ? 1 : 0,
      anagram.pointsAwarded,
      anagram.timeToSolveSeconds || null,
      anagram.timeStarted || new Date().toISOString()
    );

    return result.lastInsertRowid as number;
  }

  findById(anagramId: number): Anagram | null {
    const stmt = this.db.prepare('SELECT * FROM anagrams WHERE anagram_id = ?');
    const row = stmt.get(anagramId) as any;
    
    if (!row) return null;
    
    return this.mapRowToAnagram(row);
  }

  findBySessionId(sessionId: number): Anagram[] {
    const stmt = this.db.prepare(`
      SELECT * FROM anagrams 
      WHERE session_id = ? 
      ORDER BY anagram_position
    `);
    const rows = stmt.all(sessionId) as any[];
    
    return rows.map(row => this.mapRowToAnagram(row));
  }

  updateGuess(
    anagramId: number,
    userGuess: string,
    isCorrect: boolean,
    pointsAwarded: number,
    timeToSolveSeconds: number
  ): void {
    const stmt = this.db.prepare(`
      UPDATE anagrams 
      SET user_guess = ?,
          is_correct = ?,
          points_awarded = ?,
          time_to_solve_seconds = ?,
          guess_timestamp = CURRENT_TIMESTAMP
      WHERE anagram_id = ?
    `);
    stmt.run(userGuess, isCorrect ? 1 : 0, pointsAwarded, timeToSolveSeconds, anagramId);
  }

  markHintUsed(anagramId: number): void {
    const stmt = this.db.prepare(`
      UPDATE anagrams 
      SET hint_used = 1 
      WHERE anagram_id = ?
    `);
    stmt.run(anagramId);
  }

  private mapRowToAnagram(row: any): Anagram {
    return {
      anagramId: row.anagram_id,
      sessionId: row.session_id,
      anagramPosition: row.anagram_position,
      originalWord: row.original_word,
      anagramWord: row.anagram_word,
      isRelatedWord: row.is_related_word === 1,
      userGuess: row.user_guess,
      isCorrect: row.is_correct === 1,
      hintUsed: row.hint_used === 1,
      pointsAwarded: row.points_awarded,
      timeToSolveSeconds: row.time_to_solve_seconds,
      timeStarted: row.time_started,
      guessTimestamp: row.guess_timestamp
    };
  }
}
