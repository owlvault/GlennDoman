import { useState } from 'react';
import { AGE_TIER_CONFIG , TierConfig} from '../data';

export function WelcomePage({ config, onStart }: {
  config: TierConfig;
  onStart: (name: string, age: number) => void;
}) {
  const [name, setName] = useState('');
  const [age, setAge] = useState(7);

  return (
    <div className="page-center">
      <div className="animate-slide-up" style={{ maxWidth: '480px', width: '100%' }}>
        <div className="animate-float" style={{ fontSize: '5rem', marginBottom: 'var(--space-lg)' }}>{config.mascot}</div>
        <h1 style={{ background: 'var(--gradient-hero)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 'var(--space-sm)' }}>
          GlenDoman Reader
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-2xl)', fontSize: '1.1rem' }}>¡Aprende a leer jugando! 🎮📚</p>

        <div className="glass-card" style={{ textAlign: 'left' }}>
          <label style={{ display: 'block', marginBottom: 'var(--space-md)' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-xs)' }}>¿Cómo te llamas?</span>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Tu nombre..."
              style={{ width: '100%', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.05)',
                border: '2px solid rgba(255,255,255,0.1)', color: 'var(--text-primary)', fontFamily: 'var(--font-family)', fontSize: '1rem', outline: 'none' }}
              onFocus={e => e.target.style.borderColor = 'var(--accent-primary)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
          </label>
          <label style={{ display: 'block', marginBottom: 'var(--space-lg)' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-xs)' }}>
              ¿Cuántos años tienes? — <strong style={{ color: 'var(--accent-primary)', fontSize: '1.3rem' }}>{age}</strong>
            </span>
            <input type="range" min={5} max={15} value={age} onChange={e => setAge(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-primary)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <span>5 años</span><span>10 años</span><span>15 años</span>
            </div>
          </label>
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={!name.trim()}
            onClick={() => name.trim() && onStart(name.trim(), age)}>
            ¡Empezar aventura! 🚀
          </button>
        </div>
      </div>
    </div>
  );
}
