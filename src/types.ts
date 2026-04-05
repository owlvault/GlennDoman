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
  emoji: string;
  difficulty: 1 | 2 | 3; // 1=easy(5-7), 2=medium(8-11), 3=hard(12-15)
  imageUrl?: string; // Optional AI-generated image path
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
  nodeStars: Record<string, Record<string, number>>; // categoryId -> { [GameModeType]: stars }
  starsEarned: number;
  challengesCompleted: number;
  perfectChallenges: number;
}

export type AgeTier = 'age-5-7' | 'age-8-11' | 'age-12-15';

export type GameModeType = 'pure' | 'image' | 'association';

export type ChallengeType = 'word' | 'speed' | 'order' | 'image' | 'collage' | 'association';

export interface AppState {
  profile: UserProfile | null;
  progress: GameProgress;
  currentPage: 'welcome' | 'adventure-map' | 'session' | 'challenge' | 'progress' | 'settings';
  selectedCategory: string | null;
  selectedMode: GameModeType | null;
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

// Daily Missions
export interface DailyMission {
  id: string;
  description: string;
  emoji: string;
  target: number;
  current: number;
  xpReward: number;
  type: 'sessions' | 'stars' | 'challenges' | 'words';
}

export interface DailyMissionState {
  date: string;
  missions: DailyMission[];
  chestClaimed: boolean;
}
