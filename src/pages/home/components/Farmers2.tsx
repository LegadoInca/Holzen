import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { farmers } from '../../../mocks/holzen';

// ─────────────────────────────────────────────────────────────
// Productores 2: carrusel estilo póster.
// Fondo azul eléctrico, palabra gigante "PRODUCTORES" detrás del productor
// (foto recortada en blanco y negro), formas orgánicas y textos en verdes,
// y el nombre del productor dentro del círculo de abajo a la derecha.
// Avanza solo cada SLIDE_MS; también se puede avanzar/retroceder a mano.
// ─────────────────────────────────────────────────────────────
const SLIDE_MS = 7000;
const BG = '#2A1CE8'; // azul eléctrico / violeta
const MINT = '#BDF7B4'; // verde claro (reemplaza al rosa pálido)
const GREEN = '#26E237'; // verde de "holzen" (reemplaza al rosa fuerte)
const DEEP = '#0E9F2C'; // verde profundo para contrastes
const ANTON = "'Anton', 'Impact', 'Arial Narrow', sans-serif";

// Recortes (sin fondo, en B/N) de cada productor, por id
const CUTOUTS: Record<string, string> = {
  beltran: '/Holzen/images/producers-cut/beltran.webp',
  juliana: '/Holzen/images/producers-cut/juliana.webp',
  edgar: '/Holzen/images/producers-cut/edgar.webp',
  yormis: '/Holzen/images/producers-cut/yormis.webp',
};
const slides = farmers.filter((f) => CUTOUTS[f.id]);

// mancha verde grande (arriba a la derecha); sobre ella la palabra cambia a verde profundo
const BLOB_D =
  'M560 40 C640 -10 790 10 860 70 C930 130 1000 140 1000 230 L1000 330 C930 360 860 330 800 290 C720 240 640 250 590 200 C540 150 500 90 560 40 Z';
const BLOB_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1000 700' preserveAspectRatio='none'><path fill='#000' d='${BLOB_D}'/></svg>`,
)}")`;

