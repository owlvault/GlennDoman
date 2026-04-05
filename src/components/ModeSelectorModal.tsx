import { GameModeType, AgeTier } from '../types';
import { TierConfig } from '../data';

export function ModeSelectorModal({ categoryName, modeStars, config, ageTier, onSelectMode, onClose }: {
  categoryName: string;
  modeStars: Record<string, number>;
  config: TierConfig;
  ageTier: AgeTier;
  onSelectMode: (mode: GameModeType) => void;
  onClose: () => void;
}) {
  const modes: { id: GameModeType; icon: string; title: string; desc: string }[] = [
    {
      id: 'pure',
      icon: '📖',
      title: 'Bits Puros',
      desc: ageTier === 'age-5-7' ? '¡Lee palabras mágicas!' : 'Práctica Doman tradicional',
    },
    {
      id: 'image',
      icon: '🖼️',
      title: 'Con Imágenes',
      desc: ageTier === 'age-5-7' ? '¡Descubre los dibujos!' : 'Refuerza con estimulación visual',
    },
    {
      id: 'association',
      icon: '⚡',
      title: 'Reto Relámpago',
      desc: ageTier === 'age-5-7' ? '¡Asocia rápido!' : 'Encuentra la imagen correcta antes del tiempo',
    }
  ];

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
      padding: 'var(--space-md)'
    }} onClick={onClose}>
      <div className="animate-bounce-in glass-card" style={{
        maxWidth: '500px', width: '100%', padding: 'var(--space-xl)',
        position: 'relative', background: 'var(--bg-card)'
      }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{
          position: 'absolute', top: 'var(--space-md)', right: 'var(--space-md)',
          background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '1.5rem', cursor: 'pointer'
        }}>✕</button>
        
        <h2 style={{ textAlign: 'center', marginBottom: 'var(--space-sm)' }}>
          {categoryName}
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 'var(--space-xl)' }}>
          Elige cómo quieres jugar
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          {modes.map(mode => {
            const stars = modeStars[mode.id] || 0;
            return (
              <button key={mode.id} onClick={() => onSelectMode(mode.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 'var(--space-md)',
                  padding: 'var(--space-md)', borderRadius: 'var(--radius-md)',
                  background: 'var(--gradient-glass)', border: '1px solid rgba(255,255,255,0.1)',
                  cursor: 'pointer', textAlign: 'left', transition: 'transform 0.2s, border-color 0.2s'
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent-primary)'; (e.currentTarget as HTMLElement).style.transform = 'scale(1.02)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.1)'; (e.currentTarget as HTMLElement).style.transform = ''; }}
              >
                <div style={{ fontSize: '2.5rem' }}>{mode.icon}</div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{mode.title}</h3>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{mode.desc}</p>
                </div>
                <div style={{ display: 'flex', gap: '2px' }}>
                  {[1, 2, 3].map(i => (
                    <span key={i} style={{
                      fontSize: '1.2rem',
                      filter: i <= stars ? 'none' : 'grayscale(1) opacity(0.3)'
                    }}>⭐</span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
