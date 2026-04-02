import { UserProfile, GameProgress, AgeTier, DailyMissionState } from '../types';
import { categories, AGE_TIER_CONFIG , TierConfig} from '../data';

export function CategoryPage({ profile, progress, config, ageTier, levelInfo, missions, onSelectCategory, onClaimChest }: {
  profile: UserProfile;
  progress: GameProgress;
  config: TierConfig;
  ageTier: AgeTier;
  levelInfo: { level: number; xpInLevel: number; xpNeeded: number };
  missions: DailyMissionState;
  onSelectCategory: (id: string) => void;
  onClaimChest: () => void;
}) {
  const allMissionsComplete = missions.missions.every(m => m.current >= m.target);

  return (
    <div className="page">
      <div className="animate-slide-up" style={{ marginBottom: 'var(--space-xl)' }}>
        <h2 style={{ marginBottom: 'var(--space-xs)' }}>{config.messages.welcome}</h2>
        <p style={{ color: 'var(--text-secondary)' }}>{profile.name}, elige una categoría para practicar</p>
      </div>

      {/* XP Bar */}
      <div style={{ marginBottom: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 'var(--space-xs)' }}>
          <span>Nivel {levelInfo.level}</span>
          <span style={{ color: 'var(--text-secondary)' }}>{levelInfo.xpInLevel}/{levelInfo.xpNeeded} XP</span>
        </div>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${(levelInfo.xpInLevel / levelInfo.xpNeeded) * 100}%` }} />
        </div>
      </div>

      {/* Daily Missions */}
      <div className="glass-card animate-slide-up" style={{ marginBottom: 'var(--space-lg)', padding: 'var(--space-md)' }}>
        <h4 style={{ marginBottom: 'var(--space-sm)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
          🎯 Misiones del día
          {allMissionsComplete && !missions.chestClaimed && <span className="badge badge-gold">🎁 ¡Cofre listo!</span>}
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
          {missions.missions.map(m => {
            const done = m.current >= m.target;
            return (
              <div key={m.id} className={`mission-card ${done ? 'completed' : ''}`}>
                <span style={{ fontSize: '1.3rem' }}>{m.emoji}</span>
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, textDecoration: done ? 'line-through' : 'none', opacity: done ? 0.7 : 1 }}>
                    {m.description}
                  </div>
                  <div className="progress-bar-track" style={{ height: '4px', marginTop: '4px' }}>
                    <div className="progress-bar-fill" style={{ width: `${Math.min(100, (m.current / m.target) * 100)}%`, background: done ? 'var(--gradient-success)' : undefined }} />
                  </div>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                  {done ? '✅' : `${m.current}/${m.target}`}
                </span>
              </div>
            );
          })}
        </div>
        {allMissionsComplete && !missions.chestClaimed && (
          <button className="btn btn-gold" style={{ width: '100%', marginTop: 'var(--space-sm)' }} onClick={onClaimChest}>
            🎁 ¡Abrir cofre! (+50 XP)
          </button>
        )}
      </div>

      {/* Category Grid */}
      <div className="grid-2">
        {categories.map((cat, i) => {
          const isLocked = progress.level < cat.requiredLevel;
          const wordsRead = progress.categoryProgress[cat.id] || 0;
          const maxDiff = config.maxDifficulty;
          const totalInTier = cat.words.filter(w => w.difficulty <= maxDiff).length;
          const preview = cat.words.filter(w => w.difficulty <= maxDiff).slice(0, 3).map(w => w.word).join(', ');

          return (
            <button key={cat.id} className="glass-card" onClick={() => !isLocked && onSelectCategory(cat.id)} disabled={isLocked}
              style={{
                cursor: isLocked ? 'not-allowed' : 'pointer', opacity: isLocked ? 0.4 : 1,
                border: 'none', textAlign: 'center', transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
                animation: `slide-up 0.4s ease-out ${i * 0.08}s both`, position: 'relative', overflow: 'hidden',
              }}
              onMouseEnter={e => { if (!isLocked) { (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)'; (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-glow)'; } }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = ''; }}>
              {isLocked && (
                <div style={{ position: 'absolute', top: 'var(--space-xs)', right: 'var(--space-xs)', fontSize: '0.75rem', background: 'rgba(255,255,255,0.1)', borderRadius: 'var(--radius-full)', padding: '2px 8px' }}>
                  🔒 Nv.{cat.requiredLevel}
                </div>
              )}
              <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-sm)' }}>{cat.emoji}</div>
              <h4 style={{ marginBottom: '4px' }}>{cat.name}</h4>
              {!isLocked && (
                <>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-sm)', fontStyle: 'italic' }}>{preview}...</div>
                  <div className="progress-bar-track" style={{ height: '6px', marginBottom: '4px' }}>
                    <div className="progress-bar-fill" style={{ width: `${Math.min(100, Math.round((wordsRead / Math.max(totalInTier, 1)) * 100))}%` }} />
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{wordsRead} palabras</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
