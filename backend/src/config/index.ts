import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export interface GameConfig {
  numRelatedWords: number;
  numRandomWords: number;
  totalWords: number;
  minWordLength: number;
  maxWordLength: number;
  gameTimeSeconds: number;
  hintPenalty: number;
}

export interface LLMConfig {
  apiUrl: string;
  model: string;
  apiKey: string;
  temperature: number;
  maxTokens: number;
}

export interface ServerConfig {
  port: number;
  nodeEnv: string;
  corsOrigin: string;
}

export interface DatabaseConfig {
  path: string;
}

class Config {
  public server: ServerConfig;
  public database: DatabaseConfig;
  public llm: LLMConfig;
  public game: GameConfig;

  constructor() {
    this.server = {
      port: parseInt(process.env.PORT || '3000', 10),
      nodeEnv: process.env.NODE_ENV || 'development',
      corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173'
    };

    this.database = {
      path: process.env.DATABASE_PATH || path.join(__dirname, '../../data/anagram_game.db')
    };

    this.llm = {
      apiUrl: process.env.LLM_API_URL || 'https://openrouter.ai/api/v1/chat/completions',
      model: process.env.LLM_MODEL || 'google/gemini-2.0-flash-exp',
      apiKey: process.env.LLM_API_KEY || '',
      temperature: parseFloat(process.env.LLM_TEMPERATURE || '0.5'),
      maxTokens: parseInt(process.env.LLM_MAX_TOKENS || '100', 10)
    };

    this.game = {
      numRelatedWords: parseInt(process.env.NUM_RELATED_WORDS || '3', 10),
      numRandomWords: parseInt(process.env.NUM_RANDOM_WORDS || '2', 10),
      totalWords: parseInt(process.env.TOTAL_WORDS || '5', 10),
      minWordLength: parseInt(process.env.MIN_WORD_LENGTH || '6', 10),
      maxWordLength: parseInt(process.env.MAX_WORD_LENGTH || '8', 10),
      gameTimeSeconds: parseInt(process.env.GAME_TIME_SECONDS || '90', 10),
      hintPenalty: parseFloat(process.env.HINT_PENALTY || '0.5')
    };
  }

  public validate(): void {
    if (!this.llm.apiKey || this.llm.apiKey === 'your_openrouter_api_key_here') {
      console.warn('WARNING: LLM API key not set. The application will use mock words.');
    }

    if (this.game.numRelatedWords + this.game.numRandomWords !== this.game.totalWords) {
      console.warn('WARNING: NUM_RELATED_WORDS + NUM_RANDOM_WORDS does not equal TOTAL_WORDS');
    }
  }
}

export default new Config();
