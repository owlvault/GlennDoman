import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, GameProgress, UserProfile, AgeTier, ChallengeType, DailyMissionState, GameModeType } from './types';
import {
  categories, badges, XP_PER_SESSION, XP_PER_CHALLENGE_CORRECT, XP_MIN_CHALLENGE_ATTEMPT,
  DAILY_CHEST_BONUS_XP, AGE_TIER_CONFIG, getLevelFromXP, buildWordEmojiMap,
} from './data';
import {
  loadProfile, saveProfile, loadProgress, saveProgress, getAgeTier, resetAllData,
  updateStreak, loadDailyMissions, saveDailyMissions, updateMissionProgress,
  enterFullscreen, exitFullscreen,
} from './storage';
import { WelcomePage } from './pages/WelcomePage';
import { AdventureMapPage } from './pages/AdventureMapPage';
import { SessionPage } from './pages/SessionPage';
import { ProgressPage } from './pages/ProgressPage';
import { SettingsPage } from './pages/SettingsPage';
import { CollageChallenge } from './components/challenges/CollageChallenge';
import { AssociationChallenge } from './components/challenges/AssociationChallenge';

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    const profile = loadProfile();
    const progress = loadProgress();
    const ageTier = profile ? getAgeTier(profile.age) : 'age-8-11';
    return { profile, progress, currentPage: profile ? 'adventure-map' : 'welcome', selectedCategory: null, selectedMode: null, ageTier };
  });

  const [sessionWords, setSessionWords] = useState<string[]>([]);
  const [sessionWordEmojis, setSessionWordEmojis] = useState<Record<string, string>>({});
  const [currentBitIndex, setCurrentBitIndex] = useState(0);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const [challengeScore, setChallengeScore] = useState(0);
  const [challengeTotal, setChallengeTotal] = useState(0);
  const [challengeDone, setChallengeDone] = useState(false);

  const [earnedStars, setEarnedStars] = useState(0);
  const [sessionStarsAwarded, setSessionStarsAwarded] = useState(false);

  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newBadges, setNewBadges] = useState<string[]>([]);
  const [missions, setMissions] = useState<DailyMissionState>(() => loadDailyMissions());

  useEffect(() => { document.body.className = state.ageTier; }, [state.ageTier]);

  const config = AGE_TIER_CONFIG[state.ageTier];
  const levelInfo = getLevelFromXP(state.progress.xp);

  const goTo = useCallback((page: AppState['currentPage']) => {
    if (page === 'adventure-map' || page === 'progress' || page === 'settings' || page === 'welcome') {
      exitFullscreen();
    }
    setState(s => ({ ...s, currentPage: page }));
  }, []);

  const createProfile = useCallback((name: string, age: number) => {
    const profile: UserProfile = { name, age, createdAt: Date.now() };
    saveProfile(profile);
    setState(s => ({ ...s, profile, ageTier: getAgeTier(age), currentPage: 'adventure-map' }));
  }, []);

  const updateProfileFn = useCallback((name: string, age: number) => {
    const profile: UserProfile = { name, age, createdAt: state.profile?.createdAt || Date.now() };
    saveProfile(profile);
    setState(s => ({ ...s, profile, ageTier: getAgeTier(age) }));
  }, [state.profile]);

  const checkBadges = useCallback((progress: GameProgress): string[] => {
    const earned: string[] = [];
    badges.forEach(b => {
      if (!progress.badges.includes(b.id) && b.condition(progress)) {
        progress.badges.push(b.id);
        earned.push(b.id);
      }
    });
    return earned;
  }, []);

  const addXP = useCallback((amount: number) => {
    setState(s => {
      const newP = { ...s.progress, xp: s.progress.xp + amount };
      const { level } = getLevelFromXP(newP.xp);
      const leveledUp = level > newP.level;
      newP.level = level;
      const earned = checkBadges(newP);
      saveProgress(newP);
      if (leveledUp) setShowLevelUp(true);
      if (earned.length > 0) setNewBadges(earned);
      return { ...s, progress: newP };
    });
  }, [checkBadges]);

  const startMode = useCallback((categoryId: string, mode: GameModeType) => {
    const cat = categories.find(c => c.id === categoryId);
    if (!cat) return;
    const maxDiff = config.maxDifficulty;
    const available = cat.words.filter(w => w.difficulty <= maxDiff);
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    const sessionW = shuffled.slice(0, Math.min(8, available.length)).map(w => w.word);

    setSessionWords(sessionW);
    setSessionWordEmojis(buildWordEmojiMap(sessionW));
    setCurrentBitIndex(0);
    setIsSessionActive(false);
    setSessionComplete(false);
    setSessionStarsAwarded(false);
    setEarnedStars(0);
    setChallengeScore(0);
    setChallengeDone(false);
    setState(s => ({ ...s, selectedCategory: categoryId, selectedMode: mode, currentPage: 'session' }));
    enterFullscreen();

    setCountdown(3);
    let c = 3;
    const interval = setInterval(() => {
      c--;
      if (c > 0) {
        setCountdown(c);
      } else {
        clearInterval(interval);
        setCountdown(null);
        setIsSessionActive(true);
        if (mode === 'association') {
          setChallengeTotal(sessionW.length);
          setState(s => ({ ...s, currentPage: 'challenge' }));
        }
      }
    }, 800);
  }, [config.maxDifficulty]);

  const completeSession = useCallback(() => {
    setIsSessionActive(false);
    setSessionComplete(true);
    setEarnedStars(1);
    setState(s => {
      let newP = { ...s.progress };
      newP = updateStreak(newP);
      newP.sessionsCompleted += 1;
      newP.totalWordsRead += sessionWords.length;
      newP.starsEarned += 1; 
      newP.xp += XP_PER_SESSION;
      if (s.selectedCategory) {
        newP.categoryProgress[s.selectedCategory] = (newP.categoryProgress[s.selectedCategory] || 0) + sessionWords.length;
      }
      const { level } = getLevelFromXP(newP.xp);
      if (level > newP.level) { newP.level = level; setShowLevelUp(true); }
      const earned = checkBadges(newP);
      if (earned.length > 0) setNewBadges(earned);
      saveProgress(newP);

      let m = loadDailyMissions();
      m = updateMissionProgress(m, 'sessions', 1);
      m = updateMissionProgress(m, 'words', sessionWords.length);
      m = updateMissionProgress(m, 'stars', 1);
      saveDailyMissions(m);
      setMissions(m);

      return { ...s, progress: newP };
    });
  }, [sessionWords, checkBadges]);

  const finalizeChallenge = useCallback((score: number, total: number) => {
    setChallengeScore(score);
    setChallengeTotal(total);
    setChallengeDone(true);

    const pct = total > 0 ? score / total : 0;
    
    let stars = 1;
    if (pct >= 0.5) stars = 2;
    if (pct >= 1) stars = 3;
    setEarnedStars(stars);

    const minXP = score === 0 ? XP_MIN_CHALLENGE_ATTEMPT : 0;

    setState(s => {
      const newP = { ...s.progress };
      newP.starsEarned += stars;
      newP.challengesCompleted += 1;
      if (pct >= 1) newP.perfectChallenges += 1;
      if (minXP > 0) { newP.xp += minXP; }
      
      if (s.selectedCategory && s.selectedMode) {
        if (!newP.nodeStars) newP.nodeStars = {};
        if (!newP.nodeStars[s.selectedCategory]) newP.nodeStars[s.selectedCategory] = {};
        const currStars = newP.nodeStars[s.selectedCategory][s.selectedMode] || 0;
        if (stars > currStars) {
          newP.nodeStars[s.selectedCategory][s.selectedMode] = stars;
        }
      }

      const { level } = getLevelFromXP(newP.xp);
      newP.level = level;
      checkBadges(newP);
      saveProgress(newP);

      let m = loadDailyMissions();
      m = updateMissionProgress(m, 'challenges', 1);
      m = updateMissionProgress(m, 'stars', Math.max(0, stars - 1));
      saveDailyMissions(m);
      setMissions(m);

      return { ...s, progress: newP };
    });
    setSessionStarsAwarded(true);
  }, [checkBadges]);

  const claimChest = useCallback(() => {
    addXP(DAILY_CHEST_BONUS_XP);
    const m = { ...missions, chestClaimed: true };
    saveDailyMissions(m);
    setMissions(m);
  }, [missions, addXP]);

  const handleReset = useCallback(() => {
    resetAllData();
    setState({ profile: null, progress: loadProgress(), currentPage: 'welcome', selectedCategory: null, selectedMode: null, ageTier: 'age-8-11' });
  }, []);

  const isInActivity = state.currentPage === 'session' || state.currentPage === 'challenge';

  return (
    <>
      {!isInActivity && (
        <header style={{
          padding: 'var(--space-md) var(--space-lg)', background: 'var(--bg-secondary)',
          borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
            <span style={{ fontSize: '1.6rem' }}>{config.mascot}</span>
            <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>
              ¡Hola, {state.profile?.name || 'amiguito'}!
            </span>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            <div className="badge badge-gold">⭐ {state.progress.starsEarned}</div>
            <div className="badge">Nv.{levelInfo.level}</div>
          </div>
        </header>
      )}

      <main className="container animate-fade-in" style={{ padding: isInActivity ? 0 : 'var(--space-lg) var(--space-md)' }}>
        {state.currentPage === 'welcome' && (
          <WelcomePage config={config} onStart={createProfile} />
        )}

        {state.currentPage === 'adventure-map' && state.profile && (
          <AdventureMapPage
            profile={state.profile}
            progress={state.progress}
            config={config}
            ageTier={state.ageTier}
            levelInfo={levelInfo}
            missions={missions}
            onSelectCategoryMode={startMode}
            onClaimChest={claimChest}
          />
        )}

        {state.currentPage === 'session' && state.selectedMode && (
          <SessionPage
            words={sessionWords}
            currentIndex={currentBitIndex}
            isActive={isSessionActive}
            isComplete={sessionComplete}
            config={config}
            ageTier={state.ageTier}
            countdown={countdown}
            earnedStars={earnedStars}
            wordEmojis={sessionWordEmojis}
            mode={state.selectedMode}
            onNextBit={() => {
              if (currentBitIndex < sessionWords.length - 1) {
                setCurrentBitIndex(c => c + 1);
              } else {
                completeSession();
              }
            }}
            onStartChallenge={() => goTo('challenge')}
            onGoCategories={() => goTo('adventure-map')}
          />
        )}

        {state.currentPage === 'challenge' && state.selectedMode === 'association' && (
          <AssociationChallenge
            sessionWords={sessionWords}
            allCategoryWords={categories.find(c => c.id === state.selectedCategory)?.words.map(w => w.word) || []}
            wordEmojis={sessionWordEmojis} // Might need all emojis, pass buildWordEmojiMap for all
            ageTier={state.ageTier}
            config={config}
            onComplete={finalizeChallenge}
            onFinish={() => goTo('adventure-map')}
            onGoProgress={() => goTo('progress')}
          />
        )}

        {state.currentPage === 'challenge' && (state.selectedMode === 'pure' || state.selectedMode === 'image') && (
          <CollageChallenge
            sessionWords={sessionWords}
            allCategoryWords={categories.find(c => c.id === state.selectedCategory)?.words.map(w => w.word) || []}
            mode={state.selectedMode}
            ageTier={state.ageTier}
            config={config}
            wordEmojis={buildWordEmojiMap(categories.find(c => c.id === state.selectedCategory)?.words.map(w => w.word) || [])}
            onComplete={finalizeChallenge}
            onFinish={() => goTo('adventure-map')}
            onGoProgress={() => goTo('progress')}
          />
        )}

        {state.currentPage === 'progress' && state.profile && (
          <ProgressPage
            progress={state.progress}
            config={config}
            ageTier={state.ageTier}
            levelInfo={levelInfo}
          />
        )}

        {state.currentPage === 'settings' && state.profile && (
          <SettingsPage
            profile={state.profile}
            progress={state.progress}
            levelInfo={levelInfo}
            onUpdate={updateProfileFn}
            onReset={handleReset}
            onBack={() => goTo('adventure-map')}
          />
        )}
      </main>

      {!isInActivity && state.currentPage !== 'welcome' && (
        <nav className="bottom-nav animate-slide-up">
          <button className={`nav-item ${state.currentPage === 'adventure-map' ? 'active' : ''}`} onClick={() => goTo('adventure-map')}>
            <span className="icon">🗺️</span>
            <span className="label">Mapa</span>
          </button>
          <button className={`nav-item ${state.currentPage === 'progress' ? 'active' : ''}`} onClick={() => goTo('progress')}>
            <span className="icon">🏆</span>
            <span className="label">Logros</span>
          </button>
          <button className={`nav-item ${state.currentPage === 'settings' ? 'active' : ''}`} onClick={() => goTo('settings')}>
            <span className="icon">⚙️</span>
            <span className="label">Config</span>
          </button>
        </nav>
      )}

      {/* Global Modals for Level Up and Badges */}
      {showLevelUp && (
        <div className="badge-modal-overlay">
          <div className="badge-modal-content animate-bounce-in">
            <div style={{ fontSize: '4rem', marginBottom: 'var(--space-sm)' }}>🚀</div>
            <h2 style={{ background: 'var(--gradient-hero)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              ¡Nivel {levelInfo.level}!
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>¡Estás leyendo súper rápido!</p>
            <button className="btn btn-primary" style={{ marginTop: 'var(--space-lg)' }} onClick={() => setShowLevelUp(false)}>
              ¡Genial!
            </button>
          </div>
        </div>
      )}

      {newBadges.length > 0 && (
        <div className="badge-modal-overlay">
          <div className="badge-modal-content animate-bounce-in">
            <div style={{ fontSize: '4rem', marginBottom: 'var(--space-sm)' }}>
              {badges.find(b => b.id === newBadges[0])?.emoji}
            </div>
            <h2 style={{ color: 'var(--accent-gold)' }}>¡Nueva Medalla!</h2>
            <h3>{badges.find(b => b.id === newBadges[0])?.name}</h3>
            <p style={{ color: 'var(--text-secondary)' }}>{badges.find(b => b.id === newBadges[0])?.description}</p>
            <button className="btn btn-primary" style={{ marginTop: 'var(--space-lg)' }}
              onClick={() => setNewBadges(prev => prev.slice(1))}>
              {newBadges.length > 1 ? 'Siguiente' : '¡Excelente!'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
