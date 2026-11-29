import { GradientBackground } from '@/components/ui/jade-sky';
import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { farmers, products } from '../../../mocks/holzen';
import { CartItem } from '../types';
import MapWithPins from './MapWithPins';
import { fmtAlt } from '../../../i18n/helpers';

const INK = '#0D0D0C';
const GREEN = '#26E237'; // el verde de Holzen

// Productores que NO se muestran (ni en la grilla ni en el mapa). Para cambiar a quién ocultas,
// solo cambia el nombre en esta lista.
const HIDDEN = ['Manuel Ccahuana', 'Rosa Quispe', 'Julia Flores'];
const shown = farmers.filter((f) => !HIDDEN.includes(f.name));

// Resaltador verde tipo "brocha seca" detrás del título: bloque sólido en degradado
// que se deshace en rayas horizontales hacia la derecha.
const GREEN_BRUSH = (() => {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const strips: string[] = [];
  for (let y = 6; y < 94; y += 3.2) {
    const end = 300 + rnd() * 98;
    const h = 1.4 + rnd() * 1.4;
    strips.push(`M290 ${y.toFixed(1)}h${(end - 290).toFixed(1)}v${h.toFixed(1)}h-${(end - 290).toFixed(1)}z`);
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 100' preserveAspectRatio='none'>
    <defs><linearGradient id='g' x1='0' x2='1' y1='0' y2='0'>
      <stop offset='0' stop-color='#7DFF5C'/><stop offset='0.5' stop-color='#26E237'/><stop offset='1' stop-color='#14BE2C'/>
    </linearGradient></defs>
    <path fill='url(#g)' d='M2 8 Q80 4 160 6 T300 5 L300 95 Q200 97 110 95 T3 93 Q0 50 2 8 Z ${strips.join(' ')}'/>
  </svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
})();

type FarmersProps = { onAddToCart: (item: Omit<CartItem, 'qty'>) => void };

// etiquetas de especificaciones (en el mock vienen en español)
const SPEC_KEYS: Record<string, string> = { Variedad: 'spec_variety', Proceso: 'spec_process', Altitud: 'spec_altitude', Humedad: 'spec_humidity' };

const Farmers = ({ onAddToCart }: FarmersProps) => {
  const { t } = useTranslation();
  const titleRef = useRef<HTMLHeadingElement>(null);

  // El título va siempre en una línea: si no cabe en su columna, la letra se reduce lo justo
  useLayoutEffect(() => {
    const h2 = titleRef.current;
    const span = h2?.querySelector('span');
    if (!h2 || !span) return;
    const fit = () => {
      h2.style.removeProperty('font-size');
      const avail = h2.clientWidth;
      const w = span.getBoundingClientRect().width;
      if (w > avail) h2.style.fontSize = `${(parseFloat(getComputedStyle(h2).fontSize) * avail * 0.97) / w}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(h2.parentElement ?? h2);
    const mo = new MutationObserver(fit);
    mo.observe(span, { childList: true, characterData: true, subtree: true });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, []);
  const [cur, setCur] = useState(0);
  const [showStory, setShowStory] = useState(false);
  const [showCoffee, setShowCoffee] = useState(false);
  const [added, setAdded] = useState(false);

  const select = (idx: number) => {
    setCur(idx);
    setShowStory(false);
  };
  const openStory = (idx: number) => {
    setCur(idx);
    setShowCoffee(false);
    setShowStory(true);
  };
  const openCoffee = (idx: number) => {
    setCur(idx);
    setShowStory(false);
    setAdded(false);
    setShowCoffee(true);
  };
  const selectByName = (name: string) => {
    const idx = shown.findIndex((f) => f.name === name);
    if (idx >= 0) select(idx);
  };

  // Esc cierra la historia
  useEffect(() => {
    if (!showStory && !showCoffee) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowStory(false);
        setShowCoffee(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showStory, showCoffee]);

  const f = shown[cur];
  const product = products.find((p) => p.producerId === f.id);
  const counter = `${String(cur + 1).padStart(2, '0')} / ${String(shown.length).padStart(2, '0')}`;

  return (
    <section id="farmers" className="relative w-full overflow-hidden py-12 md:py-16" style={{ background: '#CFE9F0' }}>
      <div className="pointer-events-none absolute inset-0"><GradientBackground /></div>
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-20 lg:pl-32 lg:pr-12">
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* ───────── Columna izquierda: encabezado + grilla de productores ───────── */}
          <div>
            <div className="text-center mb-10">
              <p
                className="inline-flex items-center gap-2 text-[11px] tracking-[0.3em] uppercase font-sans font-semibold mb-3"
                style={{ color: INK }}
              >
                <span className="inline-block w-2 h-2 rounded-full" style={{ background: '#BBDA1F' }} />
                {t('farmers_eyebrow')}
              </p>
              {/* siempre en una sola línea: la letra se ajusta al ancho disponible */}
              <h2 ref={titleRef} className="whitespace-nowrap text-[min(3rem,10.5vw)] md:text-[min(4.5rem,5vw)]" style={{ lineHeight: 1.15 }}>
                {/* cursiva blanca sobre un resaltador verde (verde de "holzen") en degradado */}
                <span
                  style={{
                    fontFamily: "'Dancing Script', cursive",
                    fontWeight: 700,
                    color: '#FFFFFF',
                    padding: '0.02em 0.55em 0.08em 0.25em',
                    backgroundImage: GREEN_BRUSH,
                    backgroundSize: '100% 100%',
                    backgroundRepeat: 'no-repeat',
                    WebkitBoxDecorationBreak: 'clone',
                    boxDecorationBreak: 'clone',
                    textShadow: '0 1px 6px rgba(0,0,0,0.18)',
                  }}
                >
                  {t('farmers_title')}
                </span>
              </h2>
              <p className="font-sans text-sm mt-3 max-w-md mx-auto leading-relaxed" style={{ color: 'rgba(13,13,12,0.6)' }}>
                {t('farmers_desc')}
              </p>
            </div>

            <div className="relative">
              {/* Grilla 2 × 2 */}
              <div className={`grid grid-cols-2 gap-x-4 md:gap-x-6 gap-y-9 transition-opacity duration-300 ${showStory || showCoffee ? 'md:opacity-0 md:pointer-events-none' : ''}`}>
                {shown.map((farmer, idx) => {
                  const selected = idx === cur;
                  return (
                    <div
                      key={farmer.name}
                      className="relative flex flex-col"
                      style={{
                        transform: selected ? 'scale(1.07)' : 'scale(1)',
                        zIndex: selected ? 10 : 1,
                        transition: 'transform 0.35s cubic-bezier(0.2,0.8,0.2,1)',
                      }}
                    >
                      {/* la foto solo selecciona al productor (resalta su punto en el mapa) */}
                      <button
                        onClick={() => select(idx)}
                        className="block w-full text-left cursor-pointer group flex-1"
                        aria-pressed={selected}
                      >
                        <p
                          className="mb-2 text-[15px] leading-tight"
                          style={{ fontFamily: "'Inter', system-ui, sans-serif", fontWeight: 700, color: INK }}
                        >
                          {farmer.name.split(' ')[0]}
                        </p>
                        <div
                          className="relative overflow-hidden rounded-md"
                          style={{
                            aspectRatio: '3 / 4',
                            background: '#d9d6cc',
                            boxShadow: selected ? '0 14px 30px rgba(13,13,12,0.28)' : 'none',
                            transition: 'box-shadow 0.35s ease',
                          }}
                        >
                          <img
                            src={farmer.image}
                            alt={farmer.name}
                            className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-500"
                            style={{ filter: 'grayscale(1) contrast(1.05)' }}
                          />
                        </div>
                      </button>

                      {/* Dos botones: su historia / su café (unifica productores y catálogo) */}
                      <div className="mt-3 flex flex-col gap-2">
                        <button
                          onClick={() => openStory(idx)}
                          className="w-full rounded-full px-3 py-2 text-[11px] md:text-xs font-bold cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
                          style={{ fontFamily: "'Inter', system-ui, sans-serif", color: INK, background: 'rgba(255,255,255,0.55)', border: `1.5px solid ${INK}` }}
                        >
                          {t('farmers_btn_story')}
                        </button>
                        {products.some((p) => p.producerId === farmer.id) && (
                          <button
                            onClick={() => openCoffee(idx)}
                            className="relative overflow-hidden w-full rounded-full px-3 py-2 text-[11px] md:text-xs font-bold cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
                            style={{ fontFamily: "'Inter', system-ui, sans-serif", color: INK, background: GREEN, boxShadow: '0 6px 16px rgba(38,226,55,0.38)' }}
                          >
                            <span className="relative z-10">{t('farmers_btn_coffee')}</span>
                            <span className="absolute top-0 bottom-0 w-1/3 animate-shimmer bg-gradient-to-r from-transparent via-white/45 to-transparent" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Historia del productor (se abre con el botón verde) */}
              <div
                className="fixed inset-0 z-[70] md:absolute md:inset-0 md:z-30 p-3 pt-24 md:p-0 flex items-center justify-center bg-black/50 md:bg-transparent"
                style={{
                  opacity: showStory ? 1 : 0,
                  pointerEvents: showStory ? 'auto' : 'none',
                  transition: 'opacity 0.3s ease',
                }}
                onClick={() => setShowStory(false)}
              >
                <div
                  className="w-full max-h-full overflow-y-auto rounded-2xl"
                  style={{
                    background: '#F7F4EA',
                    border: '1px solid rgba(13,13,12,0.10)',
                    boxShadow: '0 24px 60px rgba(13,13,12,0.25)',
                    transform: showStory ? 'translateY(0) scale(1)' : 'translateY(14px) scale(0.98)',
                    transition: 'transform 0.35s cubic-bezier(0.2,0.8,0.2,1)',
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="grid md:grid-cols-[210px_1fr] gap-5 md:gap-7 p-5 md:p-7">
                    <div
                      className="relative overflow-hidden rounded-md w-full max-w-[210px] mx-auto md:mx-0"
                      style={{ aspectRatio: '3 / 4', background: '#d9d6cc' }}
                    >
                      <img
                        src={f.image}
                        alt={f.name}
                        className="absolute inset-0 w-full h-full object-cover object-top"
                        style={{ filter: 'grayscale(1) contrast(1.05)' }}
                      />
                    </div>

                    <div className="flex flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.18em] uppercase font-sans font-semibold px-3 py-1.5 rounded-full"
                          style={{ background: INK, color: '#BBDA1F' }}
                        >
                          <i className={f.tagIcon} style={{ fontSize: '11px' }} />
                          {f.tag}
                        </span>
                        <span className="text-sm tabular-nums font-sans" style={{ color: 'rgba(13,13,12,0.4)' }}>
                          {counter}
                        </span>
                      </div>

                      <h3
                        className="mt-4 text-2xl md:text-3xl"
                        style={{ fontFamily: "'Inter', system-ui, sans-serif", fontWeight: 700, letterSpacing: '-0.02em', color: INK, lineHeight: 1.1 }}
                      >
                        {f.name}
                      </h3>
                      <p className="mt-1.5 text-[11px] tracking-[0.16em] uppercase font-sans" style={{ color: 'rgba(13,13,12,0.5)' }}>
                        {fmtAlt(f.location, t)}
                      </p>

                      <p className="mt-5 text-[15px] leading-relaxed font-sans" style={{ color: 'rgba(13,13,12,0.82)' }}>
                        {t(`prod_${f.id}_story`)}
                      </p>

                      <div className="mt-5 flex items-center gap-2">
                        <i className="ri-user-line" style={{ fontSize: '15px', color: INK }} />
                        <span className="text-lg font-bold" style={{ color: INK, fontFamily: "'Inter', system-ui, sans-serif" }}>{t(`prod_${f.id}_stat`)}</span>
                        <span className="text-xs font-sans" style={{ color: 'rgba(13,13,12,0.55)' }}>{t(`prod_${f.id}_statlabel`)}</span>
                      </div>

                      <button
                        onClick={() => setShowStory(false)}
                        className="mt-6 self-start inline-flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase font-sans font-semibold cursor-pointer hover:opacity-60 transition-opacity"
                        style={{ color: 'rgba(13,13,12,0.6)' }}
                      >
                        <i className="ri-close-line text-base" />
                        {t('farmers_tap_close')}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ficha del café del productor (se abre con "Quiero beber su café") */}
              {product && (
                <div
                  className="fixed inset-0 z-[70] md:absolute md:inset-0 md:z-30 p-3 pt-24 md:p-0 flex items-center md:items-start justify-center bg-black/50 md:bg-transparent"
                  style={{ opacity: showCoffee ? 1 : 0, pointerEvents: showCoffee ? 'auto' : 'none', transition: 'opacity 0.3s ease' }}
                  onClick={() => setShowCoffee(false)}
                >
                  <div
                    className="w-full max-h-full overflow-y-auto rounded-2xl"
                    style={{
                      background: '#F7F4EA',
                      border: '1px solid rgba(13,13,12,0.10)',
                      boxShadow: '0 24px 60px rgba(13,13,12,0.25)',
                      transform: showCoffee ? 'translateY(0) scale(1)' : 'translateY(14px) scale(0.98)',
                      transition: 'transform 0.35s cubic-bezier(0.2,0.8,0.2,1)',
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="grid md:grid-cols-[220px_1fr] gap-5 md:gap-7 p-5 md:p-7">
                      <div className="relative overflow-hidden rounded-xl w-full max-w-[260px] md:max-w-none mx-auto md:mx-0" style={{ aspectRatio: '4 / 5', background: '#d9d6cc' }}>
                        <img src={product.image} alt={t(`detail_${product.id}`)} className="absolute inset-0 w-full h-full object-cover" />
                      </div>

                      <div className="flex flex-col">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[10px] tracking-[0.18em] uppercase font-sans font-semibold px-3 py-1.5 rounded-full" style={{ background: INK, color: GREEN }}>
                            {t(`ptag_${product.id}`)}
                          </span>
                          <span className="text-xs font-sans" style={{ color: 'rgba(13,13,12,0.6)' }}>
                            <span style={{ color: '#F5C84B' }}>★</span> {product.rating.toFixed(1)}
                          </span>
                        </div>

                        <h3 className="mt-4 text-2xl md:text-3xl" style={{ fontFamily: "'Inter', system-ui, sans-serif", fontWeight: 700, letterSpacing: '-0.02em', color: INK, lineHeight: 1.1 }}>
                          {product.overlayName}
                        </h3>
                        <p className="mt-1 text-sm font-sans font-semibold" style={{ color: 'rgba(13,13,12,0.75)' }}>{t(`detail_${product.id}`)}</p>
                        <p className="mt-1 text-[11px] tracking-[0.14em] uppercase font-sans" style={{ color: 'rgba(13,13,12,0.5)' }}>
                          {t('farmers_producer')}: {f.name} · {fmtAlt(product.overlayOrigin, t)}
                        </p>

                        <p className="mt-4 text-[10px] tracking-[0.2em] uppercase font-sans font-semibold" style={{ color: 'rgba(13,13,12,0.5)' }}>{t('farmers_notes')}</p>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {t(`notes_${product.id}`).split(' · ').map((note) => (
                            <span key={note} className="text-[11px] font-sans px-2.5 py-1 rounded-full" style={{ color: INK, border: '1px solid rgba(13,13,12,0.18)' }}>
                              {note}
                            </span>
                          ))}
                        </div>

                        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
                          {product.specs.filter((sp) => sp.label !== 'Precio').map((sp) => (
                            <div key={sp.label} className="border-b pb-1.5" style={{ borderColor: 'rgba(13,13,12,0.1)' }}>
                              <dt className="text-[10px] tracking-[0.14em] uppercase font-sans" style={{ color: 'rgba(13,13,12,0.5)' }}>{t(SPEC_KEYS[sp.label] ?? sp.label)}</dt>
                              <dd className="text-sm font-sans font-semibold" style={{ color: INK }}>{fmtAlt(sp.value, t)}</dd>
                            </div>
                          ))}
                        </dl>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-[10px] tracking-[0.2em] uppercase font-sans" style={{ color: 'rgba(13,13,12,0.5)' }}>{t('farmers_price')}</p>
                            <p className="text-2xl font-bold" style={{ fontFamily: "'Inter', system-ui, sans-serif", color: INK }}>{product.priceLabel}</p>
                          </div>
                          <button
                            onClick={() => {
                              onAddToCart({
                                id: product.id,
                                name: t(`detail_${product.id}`),
                                priceLabel: product.priceLabel,
                                priceNum: product.priceNum,
                                image: product.image,
                              });
                              setAdded(true);
                            }}
                            className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
                            style={{ fontFamily: "'Inter', system-ui, sans-serif", background: added ? INK : GREEN, color: added ? GREEN : INK, boxShadow: '0 8px 20px rgba(38,226,55,0.35)' }}
                          >
                            {added ? `✓ ${t('farmers_added')}` : t('farmers_add_cart')}
                          </button>
                        </div>

                        <button
                          onClick={() => setShowCoffee(false)}
                          className="mt-5 self-start text-[10px] tracking-[0.2em] uppercase font-sans font-semibold cursor-pointer hover:opacity-60 transition-opacity"
                          style={{ color: 'rgba(13,13,12,0.6)' }}
                        >
                          ✕ {t('farmers_close')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ───────── Columna derecha: mapa (misma posición de siempre) ───────── */}
          <div className="flex flex-col gap-3 items-center lg:pt-12 lg:pl-16">
            <div
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full font-sans text-xs font-semibold tracking-[0.2em] uppercase cursor-default select-none"
              style={{ background: INK, color: '#BBDA1F' }}
            >
              <i className="ri-map-pin-line text-sm" />
              {t('farmers_map_hint')}
            </div>
            <div className="w-full">
              <MapWithPins
                activeName={f.name}
                onSelect={selectByName}
                visibleNames={shown.map((x) => x.name)}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Farmers;
