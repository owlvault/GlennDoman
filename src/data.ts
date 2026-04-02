import { WordCategory, Badge } from './types';

// ============================================================
// Word Categories – Organized by topic and difficulty level
// Difficulty: 1 = ages 5-7, 2 = ages 8-11, 3 = ages 12-15
// ============================================================

export const categories: WordCategory[] = [
  {
    id: 'familia',
    name: 'Familia',
    emoji: '👨‍👩‍👧‍👦',
    type: 'reading',
    requiredLevel: 1,
    words: [
      { word: 'mamá', emoji: '👩', difficulty: 1 },
      { word: 'papá', emoji: '👨', difficulty: 1 },
      { word: 'bebé', emoji: '👶', difficulty: 1 },
      { word: 'abuelo', emoji: '👴', difficulty: 1 },
      { word: 'abuela', emoji: '👵', difficulty: 1 },
      { word: 'hermana', emoji: '👧', difficulty: 1 },
      { word: 'hermano', emoji: '👦', difficulty: 1 },
      { word: 'tío', emoji: '🧔', difficulty: 1 },
      { word: 'tía', emoji: '👩‍🦱', difficulty: 1 },
      { word: 'primo', emoji: '🧒', difficulty: 1 },
      { word: 'familia', emoji: '👨‍👩‍👧‍👦', difficulty: 2 },
      { word: 'sobrino', emoji: '👦', difficulty: 2 },
      { word: 'madrina', emoji: '🧚‍♀️', difficulty: 2 },
      { word: 'padrino', emoji: '🤵', difficulty: 2 },
      { word: 'bisabuelo', emoji: '👴', difficulty: 2 },
      { word: 'parentesco', emoji: '🔗', difficulty: 3 },
      { word: 'genealogía', emoji: '🌳', difficulty: 3 },
      { word: 'descendiente', emoji: '👣', difficulty: 3 },
    ],
  },
  {
    id: 'cuerpo',
    name: 'Cuerpo',
    emoji: '🧍',
    type: 'reading',
    requiredLevel: 1,
    words: [
      { word: 'mano', emoji: '✋', difficulty: 1 },
      { word: 'pie', emoji: '🦶', difficulty: 1 },
      { word: 'ojo', emoji: '👁️', difficulty: 1 },
      { word: 'nariz', emoji: '👃', difficulty: 1 },
      { word: 'boca', emoji: '👄', difficulty: 1 },
      { word: 'pelo', emoji: '💇', difficulty: 1 },
      { word: 'dedo', emoji: '☝️', difficulty: 1 },
      { word: 'brazo', emoji: '💪', difficulty: 1 },
      { word: 'pierna', emoji: '🦵', difficulty: 1 },
      { word: 'oreja', emoji: '👂', difficulty: 1 },
      { word: 'hombro', emoji: '🤷', difficulty: 2 },
      { word: 'codo', emoji: '💪', difficulty: 2 },
      { word: 'tobillo', emoji: '🦶', difficulty: 2 },
      { word: 'muñeca', emoji: '✊', difficulty: 2 },
      { word: 'columna', emoji: '🦴', difficulty: 2 },
      { word: 'esternón', emoji: '🦴', difficulty: 3 },
      { word: 'clavícula', emoji: '🦴', difficulty: 3 },
      { word: 'diafragma', emoji: '🫁', difficulty: 3 },
    ],
  },
  {
    id: 'animales',
    name: 'Animales',
    emoji: '🐾',
    type: 'reading',
    requiredLevel: 1,
    words: [
      { word: 'gato', emoji: '🐱', difficulty: 1 },
      { word: 'perro', emoji: '🐶', difficulty: 1 },
      { word: 'pez', emoji: '🐟', difficulty: 1 },
      { word: 'pato', emoji: '🦆', difficulty: 1 },
      { word: 'vaca', emoji: '🐄', difficulty: 1 },
      { word: 'león', emoji: '🦁', difficulty: 1 },
      { word: 'oso', emoji: '🐻', difficulty: 1 },
      { word: 'ratón', emoji: '🐭', difficulty: 1 },
      { word: 'caballo', emoji: '🐴', difficulty: 1 },
      { word: 'conejo', emoji: '🐰', difficulty: 1 },
      { word: 'mariposa', emoji: '🦋', difficulty: 2 },
      { word: 'delfín', emoji: '🐬', difficulty: 2 },
      { word: 'tortuga', emoji: '🐢', difficulty: 2 },
      { word: 'cocodrilo', emoji: '🐊', difficulty: 2 },
      { word: 'elefante', emoji: '🐘', difficulty: 2 },
      { word: 'ornitorrinco', emoji: '🦫', difficulty: 3 },
      { word: 'hipopótamo', emoji: '🦛', difficulty: 3 },
      { word: 'rinoceronte', emoji: '🦏', difficulty: 3 },
    ],
  },
  {
    id: 'colores',
    name: 'Colores',
    emoji: '🎨',
    type: 'reading',
    requiredLevel: 2,
    words: [
      { word: 'rojo', emoji: '🔴', difficulty: 1 },
      { word: 'azul', emoji: '🔵', difficulty: 1 },
      { word: 'verde', emoji: '🟢', difficulty: 1 },
      { word: 'rosa', emoji: '🩷', difficulty: 1 },
      { word: 'negro', emoji: '⚫', difficulty: 1 },
      { word: 'blanco', emoji: '⚪', difficulty: 1 },
      { word: 'amarillo', emoji: '🟡', difficulty: 1 },
      { word: 'naranja', emoji: '🟠', difficulty: 2 },
      { word: 'morado', emoji: '🟣', difficulty: 2 },
      { word: 'plateado', emoji: '🪙', difficulty: 2 },
      { word: 'dorado', emoji: '🥇', difficulty: 2 },
      { word: 'turquesa', emoji: '💎', difficulty: 2 },
      { word: 'escarlata', emoji: '❤️‍🔥', difficulty: 3 },
      { word: 'bermellón', emoji: '🔴', difficulty: 3 },
      { word: 'magenta', emoji: '🩷', difficulty: 3 },
    ],
  },
  {
    id: 'alimentos',
    name: 'Alimentos',
    emoji: '🍎',
    type: 'reading',
    requiredLevel: 3,
    words: [
      { word: 'pan', emoji: '🍞', difficulty: 1 },
      { word: 'leche', emoji: '🥛', difficulty: 1 },
      { word: 'arroz', emoji: '🍚', difficulty: 1 },
      { word: 'manzana', emoji: '🍎', difficulty: 1 },
      { word: 'huevo', emoji: '🥚', difficulty: 1 },
      { word: 'pollo', emoji: '🍗', difficulty: 1 },
      { word: 'queso', emoji: '🧀', difficulty: 1 },
      { word: 'sopa', emoji: '🍲', difficulty: 1 },
      { word: 'fresa', emoji: '🍓', difficulty: 1 },
      { word: 'plátano', emoji: '🍌', difficulty: 2 },
      { word: 'zanahoria', emoji: '🥕', difficulty: 2 },
      { word: 'espinaca', emoji: '🥬', difficulty: 2 },
      { word: 'chocolate', emoji: '🍫', difficulty: 2 },
      { word: 'almendra', emoji: '🌰', difficulty: 2 },
      { word: 'berenjena', emoji: '🍆', difficulty: 3 },
      { word: 'alcachofa', emoji: '🌿', difficulty: 3 },
      { word: 'frambuesa', emoji: '🫐', difficulty: 3 },
    ],
  },
  {
    id: 'acciones',
    name: 'Acciones',
    emoji: '🏃',
    type: 'reading',
    requiredLevel: 5,
    words: [
      { word: 'correr', emoji: '🏃', difficulty: 1 },
      { word: 'saltar', emoji: '🤸', difficulty: 1 },
      { word: 'comer', emoji: '🍽️', difficulty: 1 },
      { word: 'dormir', emoji: '😴', difficulty: 1 },
      { word: 'jugar', emoji: '🎮', difficulty: 1 },
      { word: 'leer', emoji: '📖', difficulty: 1 },
      { word: 'cantar', emoji: '🎤', difficulty: 1 },
      { word: 'bailar', emoji: '💃', difficulty: 1 },
      { word: 'nadar', emoji: '🏊', difficulty: 2 },
      { word: 'escribir', emoji: '✍️', difficulty: 2 },
      { word: 'dibujar', emoji: '🎨', difficulty: 2 },
      { word: 'construir', emoji: '🏗️', difficulty: 2 },
      { word: 'explorar', emoji: '🔭', difficulty: 2 },
      { word: 'investigar', emoji: '🔬', difficulty: 3 },
      { word: 'transformar', emoji: '🔄', difficulty: 3 },
      { word: 'experimentar', emoji: '🧪', difficulty: 3 },
    ],
  },
  {
    id: 'naturaleza',
    name: 'Naturaleza',
    emoji: '🌿',
    type: 'reading',
    requiredLevel: 7,
    words: [
      { word: 'sol', emoji: '☀️', difficulty: 1 },
      { word: 'luna', emoji: '🌙', difficulty: 1 },
      { word: 'agua', emoji: '💧', difficulty: 1 },
      { word: 'flor', emoji: '🌸', difficulty: 1 },
      { word: 'árbol', emoji: '🌳', difficulty: 1 },
      { word: 'nube', emoji: '☁️', difficulty: 1 },
      { word: 'río', emoji: '🏞️', difficulty: 1 },
      { word: 'montaña', emoji: '⛰️', difficulty: 2 },
      { word: 'volcán', emoji: '🌋', difficulty: 2 },
      { word: 'bosque', emoji: '🌲', difficulty: 2 },
      { word: 'relámpago', emoji: '⚡', difficulty: 2 },
      { word: 'arcoíris', emoji: '🌈', difficulty: 2 },
      { word: 'ecosistema', emoji: '🌍', difficulty: 3 },
      { word: 'fotosíntesis', emoji: '🌱', difficulty: 3 },
      { word: 'atmósfera', emoji: '🌫️', difficulty: 3 },
    ],
  },
  {
    id: 'numeros',
    name: 'Números',
    emoji: '🔢',
    type: 'reading',
    requiredLevel: 10,
    words: [
      { word: 'uno', emoji: '1️⃣', difficulty: 1 },
      { word: 'dos', emoji: '2️⃣', difficulty: 1 },
      { word: 'tres', emoji: '3️⃣', difficulty: 1 },
      { word: 'cinco', emoji: '5️⃣', difficulty: 1 },
      { word: 'diez', emoji: '🔟', difficulty: 1 },
      { word: 'cien', emoji: '💯', difficulty: 1 },
      { word: 'veinte', emoji: '🔢', difficulty: 2 },
      { word: 'cincuenta', emoji: '🔢', difficulty: 2 },
      { word: 'docena', emoji: '📦', difficulty: 2 },
      { word: 'centena', emoji: '💯', difficulty: 2 },
      { word: 'millar', emoji: '🔢', difficulty: 3 },
      { word: 'millón', emoji: '🤯', difficulty: 3 },
      { word: 'fracción', emoji: '➗', difficulty: 3 },
    ],
  },
];

