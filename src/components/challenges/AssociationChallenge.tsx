import { useState, useEffect } from 'react';
import { AgeTier, GameModeType } from '../../types';
import { TierConfig, XP_PER_CHALLENGE_CORRECT, XP_MIN_CHALLENGE_ATTEMPT } from '../../data';
import { ConfettiEffect } from '../ConfettiEffect';

export function AssociationChallenge({ sessionWords, allCategoryWords, wordEmojis, ageTier, config, onComplete, onFinish, onGoProgress }: {
  sessionWords: string[];
  allCategoryWords: string[];
  wordEmojis: Record<string, string>;
  ageTier: AgeTier;
  config: TierConfig;
  onComplete: (score: number, maxScore: number) => void;
  onFinish: () => void;
  onGoProgress: () => void;
}) {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [flashFeedback, setFlashFeedback] = useState<'correct' | 'wrong' | null>(null);
  
  const [currentOptions, setCurrentOptions] = useState<string[]>([]);
  const targetWord = sessionWords[round];
  
  const totalRounds = sessionWords.length;

  useEffect(() => {
    if (round >= totalRounds) {
      setIsDone(true);
      return;
    }
    
    // Pick 3 distractors
    const distractors = allCategoryWords
      .filter(w => w !== targetWord)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
      
    setCurrentOptions([targetWord, ...distractors].sort(() => Math.random() - 0.5));
  }, [round, targetWord, allCategoryWords, totalRounds]);

  const handleSelect = (word: string) => {
    if (flashFeedback) return;
    
    let newScore = score;
    if (word === targetWord) {
      newScore = score + 1;
      setScore(newScore);
      setFlashFeedback('correct');
    } else {
      setFlashFeedback('wrong');
    }

    setTimeout(() => {
      setFlashFeedback(null);
      const nextRound = round + 1;
      if (nextRound >= totalRounds) {
        setIsDone(true);
        onComplete(newScore, totalRounds);
      } else {
        setRound(nextRound);
      }
    }, 600);
  };

  if (isDone) {
    const perfect = score === totalRounds;
    const pct = score / totalRounds;
    let stars = 1;
    if (pct >= 0.5) stars = 2;
    if (pct >= 1) stars = 3;

    return (
      <div className="activity-fullscreen" style={{ background: 'var(--bg-primary)' }}>
        <div className="challenge-fullscreen">
          <div style={{ fontSize: '3.5rem' }}>{perfect ? '🏆' : score > 0 ? '⭐' : '💪'}</div>
          <h2>{perfect ? '¡Relámpago Perfecto!' : score >= totalRounds / 2 ? '¡Súper Rápido!' : '¡Buen intento!'}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
            Asociaste {score} de {totalRounds} imágenes correctamente.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-sm)' }}>
            {[1, 2, 3].map(i => (
              <span key={i} style={{
                fontSize: '2.2rem', animation: `star-burst 0.6s ease-out ${i * 0.2}s both`,
                filter: i <= stars ? 'none' : 'grayscale(1) opacity(0.3)'
              }}>⭐</span>
            ))}
          </div>
          <p style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>
            +{Math.max(score * XP_PER_CHALLENGE_CORRECT, XP_MIN_CHALLENGE_ATTEMPT)} XP
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={onFinish}>Continuar</button>
            <button className="btn btn-ghost" onClick={onGoProgress}>Ver logros</button>
          </div>
        </div>
        {perfect && <ConfettiEffect />}
      </div>
    );
  }

  return (
    <div className="activity-fullscreen" style={{ background: 'var(--bg-primary)' }}>
      {/* Progress Bar Top */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: 'var(--space-md)' }}>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${(round / totalRounds) * 100}%` }} />
        </div>
      </div>

      <div className="challenge-fullscreen" style={{ maxWidth: '600px', width: '100%', position: 'relative' }}>
        
        {/* Center Target Word */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          background: 'var(--bg-primary)', padding: 'var(--space-lg) var(--space-xl)',
          borderRadius: 'var(--radius-lg)', zIndex: 10,
          border: `4px solid ${flashFeedback === 'correct' ? 'var(--accent-green)' : flashFeedback === 'wrong' ? 'var(--accent-secondary)' : 'var(--bg-secondary)'}`,
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          transition: 'all 0.2s ease',
        }}>
          <span style={{ 
            color: '#FF0000', fontSize: '3rem', fontWeight: 800, fontFamily: 'sans-serif' 
          }}>
            {targetWord}
          </span>
        </div>

        {/* 4 Quadrants Images */}
        <div style={{ 
          display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr',
          gap: 'var(--space-xl)', width: '100%', height: '100%', padding: 'var(--space-2xl) 0'
        }}>
          {currentOptions.map((opt, i) => (
            <button key={`${round}-${opt}-${i}`} onClick={() => handleSelect(opt)}
              style={{
                background: 'var(--gradient-glass)', border: '2px solid rgba(255,255,255,0.1)',
                borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', transition: 'transform 0.1s', minHeight: '150px'
              }}
              onMouseEnter={e => { if (!flashFeedback) (e.currentTarget as HTMLElement).style.transform = 'scale(1.05)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ''; }}
            >
              <div style={{ fontSize: '5rem', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))' }}>
                {wordEmojis[opt] || '📝'}
              </div>
            </button>
          ))}
        </div>

      </div>
    </div>
  );
}