const Farmers2 = () => {
  const { t } = useTranslation();
  const [cur, setCur] = useState(0);
  const [tick, setTick] = useState(0); // reinicia el temporizador al navegar a mano
  const stageRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);

  const go = useCallback((dir: number) => {
    setCur((c) => (c + dir + slides.length) % slides.length);
    setTick((k) => k + 1);
  }, []);

  // avance automático (se pausa si la pestaña no está visible)
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!document.hidden) setCur((c) => (c + 1) % slides.length);
      setTick((k) => k + 1);
    }, SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [cur, tick]);

  // la palabra gigante ocupa todo el ancho disponible, sea cual sea el idioma
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const word = wordRef.current;
    if (!stage || !word) return;
    const fit = () => {
      stage.style.setProperty('--f2-fs', '100px');
      const w = word.scrollWidth;
      const avail = stage.clientWidth * 0.96;
      stage.style.setProperty('--f2-fs', `${Math.min((100 * avail) / w, stage.clientHeight * 0.36)}px`);
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(stage);
    const mo = new MutationObserver(fit);
    mo.observe(word, { childList: true, characterData: true, subtree: true });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  const word = t('prod2_word');
  const tags = [t('prod2_tag1'), t('prod2_tag2'), t('prod2_tag3'), t('prod2_tag4')];
  const tagStyle: React.CSSProperties = {
    fontFamily: "'Inter', system-ui, sans-serif",
    fontWeight: 700,
    color: MINT,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    whiteSpace: 'pre-line',
    lineHeight: 1.25,
  };

  return (
    <section id="farmers2" className="relative w-full overflow-hidden" style={{ background: BG }}>
      <style>{`
        @keyframes f2-in { from { opacity: 0; transform: translateY(5%) scale(0.97); } to { opacity: 1; transform: none; } }
        @keyframes f2-name { from { opacity: 0; transform: scale(0.8) rotate(-8deg); } to { opacity: 1; transform: none; } }
        @keyframes f2-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes f2-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @media (prefers-reduced-motion: reduce) { .f2-anim { animation: none !important; } }
      `}</style>

      <div ref={stageRef} className="relative mx-auto w-full max-w-[1500px] h-[640px] md:h-[min(92vh,820px)]">
        {/* ── Formas orgánicas verdes (fondo) ── */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
          {/* gran mancha arriba a la derecha (sobre ella la palabra cambia de tono) */}
          <path fill={GREEN} d={BLOB_D} />
          {/* mancha abajo a la izquierda */}
          <path fill={MINT} d="M0 470 C70 430 150 470 210 450 C270 430 300 380 360 400 C420 420 430 500 470 560 C510 620 520 700 520 700 L0 700 Z" />
          {/* mancha lateral derecha */}
          <path fill={MINT} opacity="0.95" d="M1000 520 C950 500 900 540 880 600 C865 650 880 700 880 700 L1000 700 Z" />
        </svg>

        {/* ── Palabra gigante (detrás del productor) ── */}
        {[false, true].map((onBlob) => (
          <div
            key={String(onBlob)}
            className="absolute inset-0 flex justify-center pt-[96px] md:pt-[104px] pointer-events-none select-none"
            aria-hidden="true"
            style={
              onBlob
                ? { WebkitMaskImage: BLOB_MASK, maskImage: BLOB_MASK, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' }
                : undefined
            }
          >
            <div
              ref={onBlob ? undefined : wordRef}
              style={{
                fontFamily: ANTON,
                fontSize: 'var(--f2-fs, 100px)',
                color: onBlob ? DEEP : MINT,
                lineHeight: 0.92,
                whiteSpace: 'nowrap',
                letterSpacing: '-0.005em',
              }}
            >
              {word}
            </div>
          </div>
        ))}

        {/* ── Productor (recorte B/N), grande y al centro ── */}
        <div className="absolute inset-0 flex justify-center pointer-events-none">
          {slides.map((f, i) => (
            <img
              key={f.id + (i === cur ? `-${tick}` : '')}
              src={CUTOUTS[f.id]}
              alt={i === cur ? f.name : ''}
              aria-hidden={i !== cur}
              loading={i === 0 ? 'eager' : 'lazy'}
              className={`absolute bottom-0 h-[72%] md:h-[80%] w-auto max-w-none ${i === cur ? 'f2-anim' : ''}`}
              style={{
                opacity: i === cur ? 1 : 0,
                transition: 'opacity 0.6s ease',
                animation: i === cur ? 'f2-in 1s cubic-bezier(0.2,0.8,0.2,1) both' : undefined,
                filter: 'drop-shadow(0 18px 30px rgba(10,6,60,0.35))',
              }}
            />
          ))}
        </div>

        {/* ── Textos pequeños a los lados ── */}
        <p className="absolute left-[4%] top-[44%] text-[10px] md:text-[13px]" style={tagStyle}>{tags[0]}</p>
        <p className="absolute left-[4%] top-[66%] text-[10px] md:text-[13px] hidden md:block" style={tagStyle}>{tags[1]}</p>
        <p className="absolute right-[4%] top-[44%] text-[10px] md:text-[13px] text-right" style={tagStyle}>{tags[2]}</p>
        <p className="absolute right-[18%] top-[66%] text-[10px] md:text-[13px] text-right hidden md:block" style={tagStyle}>{tags[3]}</p>

        {/* ── Círculo con el nombre del productor ── */}
        <div
          className="absolute right-[3%] bottom-[5%] md:right-[5%] md:bottom-[7%] w-[120px] h-[120px] md:w-[200px] md:h-[200px] rounded-full flex items-center justify-center f2-anim"
          style={{ background: MINT, animation: 'f2-float 5s ease-in-out infinite', boxShadow: '0 12px 30px rgba(10,6,60,0.25)' }}
        >
          <div key={cur + '-' + tick} className="text-center px-3 f2-anim" style={{ animation: 'f2-name 0.7s cubic-bezier(0.2,0.8,0.2,1) both' }}>
            <div className="text-[9px] md:text-[11px] tracking-[0.25em] uppercase mb-1" style={{ fontFamily: "'Inter', system-ui, sans-serif", fontWeight: 700, color: DEEP }}>
              {t('prod2_label')}
            </div>
            <div className="text-[30px] md:text-[48px] leading-none uppercase" style={{ fontFamily: ANTON, color: BG }}>
              {slides[cur]?.name.split(' ')[0]}
            </div>
          </div>
        </div>

        {/* ── Controles: anterior / siguiente + puntos con progreso ── */}
        <div className="absolute left-[4%] bottom-[5%] md:bottom-[8%] flex items-center gap-3 z-10">
          <button
            onClick={() => go(-1)}
            aria-label={t('prod2_prev')}
            className="w-11 h-11 md:w-12 md:h-12 rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
            style={{ background: BG, border: `2px solid ${GREEN}`, color: GREEN }}
          >
            <ArrowLeft size={20} strokeWidth={2.5} />
          </button>
          <button
            onClick={() => go(1)}
            aria-label={t('prod2_next')}
            className="w-11 h-11 md:w-12 md:h-12 rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
            style={{ background: GREEN, border: `2px solid ${GREEN}`, color: BG }}
          >
            <ArrowRight size={20} strokeWidth={2.5} />
          </button>
          <div className="hidden md:flex items-center gap-2 ml-2">
            {slides.map((f, i) => (
              <button
                key={f.id}
                onClick={() => {
                  setCur(i);
                  setTick((k) => k + 1);
                }}
                aria-label={f.name}
                className="relative h-1.5 w-10 rounded-full overflow-hidden cursor-pointer"
                style={{ background: 'rgba(14,159,44,0.35)' }}
              >
                {i === cur && (
                  <span
                    key={tick}
                    className="absolute inset-0 origin-left f2-anim"
                    style={{ background: GREEN, animation: `f2-progress ${SLIDE_MS}ms linear both` }}
                  />
                )}
                {i < cur && <span className="absolute inset-0" style={{ background: DEEP }} />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Farmers2;
