import { GameProgress, AgeTier } from '../types';
import { badges, AGE_TIER_CONFIG , TierConfig} from '../data';

export function ProgressPage({ progress, config, ageTier, levelInfo }: {
  progress: GameProgress;
  config: TierConfig;
  ageTier: AgeTier;
  levelInfo: { level: number; xpInLevel: number; xpNeeded: number };
}) {
  return (
    <div className="page">
      <div className="animate-slide-up">
        <h2 style={{ marginBottom: 'var(--space-lg)' }}>🏆 Mis Logros</h2>
      </div>

      {/* Stats Grid */}
      <div className="grid-3" style={{ marginBottom: 'var(--space-xl)' }}>
        {[
          { emoji: '⭐', label: 'Estrellas', value: progress.starsEarned },
          { emoji: '📖', label: 'Sesiones', value: progress.sessionsCompleted },
          { emoji: '📚', label: 'Palabras', value: progress.totalWordsRead },
          { emoji: '🔥', label: 'Mejor racha', value: `${progress.bestStreak}d` },
          { emoji: '🎯', label: 'Retos', value: progress.challengesCompleted },
          { emoji: '💎', label: 'Perfectos', value: progress.perfectChallenges },
        ].map((stat, i) => (
          <div key={i} className="glass-card" style={{ textAlign: 'center', animation: `slide-up 0.4s ease-out ${i * 0.08}s both` }}>
            <div style={{ fontSize: '1.8rem', marginBottom: 'var(--space-xs)' }}>{stat.emoji}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stat.value}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Level Progress */}
      <div className="glass-card" style={{ marginBottom: 'var(--space-xl)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-sm)' }}>
          <h4>Nivel {levelInfo.level}</h4>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{levelInfo.xpInLevel}/{levelInfo.xpNeeded} XP</span>
        </div>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${(levelInfo.xpInLevel / levelInfo.xpNeeded) * 100}%` }} />
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 'var(--space-xs)' }}>
          Total: {progress.xp} XP
        </p>
      </div>

      {/* Badges */}
      <h3 style={{ marginBottom: 'var(--space-md)' }}>🏅 Insignias</h3>
      <div className="grid-3" style={{ marginBottom: 'var(--space-xl)' }}>
        {badges.map((b, i) => {
          const earned = progress.badges.includes(b.id);
          return (
            <div key={b.id} className="glass-card" style={{
              textAlign: 'center', opacity: earned ? 1 : 0.3,
              animation: `slide-up 0.4s ease-out ${i * 0.06}s both`,
              border: earned ? '1px solid rgba(255,215,0,0.2)' : undefined,
            }}>
              <div style={{ fontSize: '2rem', marginBottom: 'var(--space-xs)', filter: earned ? 'none' : 'grayscale(1)' }}>{b.emoji}</div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>{b.name}</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{b.description}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
