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

      {/* Adventure Map */}
      <div className="adventure-map-container">
        <div className="adventure-map-path" />
        {categories.map((cat, i) => {
          const isLocked = progress.level < cat.requiredLevel;
          const wordsRead = progress.categoryProgress[cat.id] || 0;
          const maxDiff = config.maxDifficulty;
          const totalInTier = cat.words.filter(w => w.difficulty <= maxDiff).length;
          
          let stateClass = 'locked';
          if (!isLocked) {
             if (wordsRead >= totalInTier && totalInTier > 0) {
                stateClass = 'completed';
             } else {
                stateClass = 'unlocked';
             }
          }

          return (
            <div key={cat.id} className="map-node-wrapper" style={{ animation: `slide-up 0.4s ease-out ${i * 0.08}s both` }}>
              <button 
                className={`map-node ${stateClass}`} 
                onClick={() => !isLocked && onSelectCategory(cat.id)} 
                disabled={isLocked}
                title={isLocked ? `Desbloquea en Nivel ${cat.requiredLevel}` : cat.name}
              >
                {isLocked && (
                  <div className="map-node-badge" style={{ background: 'rgba(0,0,0,0.6)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}>
                    🔒 Nv.{cat.requiredLevel}
                  </div>
                )}
                {stateClass === 'completed' && (
                  <div className="map-node-badge" style={{ background: 'var(--gradient-success)', color: 'white' }}>
                    ✅
                  </div>
                )}
                <div className="map-node-emoji">{cat.emoji}</div>
                <h4>{cat.name}</h4>
                {!isLocked && (
                  <div className="progress-text">
                    {wordsRead} / {totalInTier}
                  </div>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
