import { Database } from 'better-sqlite3';
import { User } from '../types';

export class UserRepository {
  constructor(private db: Database) {}

  create(user: Omit<User, 'userId' | 'createdAt' | 'lastActive'>): number {
    const stmt = this.db.prepare(`
      INSERT INTO users (
        username, email, profession, years_of_experience,
        age_range, education_level, native_language, gender
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      user.username,
      user.email || null,
      user.profession || null,
      user.yearsOfExperience || null,
      user.ageRange || null,
      user.educationLevel || null,
      user.nativeLanguage || null,
      user.gender || null
    );

    return result.lastInsertRowid as number;
  }

  findById(userId: number): User | null {
    const stmt = this.db.prepare('SELECT * FROM users WHERE user_id = ?');
    const row = stmt.get(userId) as any;
    
    if (!row) return null;
    
    return this.mapRowToUser(row);
  }

  findByUsername(username: string): User | null {
    const stmt = this.db.prepare('SELECT * FROM users WHERE username = ?');
    const row = stmt.get(username) as any;
    
    if (!row) return null;
    
    return this.mapRowToUser(row);
  }

  updateLastActive(userId: number): void {
    const stmt = this.db.prepare(`
      UPDATE users 
      SET last_active = CURRENT_TIMESTAMP 
      WHERE user_id = ?
    `);
    stmt.run(userId);
  }

  private mapRowToUser(row: any): User {
    return {
      userId: row.user_id,
      username: row.username,
      email: row.email,
      profession: row.profession,
      yearsOfExperience: row.years_of_experience,
      ageRange: row.age_range,
      educationLevel: row.education_level,
      nativeLanguage: row.native_language,
      gender: row.gender,
      createdAt: row.created_at,
      lastActive: row.last_active
    };
  }
}
