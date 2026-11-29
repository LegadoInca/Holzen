import { useEffect, useState } from 'react';

// Lista que se "escribe" sola: cada frase aparece letra por letra y, al terminar,
// se marca su casilla con un check animado; luego empieza la siguiente.
type Props = {
  items: string[];
  color?: string;
  /** cambia este valor para reiniciar la animación (p. ej. al abrir otra ficha) */
  runKey?: string | number;
  className?: string;
};

const CHAR_MS = 45; // velocidad de escritura
const PAUSE_MS = 380; // pausa tras marcar el check

export default function TypedChecklist({ items, color = '#FF1A1A', runKey, className = '' }: Props) {
  const [line, setLine] = useState(0); // frase que se está escribiendo
  const [chars, setChars] = useState(0); // letras visibles de esa frase

  const signature = items.join('|');
  useEffect(() => {
    setLine(0);
    setChars(0);
  }, [runKey, signature]);

  useEffect(() => {
    if (line >= items.length) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setLine(items.length);
      return;
    }
    const full = items[line].length;
    const id = window.setTimeout(
      () => {
        if (chars < full) setChars((c) => c + 1);
        else {
          setLine((l) => l + 1);
          setChars(0);
        }
      },
      chars < full ? CHAR_MS : PAUSE_MS,
    );
    return () => window.clearTimeout(id);
  }, [line, chars, items]);

  return (
    <ul className={`flex flex-col gap-3 md:gap-5 ${className}`} aria-label={items.join(', ')}>
      {items.map((text, i) => {
        const done = i < line;
        const typing = i === line;
        if (!done && !typing) return null;
        const shown = done ? text : text.slice(0, chars);
        const checked = done || (typing && chars >= text.length);
        return (
          <li key={i} className="flex items-center gap-3 md:gap-4" aria-hidden="true">
            {/* círculo con un check grueso que se dibuja y sobresale del círculo */}
            <svg viewBox="0 0 30 30" className="w-8 h-8 md:w-11 md:h-11 flex-shrink-0 overflow-visible" style={{ filter: 'drop-shadow(0 0 10px rgba(255,40,40,0.55))' }}>
              <circle cx="13" cy="16" r="10.5" fill="none" stroke={color} strokeWidth="2.4" />
              <path
                d="M7.5 15.5 L12.5 21 L27 4"
                fill="none"
                stroke={color}
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray="1"
                style={{ strokeDashoffset: checked ? 0 : 1, transition: 'stroke-dashoffset 0.4s ease-out' }}
              />
            </svg>
            <span
              className="text-[22px] md:text-[32px] leading-tight whitespace-nowrap"
              style={{ fontFamily: "'Inter', system-ui, sans-serif", fontWeight: 800, color, letterSpacing: '-0.01em', textShadow: '0 0 18px rgba(255,40,40,0.55), 0 2px 10px rgba(0,0,0,0.5)' }}
            >
              {shown}
              {typing && chars < text.length && (
                <span className="inline-block w-[2px] h-[1em] align-[-0.12em] ml-0.5 animate-pulse" style={{ background: color }} />
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
