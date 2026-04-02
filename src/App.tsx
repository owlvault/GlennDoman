import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, GameProgress, UserProfile, AgeTier, WordCategory, WordItem } from './types';
import { categories, badges, XP_PER_LEVEL, XP_PER_SESSION, XP_PER_CHALLENGE_CORRECT, STARS_PER_SESSION, AGE_TIER_CONFIG } from './data';
import { loadProfile, saveProfile, loadProgress, saveProgress, getAgeTier, resetAllData, updateStreak } from './storage';

// ============================================================
// Main App Component
// ============================================================
export default function App() {
  const [state, setState] = useState<AppState>(() => {
    const profile = loadProfile();
    const progress = loadProgress();
    const ageTier = profile ? getAgeTier(profile.age) : 'age-8-11';
    return {
      profile,
      progress,
      currentPage: profile ? 'categories' : 'welcome',
      selectedCategory: null,
      ageTier,
    };
  });

  // Session state
  const [sessionWords, setSessionWords] = useState<string[]>([]);
  const [currentBitIndex, setCurrentBitIndex] = useState(0);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);

  // Challenge state
  const [challengeWords, setChallengeWords] = useState<string[]>([]);
  const [challengeOptions, setChallengeOptions] = useState<string[]>([]);
  const [challengeTarget, setChallengeTarget] = useState('');
  const [challengeScore, setChallengeScore] = useState(0);
  const [challengeTotal, setChallengeTotal] = useState(0);
  const [challengeRound, setChallengeRound] = useState(0);
  const [challengeFeedback, setChallengeFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [challengeDone, setChallengeDone] = useState(false);

  // Level up modal
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newBadges, setNewBadges] = useState<string[]>([]);

  // Apply age theme to body
  useEffect(() => {
    document.body.className = state.ageTier;
  }, [state.ageTier]);

  const config = AGE_TIER_CONFIG[state.ageTier];

  // ---- Navigation ----
  const goTo = useCallback((page: AppState['currentPage']) => {
    setState(s => ({ ...s, currentPage: page }));
  }, []);

  // ---- Profile ----
  const createProfile = useCallback((name: string, age: number) => {
    const profile: UserProfile = { name, age, createdAt: Date.now() };
    saveProfile(profile);
    const ageTier = getAgeTier(age);
    setState(s => ({ ...s, profile, ageTier, currentPage: 'categories' }));
  }, []);

  const updateProfile = useCallback((name: string, age: number) => {
    const profile: UserProfile = { name, age, createdAt: state.profile?.createdAt || Date.now() };
    saveProfile(profile);
    const ageTier = getAgeTier(age);
    setState(s => ({ ...s, profile, ageTier }));
  }, [state.profile]);

  // ---- Progress helpers ----
  const addXP = useCallback((amount: number) => {
    setState(s => {
      let newProgress = { ...s.progress, xp: s.progress.xp + amount };
      const newLevel = Math.floor(newProgress.xp / XP_PER_LEVEL) + 1;
      let leveledUp = false;
      if (newLevel > newProgress.level) {
        leveledUp = true;
        newProgress.level = newLevel;
      }

      // Check badges
      const earned: string[] = [];
      badges.forEach(b => {
        if (!newProgress.badges.includes(b.id) && b.condition(newProgress)) {
          newProgress.badges.push(b.id);
          earned.push(b.id);
        }
      });

      saveProgress(newProgress);

      if (leveledUp) setShowLevelUp(true);
      if (earned.length > 0) setNewBadges(earned);

      return { ...s, progress: newProgress };
    });
  }, []);

  // ---- Start Session ----
  const startSession = useCallback((categoryId: string) => {
    const cat = categories.find(c => c.id === categoryId);
    if (!cat) return;

    // Filter words by age difficulty
    const maxDiff = config.maxDifficulty;
    const available = cat.words.filter(w => w.difficulty <= maxDiff);

    // Pick 5 random words for session
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    const sessionW = shuffled.slice(0, 5).map(w => w.word);

    setSessionWords(sessionW);
    setCurrentBitIndex(0);
    setIsSessionActive(true);
    setSessionComplete(false);
    setState(s => ({ ...s, selectedCategory: categoryId, currentPage: 'session' }));
  }, [config.maxDifficulty]);

  // ---- Complete Session ----
  const completeSession = useCallback(() => {
    setIsSessionActive(false);
    setSessionComplete(true);

    setState(s => {
      let newP = { ...s.progress };
      newP = updateStreak(newP);
      newP.sessionsCompleted += 1;
      newP.totalWordsRead += sessionWords.length;
      newP.starsEarned += STARS_PER_SESSION;
      newP.xp += XP_PER_SESSION;

      // Update category progress
      if (s.selectedCategory) {
        newP.categoryProgress[s.selectedCategory] =
          (newP.categoryProgress[s.selectedCategory] || 0) + sessionWords.length;
      }

      const newLevel = Math.floor(newP.xp / XP_PER_LEVEL) + 1;
      if (newLevel > newP.level) {
        newP.level = newLevel;
        setShowLevelUp(true);
      }

      // Check badges
      const earned: string[] = [];
      badges.forEach(b => {
        if (!newP.badges.includes(b.id) && b.condition(newP)) {
          newP.badges.push(b.id);
          earned.push(b.id);
        }
      });
      if (earned.length > 0) setNewBadges(earned);

      saveProgress(newP);
      return { ...s, progress: newP };
    });
  }, [sessionWords]);

  // ---- Start Challenge ----
  const startChallenge = useCallback(() => {
    if (sessionWords.length < 2) return;

    setChallengeWords(sessionWords);
    setChallengeRound(0);
    setChallengeScore(0);
    setChallengeTotal(Math.min(sessionWords.length, 4));
    setChallengeDone(false);
    setChallengeFeedback(null);

    // Set up first round
    const target = sessionWords[0];
    const others = sessionWords.filter(w => w !== target).sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = [target, ...others].sort(() => Math.random() - 0.5);
    setChallengeTarget(target);
    setChallengeOptions(opts);

    goTo('challenge');
  }, [sessionWords, goTo]);

  // ---- Answer Challenge ----
  const answerChallenge = useCallback((answer: string) => {
    const isCorrect = answer === challengeTarget;
    setChallengeFeedback(isCorrect ? 'correct' : 'wrong');

    let newScore = challengeScore;
    if (isCorrect) {
      newScore = challengeScore + 1;
      setChallengeScore(newScore);
      addXP(XP_PER_CHALLENGE_CORRECT);
    }

    setTimeout(() => {
      setChallengeFeedback(null);
      const nextRound = challengeRound + 1;

      if (nextRound >= challengeTotal) {
        setChallengeDone(true);
        return;
      }

      setChallengeRound(nextRound);
      const available = challengeWords.filter((_, i) => i !== challengeRound);
      const target = challengeWords[nextRound];
      const others = challengeWords.filter(w => w !== target).sort(() => Math.random() - 0.5).slice(0, 3);
      const opts = [target, ...others].sort(() => Math.random() - 0.5);
      setChallengeTarget(target);
      setChallengeOptions(opts);
    }, 1200);
  }, [challengeTarget, challengeScore, challengeRound, challengeTotal, challengeWords, addXP]);

  // ---- Reset ----
  const handleReset = useCallback(() => {
    resetAllData();
    setState({
      profile: null,
      progress: loadProgress(),
      currentPage: 'welcome',
      selectedCategory: null,
      ageTier: 'age-8-11',
    });
  }, []);

  // ---- Render ----
  return (
    <>
      {state.currentPage !== 'session' && !isSessionActive && (
        <header style={{
          padding: 'var(--space-md) var(--space-lg)',
          background: 'var(--bg-secondary)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
            <span style={{ fontSize: '1.6rem' }}>{config.mascot}</span>
            <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>GlenDoman Reader</span>
          </div>
          {state.profile && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
              <span className="badge badge-gold">⭐ {state.progress.starsEarned}</span>
              <span className="badge badge-green">Nv.{state.progress.level}</span>
              {state.progress.currentStreak > 0 && (
                <span style={{ fontSize: '1.2rem' }} title={`Racha: ${state.progress.currentStreak} días`}>
                  🔥{state.progress.currentStreak}
                </span>
              )}
            </div>
          )}
        </header>
      )}

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {state.currentPage === 'welcome' && (
          <WelcomePage
            config={config}
            ageTier={state.ageTier}
            onStart={createProfile}
          />
        )}
        {state.currentPage === 'categories' && state.profile && (
          <CategoryPage
            profile={state.profile}
            progress={state.progress}
            config={config}
            ageTier={state.ageTier}
            onSelectCategory={startSession}
          />
        )}
        {state.currentPage === 'session' && (
          <SessionPage
            words={sessionWords}
            currentIndex={currentBitIndex}
            isActive={isSessionActive}
            isComplete={sessionComplete}
            config={config}
            ageTier={state.ageTier}
            progress={state.progress}
            onNextBit={() => {
              if (currentBitIndex < sessionWords.length - 1) {
                setCurrentBitIndex(i => i + 1);
              } else {
                completeSession();
              }
            }}
            onStartChallenge={startChallenge}
            onGoCategories={() => goTo('categories')}
          />
        )}
        {state.currentPage === 'challenge' && (
          <ChallengePage
            options={challengeOptions}
            target={challengeTarget}
            round={challengeRound}
            total={challengeTotal}
            score={challengeScore}
            feedback={challengeFeedback}
            isDone={challengeDone}
            config={config}
            ageTier={state.ageTier}
            onAnswer={answerChallenge}
            onFinish={() => goTo('categories')}
            onGoProgress={() => goTo('progress')}
          />
        )}
        {state.currentPage === 'progress' && (
          <ProgressPage
            progress={state.progress}
            config={config}
            ageTier={state.ageTier}
          />
        )}
        {state.currentPage === 'settings' && state.profile && (
          <SettingsPage
            profile={state.profile}
            progress={state.progress}
            onUpdate={updateProfile}
            onReset={handleReset}
            onBack={() => goTo('categories')}
          />
        )}
      </main>

      {state.profile && state.currentPage !== 'session' && !isSessionActive && (
        <nav className="navbar">
          <button className={`nav-item ${state.currentPage === 'categories' ? 'active' : ''}`} onClick={() => goTo('categories')}>
            <span className="nav-icon">📖</span>
            <span>Leer</span>
          </button>
          <button className={`nav-item ${state.currentPage === 'progress' ? 'active' : ''}`} onClick={() => goTo('progress')}>
            <span className="nav-icon">🏆</span>
            <span>Logros</span>
          </button>
          <button className={`nav-item ${state.currentPage === 'settings' ? 'active' : ''}`} onClick={() => goTo('settings')}>
            <span className="nav-icon">⚙️</span>
            <span>Config</span>
          </button>
        </nav>
      )}

      {/* Level Up Modal */}
      {showLevelUp && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }} onClick={() => setShowLevelUp(false)}>
          <div className="animate-bounce-in" style={{
            background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)',
            padding: 'var(--space-2xl)', textAlign: 'center', maxWidth: '360px',
            border: '2px solid rgba(255,215,0,0.3)', boxShadow: '0 0 60px rgba(255,215,0,0.2)',
          }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: '4rem', marginBottom: 'var(--space-md)' }}>🎉</div>
            <h2 style={{ background: 'var(--gradient-gold)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {config.messages.levelUp}
            </h2>
            <p style={{ fontSize: '3rem', fontWeight: 800, margin: 'var(--space-md) 0' }}>
              Nivel {state.progress.level}
            </p>
            <ConfettiEffect />
            <button className="btn btn-gold" onClick={() => setShowLevelUp(false)} style={{ marginTop: 'var(--space-md)' }}>
              ¡Genial!
            </button>
          </div>
        </div>
      )}

      {/* New Badge Modal */}
      {newBadges.length > 0 && !showLevelUp && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }} onClick={() => setNewBadges([])}>
          <div className="animate-bounce-in" style={{
            background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)',
            padding: 'var(--space-2xl)', textAlign: 'center', maxWidth: '360px',
            border: '2px solid rgba(108,99,255,0.3)', boxShadow: '0 0 40px rgba(108,99,255,0.2)',
          }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>🏅</div>
            <h3>¡Nueva insignia!</h3>
            {newBadges.map(bId => {
              const b = badges.find(x => x.id === bId);
              if (!b) return null;
              return (
                <div key={bId} style={{ margin: 'var(--space-md) 0' }}>
                  <div style={{ fontSize: '3rem' }}>{b.emoji}</div>
                  <h4>{b.name}</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{b.description}</p>
                </div>
              );
            })}
            <button className="btn btn-primary" onClick={() => setNewBadges([])} style={{ marginTop: 'var(--space-md)' }}>
              ¡Increíble!
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ============================================================
// Confetti Effect Component
// ============================================================
function ConfettiEffect() {
  const colors = ['#ffd700', '#ff6584', '#6c63ff', '#00d68f', '#ff9f43', '#a78bfa'];
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 999 }}>
      {Array.from({ length: 30 }).map((_, i) => (
        <div key={i} style={{
          position: 'absolute',
          left: `${Math.random() * 100}%`,
          top: '-10px',
          width: `${6 + Math.random() * 8}px`,
          height: `${6 + Math.random() * 8}px`,
          background: colors[i % colors.length],
          borderRadius: Math.random() > 0.5 ? '50%' : '2px',
          animation: `confetti-fall ${2 + Math.random() * 3}s ease-in forwards`,
          animationDelay: `${Math.random() * 0.5}s`,
        }} />
      ))}
    </div>
  );
}

