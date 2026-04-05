import { GameProgress, UserProfile, AgeTier, DailyMission, DailyMissionState } from './types';
import { MISSION_TEMPLATES } from './data';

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
  nodeStars: {},
  starsEarned: 0,
  challengesCompleted: 0,
  perfectChallenges: 0,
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
  localStorage.removeItem(STORAGE_KEY + 'missions');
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

// ============================================================
// Daily Missions
// ============================================================

function generateMissions(): DailyMission[] {
  // Pick 3 random non-duplicate types
  const shuffled = [...MISSION_TEMPLATES].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, 3);

  return picked.map((tmpl, i) => {
    const target = tmpl.targets[Math.floor(Math.random() * tmpl.targets.length)];
    return {
      id: `mission_${i}`,
      description: tmpl.description.replace('{n}', String(target)),
      emoji: tmpl.emoji,
      target,
      current: 0,
      xpReward: 15 + target * 5,
      type: tmpl.type,
    };
  });
}

export function loadDailyMissions(): DailyMissionState {
  const today = getTodayString();
  try {
    const raw = localStorage.getItem(STORAGE_KEY + 'missions');
    if (raw) {
      const state: DailyMissionState = JSON.parse(raw);
      if (state.date === today) return state;
    }
  } catch { /* regenerate */ }

  // Generate new missions for today
  const state: DailyMissionState = {
    date: today,
    missions: generateMissions(),
    chestClaimed: false,
  };
  saveDailyMissions(state);
  return state;
}

export function saveDailyMissions(state: DailyMissionState): void {
  localStorage.setItem(STORAGE_KEY + 'missions', JSON.stringify(state));
}

export function updateMissionProgress(
  state: DailyMissionState,
  type: DailyMission['type'],
  increment: number
): DailyMissionState {
  return {
    ...state,
    missions: state.missions.map(m =>
      m.type === type ? { ...m, current: Math.min(m.target, m.current + increment) } : m
    ),
  };
}

// ============================================================
// Fullscreen API Helpers
// ============================================================

export function enterFullscreen(): void {
  try {
    const el = document.documentElement as any;
    if (el.requestFullscreen) el.requestFullscreen();
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else if (el.msRequestFullscreen) el.msRequestFullscreen();
  } catch { /* silently fail */ }
}

export function exitFullscreen(): void {
  try {
    const doc = document as any;
    if (doc.exitFullscreen) doc.exitFullscreen();
    else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
    else if (doc.msExitFullscreen) doc.msExitFullscreen();
  } catch { /* silently fail */ }
}
