// Data model for word categories used in Doman sessions
export interface WordCategory {
  id: string;
  name: string;
  emoji: string;
  type: 'reading' | 'math';
  words: WordItem[];
  requiredLevel: number;
}

export interface WordItem {
  word: string;
  difficulty: 1 | 2 | 3; // 1=easy(5-7), 2=medium(8-11), 3=hard(12-15)
}

export interface UserProfile {
  name: string;
  age: number;
  createdAt: number;
}

export interface GameProgress {
  xp: number;
  level: number;
  totalWordsRead: number;
  sessionsCompleted: number;
  currentStreak: number;
  bestStreak: number;
  lastSessionDate: string | null;
  badges: string[];
  categoryProgress: Record<string, number>; // categoryId -> words seen count
  starsEarned: number;
}

export type AgeTier = 'age-5-7' | 'age-8-11' | 'age-12-15';

export interface AppState {
  profile: UserProfile | null;
  progress: GameProgress;
  currentPage: 'welcome' | 'categories' | 'session' | 'challenge' | 'progress' | 'settings';
  selectedCategory: string | null;
  ageTier: AgeTier;
}

export interface Badge {
  id: string;
  name: string;
  emoji: string;
  description: string;
  condition: (progress: GameProgress) => boolean;
}

export interface ChallengeResult {
  correct: number;
  total: number;
  xpEarned: number;
  wordsUsed: string[];
}