// ============================================================
// Badges – Achievement definitions
// ============================================================

export const badges: Badge[] = [
  {
    id: 'first_session',
    name: '¡Primera sesión!',
    emoji: '🌟',
    description: 'Completaste tu primera sesión de lectura',
    condition: (p) => p.sessionsCompleted >= 1,
  },
  {
    id: 'five_sessions',
    name: 'Lector curioso',
    emoji: '📚',
    description: 'Completaste 5 sesiones',
    condition: (p) => p.sessionsCompleted >= 5,
  },
  {
    id: 'ten_sessions',
    name: 'Explorador de palabras',
    emoji: '🗺️',
    description: 'Completaste 10 sesiones',
    condition: (p) => p.sessionsCompleted >= 10,
  },
  {
    id: 'twenty_five_sessions',
    name: 'Maestro lector',
    emoji: '🎓',
    description: 'Completaste 25 sesiones',
    condition: (p) => p.sessionsCompleted >= 25,
  },
  {
    id: 'fifty_words',
    name: '50 palabras',
    emoji: '💫',
    description: 'Has leído 50 palabras diferentes',
    condition: (p) => p.totalWordsRead >= 50,
  },
  {
    id: 'hundred_words',
    name: '¡100 palabras!',
    emoji: '🏆',
    description: 'Has leído 100 palabras diferentes',
    condition: (p) => p.totalWordsRead >= 100,
  },
  {
    id: 'streak_3',
    name: 'Racha de 3 días',
    emoji: '🔥',
    description: '3 días consecutivos practicando',
    condition: (p) => p.bestStreak >= 3,
  },
  {
    id: 'streak_7',
    name: '¡Semana perfecta!',
    emoji: '⚡',
    description: '7 días consecutivos practicando',
    condition: (p) => p.bestStreak >= 7,
  },
  {
    id: 'streak_14',
    name: 'Imparable',
    emoji: '🚀',
    description: '14 días consecutivos practicando',
    condition: (p) => p.bestStreak >= 14,
  },
  {
    id: 'level_5',
    name: 'Nivel 5',
    emoji: '⭐',
    description: 'Alcanzaste el nivel 5',
    condition: (p) => p.level >= 5,
  },
  {
    id: 'level_10',
    name: 'Nivel 10',
    emoji: '👑',
    description: 'Alcanzaste el nivel 10',
    condition: (p) => p.level >= 10,
  },
  {
    id: 'star_collector',
    name: 'Coleccionista de estrellas',
    emoji: '✨',
    description: 'Ganaste 50 estrellas en total',
    condition: (p) => p.starsEarned >= 50,
  },
  {
    id: 'perfect_3',
    name: 'Triple perfecto',
    emoji: '🎯',
    description: '3 retos perfectos',
    condition: (p) => p.perfectChallenges >= 3,
  },
  {
    id: 'challenge_10',
    name: 'Retador experto',
    emoji: '🧠',
    description: 'Completaste 10 retos',
    condition: (p) => p.challengesCompleted >= 10,
  },
];

