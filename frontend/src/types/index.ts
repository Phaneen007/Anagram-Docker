// User types
export interface User {
  userId?: number;
  username: string;
  email?: string;
  profession: string;
  yearsOfExperience: number;
  ageRange: string;
  educationLevel: string;
  nativeLanguage: string;
  gender?: string;
}

// Questionnaire types
export interface Questionnaire {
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

// Game types
export interface StartGameRequest {
  userId: number;
  questionText: string;
  topicAnswer: string;
}

export interface Anagram {
  anagramId: number;
  anagramWord: string;
  position: number;
}

export interface StartGameResponse {
  sessionId: number;
  anagrams: Anagram[];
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

export interface HintRequest {
  sessionId: number;
  anagramId: number;
}

export interface HintResponse {
  hint: string;
}

export interface CompleteSessionRequest {
  sessionId: number;
  totalTimeUsed: number;
}

export interface AnagramResult {
  anagramWord: string;
  originalWord: string;
  userGuess: string;
  isCorrect: boolean;
  points: number;
  timeToSolve: number;
}

export interface CompleteSessionResponse {
  totalScore: number;
  correctAnswers: number;
  totalAnagrams: number;
  hintsUsed: number;
  results: AnagramResult[];
}

// Form data types
export interface RegistrationFormData {
  username: string;
  email: string;
  profession: string;
  yearsOfExperience: string;
  ageRange: string;
  educationLevel: string;
  nativeLanguage: string;
  gender: string;
}

export interface QuestionnaireFormData {
  cognitiveGamesFrequency: string;
  wordGameExperience: string;
  primaryLanguageProficiency: string;
  dailyReadingHours: number;
  puzzleSolvingHobby: boolean;
  educationField: string;
  technicalBackground: boolean;
  playsCrosswords: boolean;
  playsScrabble: boolean;
  playsWordle: boolean;
}

// Constants
export const AGE_RANGES = [
  '18-25',
  '26-35',
  '36-45',
  '46-55',
  '56+',
  'Prefer not to say'
];

export const EDUCATION_LEVELS = [
  'High School',
  "Bachelor's",
  "Master's",
  'PhD',
  'Other'
];

export const LANGUAGES = [
  'English',
  'Spanish',
  'French',
  'German',
  'Chinese',
  'Other'
];

export const GENDERS = [
  'Male',
  'Female',
  'Non-binary',
  'Prefer not to say'
];

export const FREQUENCIES = [
  'Never',
  'Rarely',
  'Sometimes',
  'Often',
  'Daily'
];

export const EXPERIENCE_LEVELS = [
  'None',
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert'
];

export const PROFICIENCIES = [
  'Native',
  'Fluent',
  'Intermediate',
  'Basic'
];
