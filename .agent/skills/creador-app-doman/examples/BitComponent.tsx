// .agent/skills/creador-app-doman/examples/BitComponent.tsx
import React, { useEffect } from 'react';

interface BitProps {
    content: string;
    type: 'reading' | 'math' | 'encyclopedic';
    durationMs?: number; // Debe ser < 1000ms según reglas Doman
    onComplete: () => void;
}

/**
 * Ejemplo de Componente Doman:
 * Renderiza un Bit de Inteligencia siguiendo estrictamente el Knowledge Base.
 * Evita transiciones CSS para cumplir con la regla de corte directo.
 */
export const BitComponent: React.FC<BitProps> = ({
    content,
    type,
    durationMs = 800,
    onComplete
}) => {

    useEffect(() => {
        // Control estricto de exposición del Bit
        const timer = setTimeout(() => {
            onComplete();
        }, durationMs);

        return () => clearTimeout(timer);
    }, [durationMs, onComplete]);

    // Estilos inline garantizados para evitar herencia CSS conflictiva
    const containerStyle: React.CSSProperties = {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        width: '100vw',
        backgroundColor: '#FFFFFF', // Regla Doman: Fondo blanco puro
        margin: 0,
        padding: 0,
        overflow: 'hidden'
    };

    const textStyle: React.CSSProperties = {
        color: '#FF0000', // Regla Doman: Rojo para lectura
        fontSize: '15vw', // Regla Doman: Tamaño masivo
        fontWeight: 'bold',
        fontFamily: 'Arial, Helvetica, sans-serif',
        userSelect: 'none'
    };

    return (
        <div style={containerStyle}>
            {type === 'reading' && <span style={textStyle}>{content}</span>}
            {/* El agente deberá expandir esta lógica para renderizar SVG de puntos aleatorios si type === 'math' */}
        </div>
    );
};