import { useState } from 'react';
import { UserProfile, GameProgress, AgeTier, DailyMissionState, GameModeType } from '../types';
import { categories, TierConfig } from '../data';
import { ModeSelectorModal } from '../components/ModeSelectorModal';

export function AdventureMapPage({ profile, progress, config, ageTier, levelInfo, missions, onSelectCategoryMode, onClaimChest }: {
  profile: UserProfile;
  progress: GameProgress;
  config: TierConfig;
  ageTier: AgeTier;
  levelInfo: { level: number; xpInLevel: number; xpNeeded: number };
  missions: DailyMissionState;
  onSelectCategoryMode: (categoryId: string, mode: GameModeType) => void;
  onClaimChest: () => void;
}) {
  const allMissionsComplete = missions.missions.every(m => m.current >= m.target);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const handleNodeClick = (categoryId: string, isLocked: boolean) => {
    if (!isLocked) {
      setSelectedNodeId(categoryId);
    }
  };

  const selectedCategory = categories.find(c => c.id === selectedNodeId);

  return (
    <div className="page">
      <div className="animate-slide-up" style={{ marginBottom: 'var(--space-md)' }}>
        <h2 style={{ marginBottom: 'var(--space-xs)' }}>{config.messages.welcome}</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Mapa de Aventuras</p>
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
        <div className="adventure-map-path"></div>
        {categories.map((cat, index) => {
          const isLocked = progress.level < cat.requiredLevel;
          const nodeStars = progress.nodeStars?.[cat.id] || {};
          const totalStars = (nodeStars.pure || 0) + (nodeStars.image || 0) + (nodeStars.association || 0);
          const maxStars = 9; // 3 modes * 3 stars
          const isCompleted = totalStars === maxStars;

          return (
            <div key={cat.id} className="map-node-wrapper animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
              <div 
                className={`map-node ${isLocked ? 'locked' : isCompleted ? 'completed' : 'unlocked'}`}
                onClick={() => handleNodeClick(cat.id, isLocked)}
              >
                {isLocked && (
                  <div className="map-node-badge" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                    🔒 Nv.{cat.requiredLevel}
                  </div>
                )}
                {!isLocked && (
                  <div className="map-node-badge">
                    ⭐ {totalStars}/{maxStars}
                  </div>
                )}
                <div className="map-node-emoji">{cat.emoji}</div>
                <h4>{cat.name}</h4>
                {!isLocked && (
                  <div className="progress-text">{progress.categoryProgress[cat.id] || 0} palabras</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {selectedCategory && (
        <ModeSelectorModal 
          categoryName={selectedCategory.name}
          modeStars={progress.nodeStars?.[selectedCategory.id] || {}}
          config={config}
          ageTier={ageTier}
          onSelectMode={(mode) => {
            setSelectedNodeId(null);
            onSelectCategoryMode(selectedCategory.id, mode);
          }}
          onClose={() => setSelectedNodeId(null)}
        />
      )}
    </div>
  );
}
