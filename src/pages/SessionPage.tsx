import { useEffect, useRef } from 'react';
import { AgeTier } from '../types';
import { AGE_TIER_CONFIG , TierConfig} from '../data';
import { ConfettiEffect } from '../components/ConfettiEffect';

export function SessionPage({ words, currentIndex, isActive, isComplete, config, ageTier, countdown, earnedStars,
  onNextBit, onStartChallenge, onGoCategories }: {
  words: string[]; currentIndex: number; isActive: boolean; isComplete: boolean;
  config: TierConfig; ageTier: AgeTier; countdown: number | null; earnedStars: number;
  onNextBit: () => void; onStartChallenge: () => void; onGoCategories: () => void;
}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isActive || isComplete) return;
    timerRef.current = setTimeout(() => { onNextBit(); }, 800);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [currentIndex, isActive, isComplete, onNextBit]);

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

  // Active Doman Session — STRICT rules: white bg, red text, massive, no transitions
  return (
    <div className="activity-fullscreen doman-bg">
      <span style={{
        color: '#FF0000', fontSize: config.bitFontSize, fontWeight: 'bold',
        fontFamily: 'Arial, Helvetica, sans-serif', textTransform: 'lowercase' as const,
        userSelect: 'none', letterSpacing: '0.02em',
      }}>
        {words[currentIndex]}
      </span>
      <div style={{ position: 'absolute', bottom: '20px', display: 'flex', gap: '8px' }}>
        {words.map((_, i) => (
          <div key={i} style={{ width: '10px', height: '10px', borderRadius: '50%', background: i <= currentIndex ? '#FF0000' : '#e0e0e0' }} />
        ))}
      </div>
    </div>
  );
}
