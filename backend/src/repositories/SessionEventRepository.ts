import { Database } from 'better-sqlite3';
import { SessionEvent } from '../types';

export class SessionEventRepository {
  constructor(private db: Database) {}

  create(event: Omit<SessionEvent, 'eventId' | 'eventTimestamp'>): number {
    const stmt = this.db.prepare(`
      INSERT INTO session_events (
        session_id, anagram_id, event_type, additional_data
      ) VALUES (?, ?, ?, ?)
    `);

    const result = stmt.run(
      event.sessionId,
      event.anagramId || null,
      event.eventType,
      event.additionalData || null
    );

    return result.lastInsertRowid as number;
  }

  findBySessionId(sessionId: number): SessionEvent[] {
    const stmt = this.db.prepare(`
      SELECT * FROM session_events 
      WHERE session_id = ? 
      ORDER BY event_timestamp
    `);
    const rows = stmt.all(sessionId) as any[];
    
    return rows.map(row => this.mapRowToEvent(row));
  }

  private mapRowToEvent(row: any): SessionEvent {
    return {
      eventId: row.event_id,
      sessionId: row.session_id,
      anagramId: row.anagram_id,
      eventType: row.event_type,
      eventTimestamp: row.event_timestamp,
      additionalData: row.additional_data
    };
  }
}
