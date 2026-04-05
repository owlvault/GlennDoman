import { useEffect, useRef, useState } from 'react';
import { AgeTier } from '../types';
import { AGE_TIER_CONFIG, TierConfig } from '../data';
import { ConfettiEffect } from '../components/ConfettiEffect';

import { GameModeType } from '../types';

type SessionPhase = 'word' | 'image';

export function SessionPage({ words, currentIndex, isActive, isComplete, config, ageTier, countdown, earnedStars,
  wordEmojis, mode, onNextBit, onStartChallenge, onGoCategories }: {
  words: string[]; currentIndex: number; isActive: boolean; isComplete: boolean;
  config: TierConfig; ageTier: AgeTier; countdown: number | null; earnedStars: number;
  wordEmojis: Record<string, string>; mode: GameModeType;
  onNextBit: () => void; onStartChallenge: () => void; onGoCategories: () => void;
}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [phase, setPhase] = useState<SessionPhase>('word');

  // Durations per phase and age tier
  const wordDuration = 800; // ms — Doman standard
  const imageDuration = ageTier === 'age-5-7' ? 1500 : ageTier === 'age-8-11' ? 1200 : 800;

  // Two-phase timer: word → image → next word (if not pure)
  useEffect(() => {
    if (!isActive || isComplete) return;

    if (mode === 'pure') {
      timerRef.current = setTimeout(() => {
        onNextBit();
      }, wordDuration);
    } else {
      if (phase === 'word') {
        // Phase 1: Show the red word, then switch to image phase
        timerRef.current = setTimeout(() => {
          setPhase('image');
        }, wordDuration);
      } else {
        // Phase 2: Show emoji + word, then advance to next word
        timerRef.current = setTimeout(() => {
          setPhase('word');
          onNextBit();
        }, imageDuration);
      }
    }

    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [currentIndex, isActive, isComplete, phase, mode, onNextBit, wordDuration, imageDuration]);

  // Reset phase when word index changes
  useEffect(() => {
    setPhase('word');
  }, [currentIndex]);

  // Countdown screen
  if (countdown !== null) {
    return (
      <div className="activity-fullscreen doman-bg">
        <p style={{ fontSize: '1.2rem', color: '#666', marginBottom: 'var(--space-md)', fontFamily: 'var(--font-family)' }}>
          {config.messages.countdown}
        </p>
        <div key={countdown} className="countdown-number">{countdown}</div>
        <div style={{ marginTop: 'var(--space-lg)', fontSize: '2.5rem' }}>{config.mascot}</div>
      </div>
    );
  }

  // Session complete — fullscreen, no scroll
  if (isComplete) {
    return (
      <div className="activity-fullscreen" style={{ background: 'var(--bg-primary)' }}>
        <div className="session-complete">
          <div style={{ fontSize: '3.5rem' }}>
            {ageTier === 'age-5-7' ? '🌟🎉🌟' : ageTier === 'age-8-11' ? '⭐🚀⭐' : '✅'}
          </div>
          <h2>{config.messages.sessionComplete}</h2>
          <p style={{ color: 'var(--text-secondary)' }}>{words.length} palabras practicadas</p>

          {/* Show the emojis of words learned in this session */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-md)', flexWrap: 'wrap', marginBottom: 'var(--space-xs)' }}>
            {words.map((w, i) => (
              <span key={i} style={{
                fontSize: '2.5rem',
                animation: `emoji-reveal 0.4s ease-out ${i * 0.12}s both`,
              }}>{wordEmojis[w] || '📝'}</span>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-sm)' }}>
            {[1, 2, 3].map(i => (
              <span key={i} style={{
                fontSize: '2.2rem', animation: `star-burst 0.6s ease-out ${i * 0.2}s both`,
                filter: i <= earnedStars ? 'none' : 'grayscale(1) opacity(0.3)',
              }}>⭐</span>
            ))}
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {ageTier === 'age-5-7' ? '¡Haz un reto para ganar más estrellas!' : 'Completa el reto para ganar más estrellas'}
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn btn-primary btn-lg" onClick={onStartChallenge}>🎯 ¿Quieres un reto?</button>
            <button className="btn btn-ghost" onClick={onGoCategories}>Volver</button>
          </div>
        </div>
        <ConfettiEffect />
      </div>
    );
  }

  const currentWord = words[currentIndex];
  const currentEmoji = wordEmojis[currentWord] || '📝';

  // Phase 2: Image Reveal — dark bg, big emoji + word below
  if (phase === 'image') {
    return (
      <div className="activity-fullscreen" style={{ background: 'var(--bg-primary)' }}>
        <div className="doman-image-reveal" key={`img-${currentIndex}`}>
          <span className="reveal-emoji">{currentEmoji}</span>
          <span className="reveal-word">{currentWord}</span>
        </div>
        <div style={{ position: 'absolute', bottom: '20px', display: 'flex', gap: '8px' }}>
          {words.map((_, i) => {
            let cls = 'phase-dot pending';
            if (i < currentIndex) cls = 'phase-dot image'; // completed
            else if (i === currentIndex) cls = 'phase-dot image'; // current (image phase)
            return <div key={i} className={cls} />;
          })}
        </div>
      </div>
    );
  }

  // Phase 1: Active Doman Session — STRICT rules: white bg, red text, massive, no transitions
  return (
    <div className="activity-fullscreen doman-bg">
      <span style={{
        color: '#FF0000', fontSize: config.bitFontSize, fontWeight: 'bold',
        fontFamily: 'Arial, Helvetica, sans-serif', textTransform: 'lowercase' as const,
        userSelect: 'none', letterSpacing: '0.02em',
      }}>
        {currentWord}
      </span>
      <div style={{ position: 'absolute', bottom: '20px', display: 'flex', gap: '8px' }}>
        {words.map((_, i) => {
          let cls = 'phase-dot pending';
          if (i < currentIndex) cls = 'phase-dot image'; // completed
          else if (i === currentIndex) cls = 'phase-dot word'; // current (word phase = red)
          return <div key={i} className={cls} />;
        })}
      </div>
    </div>
  );
}
