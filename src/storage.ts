import { GameProgress, UserProfile, AgeTier } from './types';

const STORAGE_KEY = 'glendoman_';

const defaultProgress: GameProgress = {
  xp: 0,
  level: 1,
  totalWordsRead: 0,
  sessionsCompleted: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastSessionDate: null,
  badges: [],
  categoryProgress: {},
  starsEarned: 0,
};

export function loadProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY + 'profile');
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function saveProfile(profile: UserProfile): void {
  localStorage.setItem(STORAGE_KEY + 'profile', JSON.stringify(profile));
}

export function loadProgress(): GameProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY + 'progress');
    return raw ? { ...defaultProgress, ...JSON.parse(raw) } : { ...defaultProgress };
  } catch { return { ...defaultProgress }; }
}

export function saveProgress(progress: GameProgress): void {
  localStorage.setItem(STORAGE_KEY + 'progress', JSON.stringify(progress));
}

export function getAgeTier(age: number): AgeTier {
  if (age <= 7) return 'age-5-7';
  if (age <= 11) return 'age-8-11';
  return 'age-12-15';
}

export function resetAllData(): void {
  localStorage.removeItem(STORAGE_KEY + 'profile');
  localStorage.removeItem(STORAGE_KEY + 'progress');
}

export function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

export function updateStreak(progress: GameProgress): GameProgress {
  const today = getTodayString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  if (progress.lastSessionDate === today) {
    return progress; // Already counted today
  }

  let newStreak: number;
  if (progress.lastSessionDate === yesterdayStr) {
    newStreak = progress.currentStreak + 1;
  } else {
    newStreak = 1;
  }

  return {
    ...progress,
    currentStreak: newStreak,
    bestStreak: Math.max(progress.bestStreak, newStreak),
    lastSessionDate: today,
  };
}
