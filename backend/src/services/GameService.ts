import { Database } from 'better-sqlite3';
import { UserRepository } from '../repositories/UserRepository';
import { GameSessionRepository } from '../repositories/GameSessionRepository';
import { AnagramRepository } from '../repositories/AnagramRepository';
import { QuestionnaireRepository } from '../repositories/QuestionnaireRepository';
import { SessionEventRepository } from '../repositories/SessionEventRepository';
import { LLMService } from './LLMService';
import config from '../config';
import {
  CreateUserRequest,
  SaveQuestionnaireRequest,
  StartGameRequest,
  StartGameResponse,
  SubmitGuessRequest,
  SubmitGuessResponse,
  CompleteSessionRequest,
  CompleteSessionResponse,
  EventType
} from '../types';

export class GameService {
  private userRepo: UserRepository;
  private sessionRepo: GameSessionRepository;
  private anagramRepo: AnagramRepository;
  private questionnaireRepo: QuestionnaireRepository;
  private eventRepo: SessionEventRepository;

  constructor(db: Database) {
    this.userRepo = new UserRepository(db);
    this.sessionRepo = new GameSessionRepository(db);
    this.anagramRepo = new AnagramRepository(db);
    this.questionnaireRepo = new QuestionnaireRepository(db);
    this.eventRepo = new SessionEventRepository(db);
  }

  async registerUser(data: CreateUserRequest): Promise<number> {
    // Check if username already exists
    const existing = this.userRepo.findByUsername(data.username);
    if (existing) {
      throw new Error('Username already exists');
    }

    const userId = this.userRepo.create(data);
    return userId;
  }

  async saveQuestionnaire(data: SaveQuestionnaireRequest): Promise<void> {
    // Verify user exists
    const user = this.userRepo.findById(data.userId);
    if (!user) {
      throw new Error('User not found');
    }

    this.questionnaireRepo.create(data);
  }

  async startGame(data: StartGameRequest): Promise<StartGameResponse> {
    // Verify user exists
    const user = this.userRepo.findById(data.userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Update user's last active
    this.userRepo.updateLastActive(data.userId);

    // Generate words using LLM
    const words = await LLMService.generateWords(data.topicAnswer, data.questionText);

    // Determine which words are related (first numRelatedWords)
    const relatedWords = words.slice(0, config.game.numRelatedWords);
    const randomWords = words.slice(config.game.numRelatedWords);

    // Create game session
    const sessionId = this.sessionRepo.create({
      userId: data.userId,
      questionText: data.questionText,
      topicAnswer: data.topicAnswer,
      sessionCompleted: false,
      numHintsUsed: 0,
      llmModelUsed: config.llm.model,
      deviceType: 'Web',
      appVersion: '1.0.0'
    });

    // Log session start event
    this.eventRepo.create({
      sessionId,
      eventType: EventType.SESSION_START
    });

    // Create anagrams
    const anagrams: Array<{ anagramId: number; anagramWord: string; position: number }> = [];
    
    // Combine and shuffle words for presentation
    const allWordsWithFlags = [
      ...relatedWords.map(w => ({ word: w, isRelated: true })),
      ...randomWords.map(w => ({ word: w, isRelated: false }))
    ];
    
    // Shuffle the array
    this.shuffleArray(allWordsWithFlags);

    for (let i = 0; i < allWordsWithFlags.length; i++) {
      const { word, isRelated } = allWordsWithFlags[i];
      const anagramWord = LLMService.makeAnagram(word);

      const anagramId = this.anagramRepo.create({
        sessionId,
        anagramPosition: i + 1,
        originalWord: word,
        anagramWord,
        isRelatedWord: isRelated,
        isCorrect: false,
        hintUsed: false,
        pointsAwarded: 0,
        timeStarted: new Date().toISOString()
      });

      anagrams.push({
        anagramId,
        anagramWord,
        position: i + 1
      });

      // Log anagram shown event
      this.eventRepo.create({
        sessionId,
        anagramId,
        eventType: EventType.ANAGRAM_SHOWN
      });
    }

    return {
      sessionId,
      anagrams,
      timeLimit: config.game.gameTimeSeconds
    };
  }

  async submitGuess(data: SubmitGuessRequest): Promise<SubmitGuessResponse> {
    // Get anagram
    const anagram = this.anagramRepo.findById(data.anagramId);
    if (!anagram) {
      throw new Error('Anagram not found');
    }

    // Check if already submitted
    if (anagram.userGuess) {
      throw new Error('Guess already submitted for this anagram');
    }

    // Check correctness
    const isCorrect = data.userGuess.toLowerCase().trim() === anagram.originalWord.toLowerCase().trim();

    // Calculate points
    let points = 0;
    if (isCorrect) {
      points = data.hintUsed ? config.game.hintPenalty : 1.0;
    }

    // Update anagram
    this.anagramRepo.updateGuess(
      data.anagramId,
      data.userGuess,
      isCorrect,
      points,
      data.timeToSolve
    );

    // Mark hint as used if applicable
    if (data.hintUsed) {
      this.anagramRepo.markHintUsed(data.anagramId);
    }

    // Log guess submitted event
    this.eventRepo.create({
      sessionId: data.sessionId,
      anagramId: data.anagramId,
      eventType: EventType.GUESS_SUBMITTED,
      additionalData: JSON.stringify({ correct: isCorrect, points })
    });

    return {
      isCorrect,
      points,
      correctAnswer: anagram.originalWord
    };
  }

  async useHint(sessionId: number, anagramId: number): Promise<string> {
    const anagram = this.anagramRepo.findById(anagramId);
    if (!anagram) {
      throw new Error('Anagram not found');
    }

    this.anagramRepo.markHintUsed(anagramId);

    // Log hint requested event
    this.eventRepo.create({
      sessionId,
      anagramId,
      eventType: EventType.HINT_REQUESTED
    });

    return LLMService.generateHint(anagram.originalWord);
  }

  async completeSession(data: CompleteSessionRequest): Promise<CompleteSessionResponse> {
    const session = this.sessionRepo.findById(data.sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    // Get all anagrams for this session
    const anagrams = this.anagramRepo.findBySessionId(data.sessionId);

    // Calculate totals
    let totalScore = 0;
    let correctAnswers = 0;
    let hintsUsed = 0;

    const results = anagrams.map(anagram => {
      if (anagram.isCorrect) {
        correctAnswers++;
      }
      if (anagram.hintUsed) {
        hintsUsed++;
      }
      totalScore += anagram.pointsAwarded;

      return {
        anagramWord: anagram.anagramWord,
        originalWord: anagram.originalWord,
        userGuess: anagram.userGuess || '',
        isCorrect: anagram.isCorrect,
        points: anagram.pointsAwarded,
        timeToSolve: anagram.timeToSolveSeconds || 0
      };
    });

    // Update session
    this.sessionRepo.update(data.sessionId, {
      totalScore,
      totalTimeSeconds: data.totalTimeUsed,
      sessionCompleted: true,
      numHintsUsed: hintsUsed,
      sessionEndTime: new Date().toISOString()
    });

    // Log session completed event
    this.eventRepo.create({
      sessionId: data.sessionId,
      eventType: EventType.SESSION_COMPLETED,
      additionalData: JSON.stringify({ totalScore, totalTime: data.totalTimeUsed })
    });

    return {
      totalScore,
      correctAnswers,
      totalAnagrams: anagrams.length,
      hintsUsed,
      results
    };
  }

  // Helper method to shuffle array
  private shuffleArray<T>(array: T[]): void {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }
}
