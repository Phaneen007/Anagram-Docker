import { Database } from 'better-sqlite3';
import { UserQuestionnaire } from '../types';

export class QuestionnaireRepository {
  constructor(private db: Database) {}

  create(questionnaire: Omit<UserQuestionnaire, 'questionnaireId' | 'responseTimestamp'>): number {
    const stmt = this.db.prepare(`
      INSERT INTO user_questionnaire (
        user_id, cognitive_games_frequency, word_game_experience,
        primary_language_proficiency, daily_reading_hours,
        puzzle_solving_hobby, education_field, technical_background,
        plays_crosswords, plays_scrabble, plays_wordle
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      questionnaire.userId,
      questionnaire.cognitiveGamesFrequency || null,
      questionnaire.wordGameExperience || null,
      questionnaire.primaryLanguageProficiency || null,
      questionnaire.dailyReadingHours || null,
      questionnaire.puzzleSolvingHobby ? 1 : 0,
      questionnaire.educationField || null,
      questionnaire.technicalBackground ? 1 : 0,
      questionnaire.playsCrosswords ? 1 : 0,
      questionnaire.playsScrabble ? 1 : 0,
      questionnaire.playsWordle ? 1 : 0
    );

    return result.lastInsertRowid as number;
  }

  findByUserId(userId: number): UserQuestionnaire | null {
    const stmt = this.db.prepare('SELECT * FROM user_questionnaire WHERE user_id = ?');
    const row = stmt.get(userId) as any;
    
    if (!row) return null;
    
    return this.mapRowToQuestionnaire(row);
  }

  private mapRowToQuestionnaire(row: any): UserQuestionnaire {
    return {
      questionnaireId: row.questionnaire_id,
      userId: row.user_id,
      cognitiveGamesFrequency: row.cognitive_games_frequency,
      wordGameExperience: row.word_game_experience,
      primaryLanguageProficiency: row.primary_language_proficiency,
      dailyReadingHours: row.daily_reading_hours,
      puzzleSolvingHobby: row.puzzle_solving_hobby === 1,
      educationField: row.education_field,
      technicalBackground: row.technical_background === 1,
      playsCrosswords: row.plays_crosswords === 1,
      playsScrabble: row.plays_scrabble === 1,
      playsWordle: row.plays_wordle === 1,
      responseTimestamp: row.response_timestamp
    };
  }
}
