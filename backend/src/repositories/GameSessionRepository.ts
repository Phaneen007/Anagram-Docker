import { Database } from 'better-sqlite3';
import { GameSession } from '../types';

export class GameSessionRepository {
  constructor(private db: Database) {}

  create(session: Omit<GameSession, 'sessionId' | 'sessionStartTime'>): number {
    const stmt = this.db.prepare(`
      INSERT INTO game_sessions (
        user_id, question_text, topic_answer, session_completed,
        num_hints_used, llm_model_used, device_type, app_version
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      session.userId,
      session.questionText,
      session.topicAnswer,
      session.sessionCompleted ? 1 : 0,
      session.numHintsUsed,
      session.llmModelUsed || null,
      session.deviceType || null,
      session.appVersion || null
    );

    return result.lastInsertRowid as number;
  }

  findById(sessionId: number): GameSession | null {
    const stmt = this.db.prepare('SELECT * FROM game_sessions WHERE session_id = ?');
    const row = stmt.get(sessionId) as any;
    
    if (!row) return null;
    
    return this.mapRowToSession(row);
  }

  findByUserId(userId: number): GameSession[] {
    const stmt = this.db.prepare(`
      SELECT * FROM game_sessions 
      WHERE user_id = ? 
      ORDER BY session_start_time DESC
    `);
    const rows = stmt.all(userId) as any[];
    
    return rows.map(row => this.mapRowToSession(row));
  }

  update(sessionId: number, updates: Partial<GameSession>): void {
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.totalScore !== undefined) {
      fields.push('total_score = ?');
      values.push(updates.totalScore);
    }
    if (updates.totalTimeSeconds !== undefined) {
      fields.push('total_time_seconds = ?');
      values.push(updates.totalTimeSeconds);
    }
    if (updates.sessionEndTime !== undefined) {
      fields.push('session_end_time = ?');
      values.push(updates.sessionEndTime);
    }
    if (updates.sessionCompleted !== undefined) {
      fields.push('session_completed = ?');
      values.push(updates.sessionCompleted ? 1 : 0);
    }
    if (updates.numHintsUsed !== undefined) {
      fields.push('num_hints_used = ?');
      values.push(updates.numHintsUsed);
    }

    if (fields.length === 0) return;

    values.push(sessionId);
    const stmt = this.db.prepare(`
      UPDATE game_sessions 
      SET ${fields.join(', ')} 
      WHERE session_id = ?
    `);
    stmt.run(...values);
  }

  completeSession(sessionId: number, totalTimeSeconds: number): void {
    const stmt = this.db.prepare(`
      UPDATE game_sessions 
      SET session_completed = 1,
          session_end_time = CURRENT_TIMESTAMP,
          total_time_seconds = ?
      WHERE session_id = ?
    `);
    stmt.run(totalTimeSeconds, sessionId);
  }

  private mapRowToSession(row: any): GameSession {
    return {
      sessionId: row.session_id,
      userId: row.user_id,
      questionText: row.question_text,
      topicAnswer: row.topic_answer,
      totalScore: row.total_score,
      totalTimeSeconds: row.total_time_seconds,
      sessionStartTime: row.session_start_time,
      sessionEndTime: row.session_end_time,
      sessionCompleted: row.session_completed === 1,
      numHintsUsed: row.num_hints_used,
      llmModelUsed: row.llm_model_used,
      deviceType: row.device_type,
      appVersion: row.app_version
    };
  }
}
