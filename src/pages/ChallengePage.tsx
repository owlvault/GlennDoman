import { useState, useEffect, useCallback } from 'react';
import { AgeTier, ChallengeType } from '../types';
import { XP_PER_CHALLENGE_CORRECT, XP_MIN_CHALLENGE_ATTEMPT, TierConfig } from '../data';
import { ConfettiEffect } from '../components/ConfettiEffect';

// Generate partial hint for age 12-15: "mamá" → "m_m_"
function partialHint(word: string): string {
  return word.split('').map((ch, i) => i % 2 === 0 ? ch : '_').join('');
}

// Shuffle letters of a word
function shuffleWord(word: string): string[] {
  const letters = word.split('');
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  if (letters.join('') === word && word.length > 1) {
    [letters[0], letters[1]] = [letters[1], letters[0]];
  }
  return letters;
}

export function ChallengePage({ type, options, target, round, total, score, feedback, isDone,
  config, ageTier, words, earnedStars, starsAwarded, wordEmojis,
  onAnswer, onFinish, onGoProgress, onFinalizeChallenge }: {
  type: ChallengeType; options: string[]; target: string; round: number; total: number;
  score: number; feedback: 'correct' | 'wrong' | null; isDone: boolean;
  config: TierConfig; ageTier: AgeTier; words: string[];
  earnedStars: number; starsAwarded: boolean;
  wordEmojis: Record<string, string>;
  onAnswer: (answer: string) => void; onFinish: () => void; onGoProgress: () => void;
  onFinalizeChallenge: () => void;
}) {
  useEffect(() => {
    if (isDone && !starsAwarded) onFinalizeChallenge();
  }, [isDone, starsAwarded, onFinalizeChallenge]);

  // ---- RESULTS SCREEN ----
  if (isDone) {
    const perfect = score === total;
    return (
      <div className="activity-fullscreen" style={{ background: 'var(--bg-primary)' }}>
        <div className="challenge-fullscreen">
          <div style={{ fontSize: '3.5rem' }}>{perfect ? '🏆' : score > 0 ? '⭐' : '💪'}</div>
          <h2>{perfect ? '¡Perfecto!' : score > total / 2 ? '¡Muy bien!' : '¡Buen intento!'}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
            {score} de {total} {ageTier === 'age-5-7' ? '¡Eres increíble!' : 'respuestas correctas'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-sm)' }}>
            {[1, 2, 3].map(i => (
              <span key={i} style={{
                fontSize: '2.2rem', animation: `star-burst 0.6s ease-out ${i * 0.2}s both`,
                filter: i <= earnedStars ? 'none' : 'grayscale(1) opacity(0.3)',
              }}>⭐</span>
            ))}
          </div>
          <p style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>
            +{Math.max(score * XP_PER_CHALLENGE_CORRECT, XP_MIN_CHALLENGE_ATTEMPT)} XP
          </p>
          {score === 0 && (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>¡Cada práctica te hace mejor! 💪</p>
          )}
          <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={onFinish}>Seguir practicando</button>
            <button className="btn btn-ghost" onClick={onGoProgress}>Ver logros</button>
          </div>
        </div>
        {perfect && <ConfettiEffect />}
      </div>
    );
  }

  // ---- ROUTE TO CHALLENGE TYPE ----
  if (type === 'order') return (
    <OrderChallenge target={target} round={round} total={total} score={score}
      feedback={feedback} ageTier={ageTier} config={config} onAnswer={onAnswer} />
  );

  if (type === 'speed') return (
    <SpeedChallenge words={words} total={total} ageTier={ageTier} config={config}
      onComplete={(s) => { for (let i = 0; i < s; i++) onAnswer(target); }} />
  );

  if (type === 'image') return (
    <ImageChallenge target={target} round={round} total={total} score={score}
      feedback={feedback} ageTier={ageTier} config={config} options={options}
      wordEmojis={wordEmojis} onAnswer={onAnswer} />
  );

  // ---- WORD CHALLENGE ----
  // The key fix: options now contain 1 session word (target) + 3 distractors NOT from the session
  // So the question "which word did you see?" is meaningful
  return (
    <div className="activity-fullscreen" style={{ background: 'var(--bg-primary)' }}>
      <div className="challenge-fullscreen" style={{ maxWidth: '500px', width: '100%' }}>
        {/* Progress bar */}
        <div style={{ width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-xs)', fontSize: '0.9rem' }}>
            <span>Reto {round + 1} de {total}</span>
            <span style={{ color: 'var(--accent-gold)' }}>⭐ {score}</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${(round / total) * 100}%` }} />
          </div>
        </div>

        {/* Clear instruction by age */}
        <div style={{ fontSize: '2.5rem' }}>
          {ageTier === 'age-5-7' ? '🦁' : ageTier === 'age-8-11' ? '🤔' : '🧠'}
        </div>
        <h3 style={{ lineHeight: 1.4 }}>
          {ageTier === 'age-5-7'
            ? '¡Toca la palabra que Leo te mostró!'
            : ageTier === 'age-8-11'
              ? 'Una de estas palabras apareció en la sesión. ¿Cuál es?'
              : '¿Cuál de estas palabras se mostró en la sesión?'}
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '-4px' }}>
          {ageTier === 'age-5-7'
            ? 'Solo una es la correcta 👀'
            : 'Solo una de las cuatro opciones fue parte de tu sesión'}
        </p>

        {/* Age 12-15: partial hint */}
        {ageTier === 'age-12-15' && (
          <p style={{ color: 'var(--accent-primary)', fontSize: '1.3rem', fontWeight: 700, fontFamily: 'monospace',
            background: 'rgba(108,99,255,0.1)', borderRadius: 'var(--radius-md)',
            padding: 'var(--space-xs) var(--space-md)', display: 'inline-block' }}>
            Pista: {partialHint(target)}
          </p>
        )}

        {/* Options grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', width: '100%' }}>
          {options.map((opt, i) => {
            let bg = 'var(--gradient-glass)';
            let border = '2px solid rgba(255,255,255,0.1)';
            if (feedback && opt === target) { bg = 'rgba(0,214,143,0.2)'; border = '2px solid var(--accent-green)'; }
            else if (feedback === 'wrong' && opt !== target) { bg = 'rgba(255,100,130,0.1)'; }
            return (
              <button key={opt + i} onClick={() => !feedback && onAnswer(opt)} disabled={!!feedback}
                className="glass-card" style={{ cursor: feedback ? 'default' : 'pointer', border, background: bg,
                  fontSize: ageTier === 'age-5-7' ? '1.4rem' : '1.1rem', fontWeight: 700, textAlign: 'center',
                  padding: ageTier === 'age-5-7' ? 'var(--space-lg)' : 'var(--space-md)',
                  transition: 'transform var(--transition-fast)' }}
                onMouseEnter={e => { if (!feedback) (e.currentTarget as HTMLElement).style.transform = 'scale(1.05)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ''; }}>
                {opt}
              </button>
            );
          })}
        </div>

        {/* Feedback message */}
        {feedback && (
          <div className="animate-bounce-in" style={{
            padding: 'var(--space-sm) var(--space-md)', borderRadius: 'var(--radius-md)', textAlign: 'center',
            background: feedback === 'correct' ? 'rgba(0,214,143,0.15)' : 'rgba(255,100,130,0.15)',
            color: feedback === 'correct' ? 'var(--accent-green)' : 'var(--accent-secondary)', fontWeight: 700,
          }}>
            {feedback === 'correct' ? config.messages.challengeCorrect : config.messages.challengeWrong}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// Order Challenge — Unscramble letters
// ============================================================
function OrderChallenge({ target, round, total, score, feedback, ageTier, config, onAnswer }: {
  target: string; round: number; total: number; score: number;
  feedback: 'correct' | 'wrong' | null; ageTier: AgeTier;
  config: TierConfig; onAnswer: (answer: string) => void;
}) {
  const [shuffled, setShuffled] = useState<string[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null);

  useEffect(() => {
    setShuffled(shuffleWord(target));
    setSelected([]);
    setResult(null);
  }, [target]);

  const built = selected.map(i => shuffled[i]).join('');

  useEffect(() => {
    if (built.length === target.length && result === null) {
      if (built === target) {
        setResult('correct');
        setTimeout(() => onAnswer(target), 800);
      } else {
        setResult('wrong');
        setTimeout(() => { setSelected([]); setResult(null); }, 800);
      }
    }
  }, [built, target, result, onAnswer]);

  const toggleLetter = (index: number) => {
    if (result) return;
    if (selected.includes(index)) {
      setSelected(selected.filter(i => i !== index));
    } else {
      setSelected([...selected, index]);
    }
  };

  return (
    <div className="activity-fullscreen" style={{ background: 'var(--bg-primary)' }}>
      <div className="challenge-fullscreen" style={{ maxWidth: '500px', width: '100%' }}>
        <div style={{ width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: 'var(--space-xs)' }}>
            <span>Reto {round + 1} de {total}</span>
            <span style={{ color: 'var(--accent-gold)' }}>⭐ {score}</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${(round / total) * 100}%` }} />
          </div>
        </div>

        <div style={{ fontSize: '2.5rem' }}>🧩</div>
        <h3 style={{ lineHeight: 1.4 }}>
          {ageTier === 'age-5-7'
            ? '¡Las letras se mezclaron! Toca cada letra en el orden correcto'
            : 'Las letras están desordenadas. Toca en orden para formar la palabra'}
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Esta palabra apareció en tu sesión de lectura
        </p>

        {/* Built word display */}
        <div style={{
          fontSize: '2rem', fontWeight: 800, minHeight: '3rem', padding: 'var(--space-sm) var(--space-md)',
          borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.05)', width: '100%',
          border: `2px solid ${result === 'correct' ? 'var(--accent-green)' : result === 'wrong' ? 'var(--accent-secondary)' : 'rgba(255,255,255,0.1)'}`,
          color: result === 'correct' ? 'var(--accent-green)' : result === 'wrong' ? 'var(--accent-secondary)' : 'var(--text-primary)',
          letterSpacing: '0.15em', fontFamily: 'monospace', textAlign: 'center',
        }}>
          {built ? built.split('').map((ch, i) => (
            <span key={i} style={{ display: 'inline-block', animation: 'bounce-in 0.2s ease-out' }}>{ch}</span>
          )) : (
            <span style={{ opacity: 0.3 }}>{'_ '.repeat(target.length).trim()}</span>
          )}
        </div>

        {/* Letter tiles */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)', justifyContent: 'center' }}>
          {shuffled.map((letter, i) => (
            <button key={i}
              className={`letter-tile ${selected.includes(i) ? 'selected' : ''} ${result === 'correct' && selected.includes(i) ? 'correct' : ''} ${result === 'wrong' ? 'wrong' : ''}`}
              onClick={() => toggleLetter(i)} disabled={!!result}>
              {letter}
            </button>
          ))}
        </div>

        {selected.length > 0 && !result && (
          <button className="btn btn-ghost" style={{ fontSize: '0.85rem' }}
            onClick={() => setSelected([])}>🔄 Borrar y empezar de nuevo</button>
        )}
      </div>
    </div>
  );
}

