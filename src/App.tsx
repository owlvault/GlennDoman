import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, GameProgress, UserProfile, AgeTier, ChallengeType, DailyMissionState } from './types';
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
import { CategoryPage } from './pages/CategoryPage';
import { SessionPage } from './pages/SessionPage';
import { ChallengePage } from './pages/ChallengePage';
import { ProgressPage } from './pages/ProgressPage';
import { SettingsPage } from './pages/SettingsPage';
import { ConfettiEffect } from './components/ConfettiEffect';

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    const profile = loadProfile();
    const progress = loadProgress();
    const ageTier = profile ? getAgeTier(profile.age) : 'age-8-11';
    return { profile, progress, currentPage: profile ? 'categories' : 'welcome', selectedCategory: null, ageTier };
  });

  const [sessionWords, setSessionWords] = useState<string[]>([]);
  const [sessionWordEmojis, setSessionWordEmojis] = useState<Record<string, string>>({});
  const [currentBitIndex, setCurrentBitIndex] = useState(0);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const [challengeType, setChallengeType] = useState<ChallengeType>('word');
  const [challengeWords, setChallengeWords] = useState<string[]>([]);
  const [challengeOptions, setChallengeOptions] = useState<string[]>([]);
  const [challengeTarget, setChallengeTarget] = useState('');
  const [challengeScore, setChallengeScore] = useState(0);
  const [challengeTotal, setChallengeTotal] = useState(0);
  const [challengeRound, setChallengeRound] = useState(0);
  const [challengeFeedback, setChallengeFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [challengeDone, setChallengeDone] = useState(false);

  // Stars are now calculated after challenge, not fixed
  const [earnedStars, setEarnedStars] = useState(0);
  const [sessionStarsAwarded, setSessionStarsAwarded] = useState(false);

  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newBadges, setNewBadges] = useState<string[]>([]);
  const [missions, setMissions] = useState<DailyMissionState>(() => loadDailyMissions());

  useEffect(() => { document.body.className = state.ageTier; }, [state.ageTier]);

  const config = AGE_TIER_CONFIG[state.ageTier];
  const levelInfo = getLevelFromXP(state.progress.xp);

  const goTo = useCallback((page: AppState['currentPage']) => {
    if (page === 'categories' || page === 'progress' || page === 'settings' || page === 'welcome') {
      exitFullscreen();
    }
    setState(s => ({ ...s, currentPage: page }));
  }, []);

  const createProfile = useCallback((name: string, age: number) => {
    const profile: UserProfile = { name, age, createdAt: Date.now() };
    saveProfile(profile);
    setState(s => ({ ...s, profile, ageTier: getAgeTier(age), currentPage: 'categories' }));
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

  // ---- Start Session with Countdown ----
  const startSession = useCallback((categoryId: string) => {
    const cat = categories.find(c => c.id === categoryId);
    if (!cat) return;
    const maxDiff = config.maxDifficulty;
    const available = cat.words.filter(w => w.difficulty <= maxDiff);
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    const sessionW = shuffled.slice(0, 5).map(w => w.word);

    setSessionWords(sessionW);
    setSessionWordEmojis(buildWordEmojiMap(sessionW));
    setCurrentBitIndex(0);
    setIsSessionActive(false);
    setSessionComplete(false);
    setSessionStarsAwarded(false);
    setEarnedStars(0);
    setState(s => ({ ...s, selectedCategory: categoryId, currentPage: 'session' }));
    enterFullscreen();

    // Countdown: 3, 2, 1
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
      }
    }, 800);
  }, [config.maxDifficulty]);

  const completeSession = useCallback(() => {
    setIsSessionActive(false);
    setSessionComplete(true);
    // Award 1 star for completing session (more after challenge)
    setEarnedStars(1);
    setState(s => {
      let newP = { ...s.progress };
      newP = updateStreak(newP);
      newP.sessionsCompleted += 1;
      newP.totalWordsRead += sessionWords.length;
      newP.starsEarned += 1; // Base star
      newP.xp += XP_PER_SESSION;
      if (s.selectedCategory) {
        newP.categoryProgress[s.selectedCategory] = (newP.categoryProgress[s.selectedCategory] || 0) + sessionWords.length;
      }
      const { level } = getLevelFromXP(newP.xp);
      if (level > newP.level) { newP.level = level; setShowLevelUp(true); }
      const earned = checkBadges(newP);
      if (earned.length > 0) setNewBadges(earned);
      saveProgress(newP);

      // Update missions
      let m = loadDailyMissions();
      m = updateMissionProgress(m, 'sessions', 1);
      m = updateMissionProgress(m, 'words', sessionWords.length);
      m = updateMissionProgress(m, 'stars', 1);
      saveDailyMissions(m);
      setMissions(m);

      return { ...s, progress: newP };
    });
  }, [sessionWords, checkBadges]);

  // Pick challenge type based on age
  const pickChallengeType = useCallback((): ChallengeType => {
    if (state.ageTier === 'age-5-7') {
      // Young kids: word or image challenge (no speed/order)
      return Math.random() > 0.5 ? 'word' : 'image';
    }
    const types: ChallengeType[] = ['word', 'speed', 'order', 'image'];
    return types[Math.floor(Math.random() * types.length)];
  }, [state.ageTier]);

  // Get distractor words (same category, NOT in session)
  const getDistractors = useCallback((count: number): string[] => {
    const cat = categories.find(c => c.id === state.selectedCategory);
    if (!cat) return [];
    const maxDiff = config.maxDifficulty;
    const available = cat.words
      .filter(w => w.difficulty <= maxDiff && !sessionWords.includes(w.word))
      .map(w => w.word)
      .sort(() => Math.random() - 0.5);
    // If not enough distractors from category, add from other categories
    if (available.length < count) {
      const extras = categories
        .filter(c => c.id !== state.selectedCategory)
        .flatMap(c => c.words.filter(w => w.difficulty <= maxDiff && !sessionWords.includes(w.word)).map(w => w.word))
        .sort(() => Math.random() - 0.5);
      available.push(...extras);
    }
    return available.slice(0, count);
  }, [state.selectedCategory, sessionWords, config.maxDifficulty]);

  const startChallenge = useCallback(() => {
    if (sessionWords.length < 2) return;
    const type = pickChallengeType();
    setChallengeType(type);
    setChallengeWords(sessionWords);
    setChallengeRound(0);
    setChallengeScore(0);
    setChallengeTotal(Math.min(sessionWords.length, 4));
    setChallengeDone(false);
    setChallengeFeedback(null);
    enterFullscreen();

    if (type === 'word' || type === 'image') {
      const target = sessionWords[0];
      const distractors = getDistractors(3);
      setChallengeTarget(target);
      setChallengeOptions([target, ...distractors].sort(() => Math.random() - 0.5));
    } else if (type === 'order') {
      setChallengeTarget(sessionWords[0]);
    }

    goTo('challenge');
  }, [sessionWords, goTo, pickChallengeType, getDistractors]);

  const answerChallenge = useCallback((answer: string) => {
    const isCorrect = answer === challengeTarget;
    setChallengeFeedback(isCorrect ? 'correct' : 'wrong');
    let newScore = challengeScore;
    if (isCorrect) { newScore++; setChallengeScore(newScore); addXP(XP_PER_CHALLENGE_CORRECT); }

    setTimeout(() => {
      setChallengeFeedback(null);
      const nextRound = challengeRound + 1;
      if (nextRound >= challengeTotal) { setChallengeDone(true); return; }
      setChallengeRound(nextRound);
      const target = challengeWords[nextRound];
      setChallengeTarget(target);
      if (challengeType === 'word' || challengeType === 'image') {
        const distractors = getDistractors(3);
        setChallengeOptions([target, ...distractors].sort(() => Math.random() - 0.5));
      }
    }, 1200);
  }, [challengeTarget, challengeScore, challengeRound, challengeTotal, challengeWords, challengeType, addXP, getDistractors]);

  // Finalize challenge — calculate dynamic stars
  const finalizeChallenge = useCallback(() => {
    const pct = challengeTotal > 0 ? challengeScore / challengeTotal : 0;
    let stars = 1; // base from session
    if (pct >= 0.5) stars = 2;
    if (pct >= 1) stars = 3;
    setEarnedStars(stars);

    const bonusStars = stars - 1; // already got 1 from session
    const minXP = challengeScore === 0 ? XP_MIN_CHALLENGE_ATTEMPT : 0;

    setState(s => {
      const newP = { ...s.progress };
      newP.starsEarned += bonusStars;
      newP.challengesCompleted += 1;
      if (pct >= 1) newP.perfectChallenges += 1;
      if (minXP > 0) { newP.xp += minXP; }
      const { level } = getLevelFromXP(newP.xp);
      newP.level = level;
      checkBadges(newP);
      saveProgress(newP);

      let m = loadDailyMissions();
      m = updateMissionProgress(m, 'challenges', 1);
      m = updateMissionProgress(m, 'stars', bonusStars);
      saveDailyMissions(m);
      setMissions(m);

      return { ...s, progress: newP };
    });
    setSessionStarsAwarded(true);
  }, [challengeScore, challengeTotal, checkBadges]);

  // Claim daily chest
  const claimChest = useCallback(() => {
    addXP(DAILY_CHEST_BONUS_XP);
    const m = { ...missions, chestClaimed: true };
    saveDailyMissions(m);
    setMissions(m);
  }, [missions, addXP]);

  const handleReset = useCallback(() => {
    resetAllData();
    setState({ profile: null, progress: loadProgress(), currentPage: 'welcome', selectedCategory: null, ageTier: 'age-8-11' });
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
              {state.profile ? `¡Hola, ${state.profile.name}!` : 'GlenDoman Reader'}
            </span>
          </div>
          {state.profile && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
              <span className="badge badge-gold">⭐ {state.progress.starsEarned}</span>
              <span className="badge badge-green">Nv.{levelInfo.level}</span>
              {state.progress.currentStreak > 0 && <span style={{ fontSize: '1.2rem' }}>🔥{state.progress.currentStreak}</span>}
            </div>
          )}
        </header>
      )}

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {state.currentPage === 'welcome' && <WelcomePage config={config} onStart={createProfile} />}
        {state.currentPage === 'categories' && state.profile && (
          <CategoryPage profile={state.profile} progress={state.progress} config={config} ageTier={state.ageTier}
            levelInfo={levelInfo} missions={missions} onSelectCategory={startSession} onClaimChest={claimChest} />
        )}
        {state.currentPage === 'session' && (
          <SessionPage words={sessionWords} currentIndex={currentBitIndex} isActive={isSessionActive}
            isComplete={sessionComplete} config={config} ageTier={state.ageTier} countdown={countdown}
            earnedStars={earnedStars} wordEmojis={sessionWordEmojis}
            onNextBit={() => { currentBitIndex < sessionWords.length - 1 ? setCurrentBitIndex(i => i + 1) : completeSession(); }}
            onStartChallenge={startChallenge} onGoCategories={() => goTo('categories')} />
        )}
        {state.currentPage === 'challenge' && (
          <ChallengePage type={challengeType} options={challengeOptions} target={challengeTarget}
            round={challengeRound} total={challengeTotal} score={challengeScore} feedback={challengeFeedback}
            isDone={challengeDone} config={config} ageTier={state.ageTier} words={challengeWords}
            earnedStars={earnedStars} starsAwarded={sessionStarsAwarded}
            wordEmojis={sessionWordEmojis}
            onAnswer={answerChallenge} onFinish={() => goTo('categories')} onGoProgress={() => goTo('progress')}
            onFinalizeChallenge={finalizeChallenge} />
        )}
        {state.currentPage === 'progress' && <ProgressPage progress={state.progress} config={config} ageTier={state.ageTier} levelInfo={levelInfo} />}
        {state.currentPage === 'settings' && state.profile && (
          <SettingsPage profile={state.profile} progress={state.progress} onUpdate={updateProfileFn} onReset={handleReset} onBack={() => goTo('categories')} levelInfo={levelInfo} />
        )}
      </main>

      {state.profile && !isInActivity && (
        <nav className="navbar">
          <button className={`nav-item ${state.currentPage === 'categories' ? 'active' : ''}`} onClick={() => goTo('categories')}>
            <span className="nav-icon">📖</span><span>Leer</span>
          </button>
          <button className={`nav-item ${state.currentPage === 'progress' ? 'active' : ''}`} onClick={() => goTo('progress')}>
            <span className="nav-icon">🏆</span><span>Logros</span>
          </button>
          <button className={`nav-item ${state.currentPage === 'settings' ? 'active' : ''}`} onClick={() => goTo('settings')}>
            <span className="nav-icon">⚙️</span><span>Config</span>
          </button>
        </nav>
      )}

      {showLevelUp && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          onClick={() => setShowLevelUp(false)}>
          <div className="animate-bounce-in" style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-2xl)', textAlign: 'center', maxWidth: '360px', border: '2px solid rgba(255,215,0,0.3)' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: '4rem', marginBottom: 'var(--space-md)' }}>🎉</div>
            <h2 style={{ background: 'var(--gradient-gold)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{config.messages.levelUp}</h2>
            <p style={{ fontSize: '3rem', fontWeight: 800, margin: 'var(--space-md) 0' }}>Nivel {levelInfo.level}</p>
            <ConfettiEffect />
            <button className="btn btn-gold" onClick={() => setShowLevelUp(false)} style={{ marginTop: 'var(--space-md)' }}>¡Genial!</button>
          </div>
        </div>
      )}

      {newBadges.length > 0 && !showLevelUp && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          onClick={() => setNewBadges([])}>
          <div className="animate-bounce-in" style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-2xl)', textAlign: 'center', maxWidth: '360px', border: '2px solid rgba(108,99,255,0.3)' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>🏅</div>
            <h3>¡Nueva insignia!</h3>
            {newBadges.map(bId => { const b = badges.find(x => x.id === bId); if (!b) return null; return (
              <div key={bId} style={{ margin: 'var(--space-md) 0' }}><div style={{ fontSize: '3rem' }}>{b.emoji}</div><h4>{b.name}</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{b.description}</p></div>
            ); })}
            <button className="btn btn-primary" onClick={() => setNewBadges([])} style={{ marginTop: 'var(--space-md)' }}>¡Increíble!</button>
          </div>
        </div>
      )}
    </>
  );
}
