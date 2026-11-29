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
    <ul className={`flex flex-col gap-2.5 ${className}`} aria-label={items.join(', ')}>
      {items.map((text, i) => {
        const done = i < line;
        const typing = i === line;
        if (!done && !typing) return null;
        const shown = done ? text : text.slice(0, chars);
        const checked = done || (typing && chars >= text.length);
        return (
          <li key={i} className="flex items-center gap-3" aria-hidden="true">
            {/* casilla con check que se dibuja */}
            <svg width="24" height="24" viewBox="0 0 24 24" className="flex-shrink-0">
              <rect x="2" y="2" width="20" height="20" rx="5" fill="none" stroke={color} strokeWidth="2.4" />
              <path
                d="M7 12.5 L10.5 16 L17.5 8.5"
                fill="none"
                stroke={color}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray="1"
                style={{ strokeDashoffset: checked ? 0 : 1, transition: 'stroke-dashoffset 0.35s ease-out' }}
              />
            </svg>
            <span
              className="text-lg md:text-[19px] leading-tight whitespace-nowrap"
              style={{ fontFamily: "'Inter', system-ui, sans-serif", fontWeight: 800, color, letterSpacing: '-0.01em' }}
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