// ============================================================
// XP System – Progressive curve
// ============================================================

/** XP required to reach the given level (from level-1) */
export function xpForLevel(level: number): number {
  return 50 + level * 15;
}

/** Calculate total XP needed from 0 to reach a given level */
export function totalXpForLevel(level: number): number {
  let total = 0;
  for (let i = 1; i < level; i++) total += xpForLevel(i);
  return total;
}

/** Get current level and XP within that level from total XP */
export function getLevelFromXP(totalXP: number): { level: number; xpInLevel: number; xpNeeded: number } {
  let level = 1;
  let remaining = totalXP;
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level++;
  }
  return { level, xpInLevel: remaining, xpNeeded: xpForLevel(level) };
}

export const XP_PER_SESSION = 25;
export const XP_PER_CHALLENGE_CORRECT = 15;
export const XP_MIN_CHALLENGE_ATTEMPT = 5;
export const DAILY_CHEST_BONUS_XP = 50;

// ============================================================
// Age-tier configuration
// ============================================================

export const AGE_TIER_CONFIG = {
  'age-5-7': {
    label: 'Explorer',
    mascot: '🦁',
    mascotName: 'Leo',
    messages: {
      welcome: '¡Hola, amiguito! 🎉',
      sessionComplete: '¡Increíble! ¡Eres un campeón! 🌟',
      challengeCorrect: '¡Sííí! ¡Lo lograste! 🎊',
      challengeWrong: '¡Casi! ¡Intentemos otra! 💪',
      levelUp: '¡WOOOW! ¡Subiste de nivel! 🚀',
      streak: '¡Llevas {n} días seguidos! ¡Genial! 🔥',
      countdown: '¡Prepárate!',
    },
    bitFontSize: '18vw',
    maxDifficulty: 1 as const,
  },
  'age-8-11': {
    label: 'Adventurer',
    mascot: '🚀',
    mascotName: 'Nova',
    messages: {
      welcome: '¡Bienvenido, explorador! 🗺️',
      sessionComplete: '¡Buen trabajo, explorador! ⭐',
      challengeCorrect: '¡Excelente! ¡Eso estuvo genial! 🎯',
      challengeWrong: '¡Casi lo tienes! ¡Otra vez! 💫',
      levelUp: '¡Nivel desbloqueado! ¡Sigue así! 🏆',
      streak: '¡{n} días de racha! ¡Imparable! 🔥',
      countdown: '¡Prepárate, explorador!',
    },
    bitFontSize: '15vw',
    maxDifficulty: 2 as const,
  },
  'age-12-15': {
    label: 'Champion',
    mascot: '🎯',
    mascotName: 'Apex',
    messages: {
      welcome: 'Bienvenido de vuelta.',
      sessionComplete: 'Sesión completada. Excelente rendimiento.',
      challengeCorrect: 'Correcto. Bien hecho.',
      challengeWrong: 'No exactamente. Vamos con la siguiente.',
      levelUp: 'Nuevo nivel alcanzado. Categorías desbloqueadas.',
      streak: 'Racha de {n} días. Mantén el ritmo.',
      countdown: 'Iniciando sesión...',
    },
    bitFontSize: '12vw',
    maxDifficulty: 3 as const,
  },
};