// ============================================================
// Speed Challenge — Tap words you recognize from the session
// ============================================================
function SpeedChallenge({ words, total, ageTier, config, onComplete }: {
  words: string[]; total: number; ageTier: AgeTier;
  config: TierConfig;
  onComplete: (score: number) => void;
}) {
  const [timeLeft, setTimeLeft] = useState(15);
  const [currentWord, setCurrentWord] = useState('');
  const [tapped, setTapped] = useState(0);
  const [wrongTaps, setWrongTaps] = useState(0);
  const [done, setDone] = useState(false);
  const [flashFeedback, setFlashFeedback] = useState<'correct' | 'wrong' | null>(null);
  const sessionWords = words;

  // Distractors that are clearly NOT session words
  const distractors = ['casa', 'mesa', 'libro', 'puerta', 'ventana', 'silla', 'camino', 'cielo', 'piedra', 'lápiz']
    .filter(w => !sessionWords.includes(w));

  useEffect(() => {
    if (done) return;
    const t = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(t); setDone(true); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [done]);

  useEffect(() => {
    if (done) return;
    const pickWord = () => {
      // 50% chance session word, 50% distractor
      const isSession = Math.random() > 0.5;
      const pool = isSession ? sessionWords : distractors;
      setCurrentWord(pool[Math.floor(Math.random() * pool.length)]);
    };
    pickWord();
    const w = setInterval(pickWord, 2000); // 2 seconds per word (more readable)
    return () => clearInterval(w);
  }, [done]);

  const handleTap = (action: 'yes' | 'no') => {
    if (done) return;
    const isSessionWord = sessionWords.includes(currentWord);
    if (action === 'yes' && isSessionWord) {
      setTapped(t => t + 1);
      setFlashFeedback('correct');
    } else if (action === 'no' && !isSessionWord) {
      setTapped(t => t + 1);
      setFlashFeedback('correct');
    } else {
      setWrongTaps(w => w + 1);
      setFlashFeedback('wrong');
    }
    setTimeout(() => setFlashFeedback(null), 400);
  };

  useEffect(() => {
    if (done) {
      setTimeout(() => onComplete(tapped), 500);
    }
  }, [done]);

  return (
    <div className="activity-fullscreen" style={{ background: 'var(--bg-primary)' }}>
      <div className="challenge-fullscreen" style={{ maxWidth: '500px', width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: '1rem' }}>
          <span>⏱️ {timeLeft}s</span>
          <span style={{ color: 'var(--accent-gold)' }}>✅ {tapped}</span>
        </div>
        <div className="progress-bar-track" style={{ width: '100%' }}>
          <div className="progress-bar-fill" style={{ width: `${(timeLeft / 15) * 100}%`, background: timeLeft <= 5 ? 'var(--gradient-fire)' : undefined }} />
        </div>

        <div style={{ fontSize: '2rem' }}>⚡</div>
        <h3 style={{ lineHeight: 1.4 }}>
          {ageTier === 'age-5-7'
            ? '¿Viste esta palabra en la sesión?'
            : '¿Esta palabra estaba en tu sesión de lectura?'}
        </h3>

        {/* Current word display */}
        <div style={{
          fontSize: '2.8rem', fontWeight: 800, padding: 'var(--space-md) var(--space-2xl)',
          borderRadius: 'var(--radius-lg)', background: 'rgba(255,255,255,0.05)',
          border: `2px solid ${flashFeedback === 'correct' ? 'var(--accent-green)' : flashFeedback === 'wrong' ? 'var(--accent-secondary)' : 'rgba(255,255,255,0.1)'}`,
          transition: 'border-color 200ms ease',
        }}>
          {currentWord}
        </div>

        {/* YES / NO buttons — clear binary choice */}
        <div style={{ display: 'flex', gap: 'var(--space-lg)', width: '100%', maxWidth: '400px' }}>
          <button className="btn btn-primary" style={{ flex: 1, fontSize: '1.3rem', padding: 'var(--space-md)' }}
            onClick={() => handleTap('yes')}>
            {ageTier === 'age-5-7' ? '¡Sí! 👍' : '✅ Sí'}
          </button>
          <button className="btn btn-ghost" style={{ flex: 1, fontSize: '1.3rem', padding: 'var(--space-md)', borderColor: 'rgba(255,100,130,0.3)' }}
            onClick={() => handleTap('no')}>
            {ageTier === 'age-5-7' ? '¡No! 👎' : '❌ No'}
          </button>
        </div>

        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Decide rápido antes de que cambie la palabra
        </p>
      </div>
    </div>
  );
}

// ============================================================
// Image Challenge — Match emoji to word
// ============================================================
function ImageChallenge({ target, round, total, score, feedback, ageTier, config, options, wordEmojis, onAnswer }: {
  target: string; round: number; total: number; score: number;
  feedback: 'correct' | 'wrong' | null; ageTier: AgeTier;
  config: TierConfig; options: string[];
  wordEmojis: Record<string, string>;
  onAnswer: (answer: string) => void;
}) {
  const emoji = wordEmojis[target] || '📝';

  return (
    <div className="activity-fullscreen" style={{ background: 'var(--bg-primary)' }}>
      <div className="challenge-fullscreen" style={{ maxWidth: '500px', width: '100%' }}>
        <div style={{ width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-xs)', fontSize: '0.9rem' }}>
            <span>Reto {round + 1} de {total}</span>
            <span style={{ color: 'var(--accent-gold)' }}>⭐ {score}</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${(round / total) * 100}%` }} />
          </div>
        </div>

        <div className="image-challenge-display">
          <span className="challenge-emoji" key={`${round}-${target}`}>{emoji}</span>
          <h3 style={{ marginTop: 'var(--space-sm)', lineHeight: 1.4 }}>
            {ageTier === 'age-5-7' ? '¿Qué palabra va con este dibujo?'
              : ageTier === 'age-8-11' ? '¿Qué palabra representa esta imagen?'
              : 'Identifica la palabra'}
          </h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', width: '100%' }}>
          {options.map((opt, i) => {
            let bg = 'var(--gradient-glass)';
            let border = '2px solid rgba(255,255,255,0.1)';
            if (feedback && opt === target) { bg = 'rgba(0,214,143,0.2)'; border = '2px solid var(--accent-green)'; }
            else if (feedback === 'wrong' && opt !== target) { bg = 'rgba(255,100,130,0.1)'; }
            return (
              <button key={opt + i} onClick={() => !feedback && onAnswer(opt)} disabled={!!feedback}
                className="glass-card" style={{ cursor: feedback ? 'default' : 'pointer', border, background: bg,
                  fontSize: ageTier === 'age-5-7' ? '1.3rem' : '1.1rem', fontWeight: 700, textAlign: 'center',
                  transition: 'transform var(--transition-fast)' }}
                onMouseEnter={e => { if (!feedback) (e.currentTarget as HTMLElement).style.transform = 'scale(1.03)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ''; }}>
                {opt}
              </button>
            );
          })}
        </div>

        {feedback && (
          <div className="animate-bounce-in" style={{
            padding: 'var(--space-sm) var(--space-md)', borderRadius: 'var(--radius-md)', textAlign: 'center',
            background: feedback === 'correct' ? 'rgba(0,214,143,0.15)' : 'rgba(255,100,130,0.15)',
            color: feedback === 'correct' ? 'var(--accent-green)' : 'var(--accent-secondary)', fontWeight: 700,
          }}>
            {feedback === 'correct' ? config.messages.challengeCorrect : config.messages.challengeWrong}
          </div>
        )}
      </div>
    </div>
  );
}
