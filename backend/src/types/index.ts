// ========================================
// USER MODEL
// ========================================

export interface User {
  userId?: number;
  username: string;
  email?: string;
  profession?: string;
  yearsOfExperience?: number;
  ageRange?: string;
  educationLevel?: string;
  nativeLanguage?: string;
  gender?: string;
  createdAt?: string;
  lastActive?: string;
}

// ========================================
// GAME SESSION MODEL
// ========================================

export interface GameSession {
  sessionId?: number;
  userId: number;
  questionText: string;
  topicAnswer: string;
  totalScore?: number;
  totalTimeSeconds?: number;
  sessionStartTime?: string;
  sessionEndTime?: string;
  sessionCompleted: boolean;
  numHintsUsed: number;
  llmModelUsed?: string;
  deviceType?: string;
  appVersion?: string;
}

// ========================================
// ANAGRAM MODEL
// ========================================

export interface Anagram {
  anagramId?: number;
  sessionId: number;
  anagramPosition: number;
  originalWord: string;
  anagramWord: string;
  isRelatedWord: boolean;
  userGuess?: string;
  isCorrect: boolean;
  hintUsed: boolean;
  pointsAwarded: number;
  timeToSolveSeconds?: number;
  timeStarted?: string;
  guessTimestamp?: string;
}

// ========================================
// SIMILARITY SCORES MODEL (for future use)
// ========================================

export interface SimilarityScores {
  similarityId?: number;
  anagramId: number;
  levenshteinDistance?: number;
  normalizedLevenshtein?: number;
  jaroWinklerScore?: number;
  cosineSimilarity?: number;
  phoneticMatch: boolean;
  lengthDifference?: number;
  commonCharacters?: number;
  calculatedAt?: string;
}

// ========================================
// USER QUESTIONNAIRE MODEL
// ========================================

export interface UserQuestionnaire {
  questionnaireId?: number;
  userId: number;
  cognitiveGamesFrequency?: string;
  wordGameExperience?: string;
  primaryLanguageProficiency?: string;
  dailyReadingHours?: number;
  puzzleSolvingHobby: boolean;
  educationField?: string;
  technicalBackground: boolean;
  playsCrosswords: boolean;
  playsScrabble: boolean;
  playsWordle: boolean;
  responseTimestamp?: string;
}

// ========================================
// SESSION EVENT MODEL
// ========================================

export interface SessionEvent {
  eventId?: number;
  sessionId: number;
  anagramId?: number;
  eventType: string;
  eventTimestamp?: string;
  additionalData?: string;
}

// ========================================
// ENUMS
// ========================================

export enum AgeRange {
  RANGE_18_25 = '18-25',
  RANGE_26_35 = '26-35',
  RANGE_36_45 = '36-45',
  RANGE_46_55 = '46-55',
  RANGE_56_PLUS = '56+',
  PREFER_NOT_TO_SAY = 'Prefer not to say'
}

export enum EducationLevel {
  HIGH_SCHOOL = 'High School',
  BACHELORS = "Bachelor's",
  MASTERS = "Master's",
  PHD = 'PhD',
  OTHER = 'Other'
}

export enum Frequency {
  NEVER = 'Never',
  RARELY = 'Rarely',
  SOMETIMES = 'Sometimes',
  OFTEN = 'Often',
  DAILY = 'Daily'
}

export enum ExperienceLevel {
  NONE = 'None',
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced',
  EXPERT = 'Expert'
}

export enum LanguageProficiency {
  NATIVE = 'Native',
  FLUENT = 'Fluent',
  INTERMEDIATE = 'Intermediate',
  BASIC = 'Basic'
}

export enum EventType {
  SESSION_START = 'session_start',
  ANAGRAM_SHOWN = 'anagram_shown',
  GUESS_ATTEMPTED = 'guess_attempted',
  GUESS_SUBMITTED = 'guess_submitted',
  HINT_REQUESTED = 'hint_requested',
  HINT_SHOWN = 'hint_shown',
  SESSION_PAUSED = 'session_paused',
  SESSION_RESUMED = 'session_resumed',
  SESSION_COMPLETED = 'session_completed',
  SESSION_ABANDONED = 'session_abandoned'
}

// ========================================
// API REQUEST/RESPONSE TYPES
// ========================================

export interface CreateUserRequest {
  username: string;
  email?: string;
  profession: string;
  yearsOfExperience: number;
  ageRange: string;
  educationLevel: string;
  nativeLanguage: string;
  gender?: string;
}

export interface SaveQuestionnaireRequest {
  userId: number;
  cognitiveGamesFrequency: string;
  wordGameExperience: string;
  primaryLanguageProficiency: string;
  dailyReadingHours: number;
  puzzleSolvingHobby: boolean;
  educationField?: string;
  technicalBackground: boolean;
  playsCrosswords: boolean;
  playsScrabble: boolean;
  playsWordle: boolean;
}

export interface StartGameRequest {
  userId: number;
  questionText: string;
  topicAnswer: string;
}

export interface StartGameResponse {
  sessionId: number;
  anagrams: Array<{
    anagramId: number;
    anagramWord: string;
    position: number;
  }>;
  timeLimit: number;
}

export interface SubmitGuessRequest {
  sessionId: number;
  anagramId: number;
  userGuess: string;
  hintUsed: boolean;
  timeToSolve: number;
}

export interface SubmitGuessResponse {
  isCorrect: boolean;
  points: number;
  correctAnswer: string;
}

export interface CompleteSessionRequest {
  sessionId: number;
  totalTimeUsed: number;
}

export interface CompleteSessionResponse {
  totalScore: number;
  correctAnswers: number;
  totalAnagrams: number;
  hintsUsed: number;
  results: Array<{
    anagramWord: string;
    originalWord: string;
    userGuess: string;
    isCorrect: boolean;
    points: number;
    timeToSolve: number;
  }>;
}

// ========================================
// LLM SERVICE TYPES
// ========================================

export interface GenerateWordsRequest {
  topic: string;
  question: string;
}

export interface GenerateWordsResponse {
  words: string[];
  relatedWords: string[];
  randomWords: string[];
}