// ============================================================
// Welcome Page
// ============================================================
function WelcomePage({ config, ageTier, onStart }: {
  config: typeof AGE_TIER_CONFIG['age-8-11'];
  ageTier: AgeTier;
  onStart: (name: string, age: number) => void;
}) {
  const [name, setName] = useState('');
  const [age, setAge] = useState(7);

  return (
    <div className="page-center">
      <div className="animate-slide-up" style={{ maxWidth: '480px', width: '100%' }}>
        <div className="animate-float" style={{ fontSize: '5rem', marginBottom: 'var(--space-lg)' }}>
          {config.mascot}
        </div>
        <h1 style={{
          background: 'var(--gradient-hero)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          marginBottom: 'var(--space-sm)',
        }}>
          GlenDoman Reader
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-2xl)', fontSize: '1.1rem' }}>
          ¡Aprende a leer jugando! 🎮📚
        </p>

        <div className="glass-card" style={{ textAlign: 'left' }}>
          <label style={{ display: 'block', marginBottom: 'var(--space-md)' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-xs)' }}>
              ¿Cómo te llamas?
            </span>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Tu nombre..."
              style={{
                width: '100%', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)',
                background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.1)',
                color: 'var(--text-primary)', fontFamily: 'var(--font-family)', fontSize: '1rem',
                outline: 'none', transition: 'border var(--transition-fast)',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--accent-primary)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
          </label>
          <label style={{ display: 'block', marginBottom: 'var(--space-lg)' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-xs)' }}>
              ¿Cuántos años tienes? — <strong style={{ color: 'var(--accent-primary)', fontSize: '1.3rem' }}>{age}</strong>
            </span>
            <input
              type="range" min={5} max={15} value={age}
              onChange={e => setAge(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <span>5 años</span><span>10 años</span><span>15 años</span>
            </div>
          </label>
          <button
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
            disabled={!name.trim()}
            onClick={() => name.trim() && onStart(name.trim(), age)}
          >
            ¡Empezar aventura! 🚀
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Category Page
// ============================================================
function CategoryPage({ profile, progress, config, ageTier, onSelectCategory }: {
  profile: UserProfile;
  progress: GameProgress;
  config: typeof AGE_TIER_CONFIG['age-8-11'];
  ageTier: AgeTier;
  onSelectCategory: (id: string) => void;
}) {
  return (
    <div className="page">
      <div className="animate-slide-up" style={{ marginBottom: 'var(--space-xl)' }}>
        <h2 style={{ marginBottom: 'var(--space-xs)' }}>
          {config.messages.welcome.replace('{name}', profile.name)}
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          {profile.name}, elige una categoría para practicar
        </p>
      </div>

      {/* XP Progress Bar */}
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 'var(--space-xs)' }}>
          <span>Nivel {progress.level}</span>
          <span style={{ color: 'var(--text-secondary)' }}>
            {progress.xp % XP_PER_LEVEL}/{XP_PER_LEVEL} XP
          </span>
        </div>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${(progress.xp % XP_PER_LEVEL) / XP_PER_LEVEL * 100}%` }} />
        </div>
      </div>

      {/* Category Grid */}
      <div className="grid-2">
        {categories.map((cat, i) => {
          const isLocked = progress.level < cat.requiredLevel;
          const wordsRead = progress.categoryProgress[cat.id] || 0;
          const maxDiff = config.maxDifficulty;
          const totalInTier = cat.words.filter(w => w.difficulty <= maxDiff).length;
          const progressPct = Math.min(100, Math.round((wordsRead / Math.max(totalInTier, 1)) * 100));

          return (
            <button
              key={cat.id}
              className="glass-card"
              onClick={() => !isLocked && onSelectCategory(cat.id)}
              disabled={isLocked}
              style={{
                cursor: isLocked ? 'not-allowed' : 'pointer',
                opacity: isLocked ? 0.4 : 1,
                border: 'none',
                textAlign: 'center',
                transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
                animation: `slide-up 0.4s ease-out ${i * 0.08}s both`,
                position: 'relative',
                overflow: 'hidden',
              }}
              onMouseEnter={e => {
                if (!isLocked) {
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)';
                  (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-glow)';
                }
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.transform = '';
                (e.currentTarget as HTMLElement).style.boxShadow = '';
              }}
            >
              {isLocked && (
                <div style={{
                  position: 'absolute', top: 'var(--space-xs)', right: 'var(--space-xs)',
                  fontSize: '0.75rem', background: 'rgba(255,255,255,0.1)',
                  borderRadius: 'var(--radius-full)', padding: '2px 8px',
                }}>
                  🔒 Nv.{cat.requiredLevel}
                </div>
              )}
              <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-sm)' }}>{cat.emoji}</div>
              <h4 style={{ marginBottom: 'var(--space-sm)' }}>{cat.name}</h4>
              {!isLocked && (
                <>
                  <div className="progress-bar-track" style={{ height: '6px', marginBottom: '4px' }}>
                    <div className="progress-bar-fill" style={{ width: `${progressPct}%` }} />
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {wordsRead} palabras
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// Session Page (Doman Bit Display)
// ============================================================
function SessionPage({ words, currentIndex, isActive, isComplete, config, ageTier, progress, onNextBit, onStartChallenge, onGoCategories }: {
  words: string[];
  currentIndex: number;
  isActive: boolean;
  isComplete: boolean;
  config: typeof AGE_TIER_CONFIG['age-8-11'];
  ageTier: AgeTier;
  progress: GameProgress;
  onNextBit: () => void;
  onStartChallenge: () => void;
  onGoCategories: () => void;
}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-advance bits with Doman timing
  useEffect(() => {
    if (!isActive || isComplete) return;

    timerRef.current = setTimeout(() => {
      onNextBit();
    }, 800); // 800ms per bit – Doman standard

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentIndex, isActive, isComplete, onNextBit]);

  if (isComplete) {
    return (
      <div className="page-center">
        <div className="animate-bounce-in" style={{ maxWidth: '480px' }}>
          <div style={{ fontSize: '4rem', marginBottom: 'var(--space-md)' }}>
            {ageTier === 'age-5-7' ? '🌟🎉🌟' : ageTier === 'age-8-11' ? '⭐🚀⭐' : '✅'}
          </div>
          <h2 style={{ marginBottom: 'var(--space-sm)' }}>{config.messages.sessionComplete}</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
            {words.length} palabras practicadas
          </p>

          {/* Stars earned */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-xl)' }}>
            {[1, 2, 3].map(i => (
              <span key={i} style={{
                fontSize: '2.5rem',
                animation: `star-burst 0.6s ease-out ${i * 0.2}s both`,
                filter: i <= STARS_PER_SESSION ? 'none' : 'grayscale(1) opacity(0.3)',
              }}>⭐</span>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-lg" onClick={onStartChallenge}>
              🎯 ¿Quieres un reto?
            </button>
            <button className="btn btn-ghost" onClick={onGoCategories}>
              Volver a categorías
            </button>
          </div>
        </div>
        <ConfettiEffect />
      </div>
    );
  }

  // Active Doman Session – STRICT Doman rules:
  // White bg, Red text, massive, no transitions, no distractions
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 500,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      backgroundColor: '#FFFFFF', // DOMAN: Pure white
      margin: 0, padding: 0, overflow: 'hidden',
    }}>
      {/* Bit Display – NO transitions, NO fade, direct cut */}
      <span style={{
        color: '#FF0000', // DOMAN: Pure red
        fontSize: config.bitFontSize, // Age-adjusted massive size
        fontWeight: 'bold',
        fontFamily: 'Arial, Helvetica, sans-serif', // DOMAN: sans-serif bold
        textTransform: 'lowercase' as const, // DOMAN: lowercase
        userSelect: 'none',
        letterSpacing: '0.02em',
      }}>
        {words[currentIndex]}
      </span>

      {/* Minimal progress indicator – small, unobtrusive */}
      <div style={{
        position: 'absolute', bottom: '20px',
        display: 'flex', gap: '8px',
      }}>
        {words.map((_, i) => (
          <div key={i} style={{
            width: '10px', height: '10px', borderRadius: '50%',
            background: i <= currentIndex ? '#FF0000' : '#e0e0e0',
          }} />
        ))}
      </div>
    </div>
  );
}

// ============================================================
// Challenge Page
// ============================================================
function ChallengePage({ options, target, round, total, score, feedback, isDone, config, ageTier, onAnswer, onFinish, onGoProgress }: {
  options: string[];
  target: string;
  round: number;
  total: number;
  score: number;
  feedback: 'correct' | 'wrong' | null;
  isDone: boolean;
  config: typeof AGE_TIER_CONFIG['age-8-11'];
  ageTier: AgeTier;
  onAnswer: (answer: string) => void;
  onFinish: () => void;
  onGoProgress: () => void;
}) {
  if (isDone) {
    const perfect = score === total;
    return (
      <div className="page-center">
        <div className="animate-bounce-in" style={{ maxWidth: '420px' }}>
          <div style={{ fontSize: '4rem', marginBottom: 'var(--space-md)' }}>
            {perfect ? '🏆' : score > 0 ? '⭐' : '💪'}
          </div>
          <h2 style={{ marginBottom: 'var(--space-sm)' }}>
            {perfect ? '¡Perfecto!' : score > total / 2 ? '¡Muy bien!' : '¡Buen intento!'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', marginBottom: 'var(--space-lg)' }}>
            {score} de {total} {ageTier === 'age-5-7' ? '¡Eres increíble!' : 'respuestas correctas'}
          </p>
          <p style={{ color: 'var(--accent-gold)', fontWeight: 700, marginBottom: 'var(--space-xl)' }}>
            +{score * XP_PER_CHALLENGE_CORRECT} XP ganados
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={onFinish}>Seguir practicando</button>
            <button className="btn btn-ghost" onClick={onGoProgress}>Ver logros</button>
          </div>
        </div>
        {perfect && <ConfettiEffect />}
      </div>
    );
  }

  return (
    <div className="page-center">
      <div style={{ maxWidth: '500px', width: '100%' }}>
        {/* Progress */}
        <div style={{ marginBottom: 'var(--space-xl)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-xs)', fontSize: '0.9rem' }}>
            <span>Reto {round + 1} de {total}</span>
            <span style={{ color: 'var(--accent-gold)' }}>⭐ {score}</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${((round) / total) * 100}%` }} />
          </div>
        </div>

        {/* Question */}
        <div className="animate-slide-up" style={{ marginBottom: 'var(--space-2xl)' }}>
          <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>🤔</div>
          <h3 style={{ marginBottom: 'var(--space-sm)' }}>
            {ageTier === 'age-5-7'
              ? '¿Cuál de estas palabras viste?'
              : ageTier === 'age-8-11'
                ? '¿Recuerdas esta palabra?'
                : '¿Qué palabra se mostró?'}
          </h3>

          {/* Show the target word briefly for hint */}
          <p style={{
            color: 'var(--accent-primary)', fontSize: '1.5rem', fontWeight: 700,
            background: 'rgba(108,99,255,0.1)', borderRadius: 'var(--radius-md)',
            padding: 'var(--space-sm) var(--space-md)', display: 'inline-block',
          }}>
            ¿"{target}"?
          </p>
        </div>

        {/* Options */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
          {options.map((opt, i) => {
            let bg = 'var(--gradient-glass)';
            let border = '2px solid rgba(255,255,255,0.1)';
            let extraStyle = {};

            if (feedback && opt === target) {
              bg = 'rgba(0,214,143,0.2)';
              border = '2px solid var(--accent-green)';
              extraStyle = { animation: 'bounce-in 0.4s ease-out' };
            } else if (feedback === 'wrong' && opt !== target) {
              bg = 'rgba(255,100,130,0.1)';
            }

            return (
              <button
                key={opt + i}
                onClick={() => !feedback && onAnswer(opt)}
                disabled={!!feedback}
                className="glass-card"
                style={{
                  cursor: feedback ? 'default' : 'pointer',
                  border,
                  background: bg,
                  fontSize: ageTier === 'age-5-7' ? '1.3rem' : '1.1rem',
                  fontWeight: 700,
                  textAlign: 'center',
                  transition: 'transform var(--transition-fast)',
                  ...extraStyle,
                }}
                onMouseEnter={e => { if (!feedback) (e.currentTarget as HTMLElement).style.transform = 'scale(1.03)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ''; }}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {/* Feedback */}
        {feedback && (
          <div className="animate-bounce-in" style={{
            marginTop: 'var(--space-lg)', padding: 'var(--space-md)',
            borderRadius: 'var(--radius-md)', textAlign: 'center',
            background: feedback === 'correct' ? 'rgba(0,214,143,0.15)' : 'rgba(255,100,130,0.15)',
            color: feedback === 'correct' ? 'var(--accent-green)' : 'var(--accent-secondary)',
            fontWeight: 700, fontSize: '1.1rem',
          }}>
            {feedback === 'correct' ? config.messages.challengeCorrect : config.messages.challengeWrong}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// Progress Page
// ============================================================
function ProgressPage({ progress, config, ageTier }: {
  progress: GameProgress;
  config: typeof AGE_TIER_CONFIG['age-8-11'];
  ageTier: AgeTier;
}) {
  const earnedBadges = badges.filter(b => progress.badges.includes(b.id));
  const lockedBadges = badges.filter(b => !progress.badges.includes(b.id));

  return (
    <div className="page">
      <h2 className="animate-slide-up" style={{ marginBottom: 'var(--space-xl)' }}>
        🏆 Tu Progreso
      </h2>

      {/* Stats Row */}
      <div className="grid-3 animate-slide-up" style={{ marginBottom: 'var(--space-xl)' }}>
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem' }}>📖</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
            {progress.totalWordsRead}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Palabras</div>
        </div>
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem' }}>🔥</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-orange)' }}>
            {progress.currentStreak}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Racha</div>
        </div>
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem' }}>⭐</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-gold)' }}>
            {progress.starsEarned}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Estrellas</div>
        </div>
      </div>

      {/* Level & XP */}
      <div className="glass-card animate-slide-up" style={{ marginBottom: 'var(--space-xl)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-sm)' }}>
          <h4>Nivel {progress.level}</h4>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {progress.xp % XP_PER_LEVEL}/{XP_PER_LEVEL} XP
          </span>
        </div>
        <div className="progress-bar-track" style={{ height: '16px' }}>
          <div className="progress-bar-fill" style={{
            width: `${(progress.xp % XP_PER_LEVEL) / XP_PER_LEVEL * 100}%`,
            background: 'var(--gradient-gold)',
          }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 'var(--space-xs)' }}>
          <span>{progress.sessionsCompleted} sesiones completadas</span>
          <span>Mejor racha: {progress.bestStreak} días</span>
        </div>
      </div>

      {/* Category Progress */}
      <div className="animate-slide-up" style={{ marginBottom: 'var(--space-xl)' }}>
        <h3 style={{ marginBottom: 'var(--space-md)' }}>📊 Progreso por Categoría</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
          {categories.map(cat => {
            const wordsRead = progress.categoryProgress[cat.id] || 0;
            if (wordsRead === 0) return null;
            return (
              <div key={cat.id} className="glass-card" style={{ padding: 'var(--space-sm) var(--space-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span>{cat.emoji} {cat.name}</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{wordsRead} palabras</span>
                </div>
                <div className="progress-bar-track" style={{ height: '6px' }}>
                  <div className="progress-bar-fill" style={{
                    width: `${Math.min(100, (wordsRead / cat.words.length) * 100)}%`,
                    background: 'var(--gradient-success)',
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Badges */}
      <div className="animate-slide-up">
        <h3 style={{ marginBottom: 'var(--space-md)' }}>🏅 Insignias</h3>
        {earnedBadges.length > 0 && (
          <div className="grid-3" style={{ marginBottom: 'var(--space-lg)' }}>
            {earnedBadges.map(b => (
              <div key={b.id} className="glass-card" style={{
                textAlign: 'center', border: '1px solid rgba(255,215,0,0.2)',
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '4px' }}>{b.emoji}</div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>{b.name}</div>
              </div>
            ))}
          </div>
        )}
        {lockedBadges.length > 0 && (
          <>
            <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 'var(--space-sm)' }}>
              Por desbloquear
            </h4>
            <div className="grid-3">
              {lockedBadges.map(b => (
                <div key={b.id} className="glass-card" style={{
                  textAlign: 'center', opacity: 0.4, filter: 'grayscale(1)',
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '4px' }}>{b.emoji}</div>
                  <div style={{ fontSize: '0.8rem' }}>{b.name}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{b.description}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================
// Settings Page
// ============================================================
function SettingsPage({ profile, progress, onUpdate, onReset, onBack }: {
  profile: UserProfile;
  progress: GameProgress;
  onUpdate: (name: string, age: number) => void;
  onReset: () => void;
  onBack: () => void;
}) {
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className="page">
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)' }}>
        <button className="btn btn-ghost" onClick={onBack} style={{ padding: 'var(--space-sm)' }}>
          ← Volver
        </button>
        <h2>⚙️ Configuración</h2>
      </div>

      <div className="glass-card animate-slide-up" style={{ marginBottom: 'var(--space-xl)' }}>
        <h3 style={{ marginBottom: 'var(--space-lg)' }}>Perfil</h3>
        <label style={{ display: 'block', marginBottom: 'var(--space-md)' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-xs)' }}>
            Nombre
          </span>
          <input
            type="text" value={name} onChange={e => setName(e.target.value)}
            style={{
              width: '100%', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)',
              background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.1)',
              color: 'var(--text-primary)', fontFamily: 'var(--font-family)', fontSize: '1rem', outline: 'none',
            }}
          />
        </label>
        <label style={{ display: 'block', marginBottom: 'var(--space-lg)' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-xs)' }}>
            Edad — <strong style={{ color: 'var(--accent-primary)' }}>{age} años</strong>
          </span>
          <input type="range" min={5} max={15} value={age} onChange={e => setAge(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
          />
        </label>
        <button className="btn btn-primary" onClick={() => onUpdate(name, age)}>
          Guardar cambios
        </button>
      </div>

      {/* Stats */}
      <div className="glass-card animate-slide-up" style={{ marginBottom: 'var(--space-xl)' }}>
        <h3 style={{ marginBottom: 'var(--space-md)' }}>📊 Estadísticas</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-sm)', fontSize: '0.9rem' }}>
          <div style={{ color: 'var(--text-secondary)' }}>Nivel</div>
          <div style={{ fontWeight: 700 }}>{progress.level}</div>
          <div style={{ color: 'var(--text-secondary)' }}>XP Total</div>
          <div style={{ fontWeight: 700 }}>{progress.xp}</div>
          <div style={{ color: 'var(--text-secondary)' }}>Sesiones</div>
          <div style={{ fontWeight: 700 }}>{progress.sessionsCompleted}</div>
          <div style={{ color: 'var(--text-secondary)' }}>Palabras leídas</div>
          <div style={{ fontWeight: 700 }}>{progress.totalWordsRead}</div>
          <div style={{ color: 'var(--text-secondary)' }}>Mejor racha</div>
          <div style={{ fontWeight: 700 }}>{progress.bestStreak} días</div>
          <div style={{ color: 'var(--text-secondary)' }}>Insignias</div>
          <div style={{ fontWeight: 700 }}>{progress.badges.length}/{badges.length}</div>
        </div>
      </div>

      {/* About Doman Method */}
      <div className="glass-card animate-slide-up" style={{ marginBottom: 'var(--space-xl)' }}>
        <h3 style={{ marginBottom: 'var(--space-md)' }}>📖 Sobre el Método Doman</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>
          El método Glenn Doman utiliza <strong style={{ color: 'var(--text-primary)' }}>Bits de Inteligencia</strong> — estímulos
          visuales presentados de forma rápida y repetida. Las palabras se muestran en <strong style={{ color: '#FF0000' }}>rojo</strong> sobre
          fondo blanco, con un tamaño grande, durante menos de 1 segundo cada una. Este método estimula la lectura
          global desde edades tempranas, aprovechando la capacidad natural del cerebro para reconocer patrones visuales.
        </p>
      </div>

      {/* Danger Zone */}
      <div className="glass-card" style={{ border: '1px solid rgba(255,100,130,0.2)' }}>
        <h4 style={{ color: 'var(--accent-secondary)', marginBottom: 'var(--space-sm)' }}>⚠️ Zona de peligro</h4>
        {!showConfirm ? (
          <button className="btn" style={{ background: 'rgba(255,100,130,0.15)', color: 'var(--accent-secondary)' }}
            onClick={() => setShowConfirm(true)}>
            Reiniciar todo el progreso
          </button>
        ) : (
          <div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-md)', fontSize: '0.9rem' }}>
              ¿Estás seguro? Se perderán todas las estadísticas, insignias y progreso.
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
              <button className="btn" style={{ background: 'var(--accent-secondary)', color: 'white' }} onClick={onReset}>
                Sí, reiniciar
              </button>
              <button className="btn btn-ghost" onClick={() => setShowConfirm(false)}>
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
