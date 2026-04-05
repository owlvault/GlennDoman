import { useState, useEffect } from 'react';
import { AgeTier, GameModeType } from '../../types';
import { TierConfig, XP_PER_CHALLENGE_CORRECT, XP_MIN_CHALLENGE_ATTEMPT } from '../../data';
import { ConfettiEffect } from '../ConfettiEffect';

export function CollageChallenge({ sessionWords, allCategoryWords, mode, ageTier, config, onComplete, onFinish, onGoProgress, wordEmojis }: {
  sessionWords: string[];
  allCategoryWords: string[];
  mode: GameModeType; // 'pure' (text) or 'image'
  ageTier: AgeTier;
  config: TierConfig;
  wordEmojis: Record<string, string>;
  onComplete: (score: number, maxScore: number) => void;
  onFinish: () => void;
  onGoProgress: () => void;
}) {
  const [options, setOptions] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [isDone, setIsDone] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    // Generate 8-10 cards (at least all session words + distractors)
    const targetCount = ageTier === 'age-5-7' ? 6 : 9;
    const distractors = allCategoryWords
      .filter(w => !sessionWords.includes(w))
      .sort(() => Math.random() - 0.5)
      .slice(0, targetCount - sessionWords.length);
    
    setOptions([...sessionWords, ...distractors].sort(() => Math.random() - 0.5));
  }, [sessionWords, allCategoryWords, ageTier]);

  const toggleSelection = (word: string) => {
    if (isDone) return;
    if (selected.includes(word)) {
      setSelected(selected.filter(w => w !== word));
    } else {
      setSelected([...selected, word]);
    }
  };

  const handleFinish = () => {
    let correctCount = 0;
    selected.forEach(w => {
      if (sessionWords.includes(w)) correctCount++;
      else correctCount--; // Penalize distractors slightly to prevent guessing all
    });
    const finalScore = Math.max(0, correctCount);
    setScore(finalScore);
    setIsDone(true);
    onComplete(finalScore, sessionWords.length);
  };

  if (isDone) {
    const total = sessionWords.length;
    const perfect = score === total;
    const pct = score / total;
    let stars = 1;
    if (pct >= 0.5) stars = 2;
    if (pct >= 1) stars = 3;

    return (
      <div className="activity-fullscreen" style={{ background: 'var(--bg-primary)' }}>
        <div className="challenge-fullscreen">
          <div style={{ fontSize: '3.5rem' }}>{perfect ? '🏆' : score > 0 ? '⭐' : '💪'}</div>
          <h2>{perfect ? '¡Perfecto!' : score >= total / 2 ? '¡Muy bien!' : '¡Buen intento!'}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
            Encontraste {score} de {total} palabras correctas.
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
      <div className="challenge-fullscreen" style={{ maxWidth: '800px', width: '100%', padding: 'var(--space-xl) var(--space-md)' }}>
        <div style={{ fontSize: '2.5rem' }}>🔍</div>
        <h3 style={{ lineHeight: 1.4 }}>
          {ageTier === 'age-5-7' 
            ? '¡Toca todas las palabras que viste en la sesión!' 
            : 'Selecciona todas las palabras que aparecieron en tu sesión'}
        </h3>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: `repeat(auto-fit, minmax(${mode === 'image' ? '120px' : '140px'}, 1fr))`, 
          gap: 'var(--space-md)', width: '100%', marginTop: 'var(--space-lg)' 
        }}>
          {options.map((opt, i) => {
            const isSelected = selected.includes(opt);
            return (
              <button key={i} onClick={() => toggleSelection(opt)}
                style={{
                  background: isSelected ? 'rgba(108,99,255,0.2)' : 'var(--gradient-glass)',
                  border: `2px solid ${isSelected ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)'}`,
                  borderRadius: 'var(--radius-md)', padding: 'var(--space-md)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  minHeight: '100px', cursor: 'pointer', transition: 'transform 0.1s, border-color 0.2s',
                  transform: isSelected ? 'scale(0.95)' : 'scale(1)'
                }}>
                {mode === 'image' ? (
                  <div style={{ fontSize: '3rem' }}>{wordEmojis[opt] || '📝'}</div>
                ) : (
                  <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>{opt}</div>
                )}
              </button>
            )
          })}
        </div>

        <div style={{ marginTop: 'var(--space-xl)' }}>
          <button className="btn btn-primary btn-lg" onClick={handleFinish} disabled={selected.length === 0}>
            ¡Comprobar!
          </button>
        </div>
      </div>
    </div>
  );
}