export type TierConfig = (typeof AGE_TIER_CONFIG)[keyof typeof AGE_TIER_CONFIG];

// ============================================================
// Daily Mission Templates
// ============================================================

export const MISSION_TEMPLATES = [
  { type: 'sessions' as const, description: 'Completa {n} sesiones', emoji: '📖', targets: [1, 2, 3] },
  { type: 'stars' as const, description: 'Gana {n} estrellas', emoji: '⭐', targets: [2, 3, 5] },
  { type: 'challenges' as const, description: 'Completa {n} retos', emoji: '🎯', targets: [1, 2, 3] },
  { type: 'words' as const, description: 'Lee {n} palabras', emoji: '📚', targets: [10, 15, 25] },
];

// ============================================================
// Word Emoji Helpers
// ============================================================

/** Build a flat word→emoji map from all categories for quick lookup */
const _wordEmojiCache: Record<string, string> = {};
function _ensureCache() {
  if (Object.keys(_wordEmojiCache).length > 0) return;
  for (const cat of categories) {
    for (const w of cat.words) {
      _wordEmojiCache[w.word] = w.emoji;
    }
  }
}

/** Get the emoji for a given word. Returns '📝' as fallback. */
export function getWordEmoji(word: string): string {
  _ensureCache();
  return _wordEmojiCache[word] || '📝';
}

/** Build a word→emoji map for an array of words (used in sessions) */
export function buildWordEmojiMap(words: string[]): Record<string, string> {
  _ensureCache();
  const map: Record<string, string> = {};
  for (const w of words) {
    map[w] = _wordEmojiCache[w] || '📝';
  }
  return map;
}


