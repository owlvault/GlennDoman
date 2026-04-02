export function ConfettiEffect() {
  const colors = ['#ffd700', '#ff6584', '#6c63ff', '#00d68f', '#ff9f43', '#a78bfa'];
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 999 }}>
      {Array.from({ length: 30 }).map((_, i) => (
        <div key={i} style={{
          position: 'absolute', left: `${Math.random() * 100}%`, top: '-10px',
          width: `${6 + Math.random() * 8}px`, height: `${6 + Math.random() * 8}px`,
          background: colors[i % colors.length], borderRadius: Math.random() > 0.5 ? '50%' : '2px',
          animation: `confetti-fall ${2 + Math.random() * 3}s ease-in forwards`,
          animationDelay: `${Math.random() * 0.5}s`,
        }} />
      ))}
    </div>
  );
}
