import { useState } from 'react';
import { UserProfile, GameProgress } from '../types';

export function SettingsPage({ profile, progress, onUpdate, onReset, onBack, levelInfo }: {
  profile: UserProfile;
  progress: GameProgress;
  onUpdate: (name: string, age: number) => void;
  onReset: () => void;
  onBack: () => void;
  levelInfo: { level: number; xpInLevel: number; xpNeeded: number };
}) {
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="page">
      <div className="animate-slide-up">
        <h2 style={{ marginBottom: 'var(--space-lg)' }}>⚙️ Configuración</h2>
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-xl)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--space-md)' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-xs)' }}>Nombre</span>
          <input type="text" value={name} onChange={e => setName(e.target.value)}
            style={{ width: '100%', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.05)',
              border: '2px solid rgba(255,255,255,0.1)', color: 'var(--text-primary)', fontFamily: 'var(--font-family)', fontSize: '1rem', outline: 'none' }} />
        </label>
        <label style={{ display: 'block', marginBottom: 'var(--space-lg)' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-xs)' }}>
            Edad — <strong style={{ color: 'var(--accent-primary)' }}>{age}</strong>
          </span>
          <input type="range" min={5} max={15} value={age} onChange={e => setAge(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent-primary)' }} />
        </label>
        <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => { onUpdate(name, age); setSaved(true); setTimeout(() => setSaved(false), 2000); }}>
          {saved ? '✅ ¡Guardado!' : 'Guardar cambios'}
        </button>
      </div>

      {/* Stats summary */}
      <div className="glass-card" style={{ marginBottom: 'var(--space-xl)' }}>
        <h4 style={{ marginBottom: 'var(--space-md)' }}>📊 Resumen</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-sm)', fontSize: '0.9rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Nivel:</span><span>{levelInfo.level}</span>
          <span style={{ color: 'var(--text-secondary)' }}>XP Total:</span><span>{progress.xp}</span>
          <span style={{ color: 'var(--text-secondary)' }}>Sesiones:</span><span>{progress.sessionsCompleted}</span>
          <span style={{ color: 'var(--text-secondary)' }}>Estrellas:</span><span>{progress.starsEarned}</span>
          <span style={{ color: 'var(--text-secondary)' }}>Retos:</span><span>{progress.challengesCompleted}</span>
          <span style={{ color: 'var(--text-secondary)' }}>Mejor racha:</span><span>{progress.bestStreak} días</span>
        </div>
      </div>

      {/* Doman method info */}
      <div className="glass-card" style={{ marginBottom: 'var(--space-xl)' }}>
        <h4 style={{ marginBottom: 'var(--space-sm)' }}>📖 Método Glenn Doman</h4>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          El método Glenn Doman utiliza "Bits de Inteligencia" — estímulos visuales breves y claros que
          aprovechan la capacidad natural del cerebro para reconocer patrones. Las palabras se presentan
          en rojo sobre fondo blanco, con letra grande y durante menos de 1 segundo, facilitando la lectura
          global sin necesidad de silabeo.
        </p>
      </div>

      {/* Reset */}
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        {!confirmReset ? (
          <button className="btn btn-ghost" style={{ width: '100%', color: 'var(--accent-secondary)' }}
            onClick={() => setConfirmReset(true)}>
            Reiniciar todo el progreso
          </button>
        ) : (
          <div className="glass-card" style={{ textAlign: 'center', border: '2px solid rgba(255,100,130,0.3)' }}>
            <p style={{ marginBottom: 'var(--space-md)', color: 'var(--accent-secondary)' }}>¿Estás seguro? Se perderá todo tu progreso.</p>
            <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setConfirmReset(false)}>Cancelar</button>
              <button className="btn" style={{ background: 'var(--gradient-fire)', color: 'white' }} onClick={onReset}>Sí, reiniciar</button>
            </div>
          </div>
        )}
      </div>

      <button className="btn btn-ghost" style={{ width: '100%' }} onClick={onBack}>← Volver a categorías</button>
    </div>
  );
}
