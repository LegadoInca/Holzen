import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { farmers, products } from '../../../mocks/holzen';
import { CartItem } from '../types';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { fmtAlt } from '../../../i18n/helpers';
import TypedChecklist from './TypedChecklist';

const INK = '#0D0D0C';
const GREEN = '#26E237'; // el verde de Holzen

// Productores que NO se muestran (ni en la grilla ni en el mapa). Para cambiar a quién ocultas,
// solo cambia el nombre en esta lista.
const HIDDEN = ['Manuel Ccahuana', 'Rosa Quispe', 'Julia Flores'];
const shown = farmers.filter((f) => !HIDDEN.includes(f.name));

// Título tipo póster (letra condensada gruesa)
const TITLE_FONT: React.CSSProperties = { display: 'block', fontFamily: "'Anton', 'Impact', 'Arial Narrow', sans-serif", fontSize: '1em', lineHeight: 1, whiteSpace: 'nowrap', letterSpacing: '-0.005em' };
// color fuerte: el degradado naranja del resaltador "Segunda Oportunidad" del hero
const TITLE_STRONG: React.CSSProperties = {
  backgroundImage: 'linear-gradient(90deg, #FF8A00 0%, #F52E01 55%, #E5300A 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};
const TITLE_SOFT = '#FFC48A'; // naranja suave (zona curva del final)
// Video de fondo de la sección (cafetal)
const BG_VIDEO = '/Holzen/videos/hero-cafetal-web.mp4';
const BG_VIDEO_MOBILE = '/Holzen/videos/hero-cafetal-mobile.mp4';
// zona en verde profundo: borde CURVO como el de la mancha de la referencia
const TITLE_CURVE = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path fill='#000' d='M52 0 C53 38 62 62 76 76 C85 85 93 90 100 92 L100 0 Z'/></svg>",
)}")`;

type FarmersProps = { onAddToCart: (item: Omit<CartItem, 'qty'>) => void };

// etiquetas de especificaciones (en el mock vienen en español)
const SPEC_KEYS: Record<string, string> = { Variedad: 'spec_variety', Proceso: 'spec_process', Altitud: 'spec_altitude', Humedad: 'spec_humidity' };

const Farmers = ({ onAddToCart }: FarmersProps) => {
  const { t } = useTranslation();
  const titleRef = useRef<HTMLHeadingElement>(null);

  // El título ocupa todo el ancho disponible (una línea, cualquier idioma)
  useLayoutEffect(() => {
    const h2 = titleRef.current;
    const span = h2?.querySelector('span');
    if (!h2 || !span) return;
    const fit = () => {
      h2.style.fontSize = '100px';
      const w = span.getBoundingClientRect().width;
      h2.style.fontSize = `${Math.min((100 * h2.clientWidth * 0.98) / w, 200)}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(h2);
    const mo = new MutationObserver(fit);
    mo.observe(span, { childList: true, characterData: true, subtree: true });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, []);
  const [bgSrc, setBgSrc] = useState(BG_VIDEO);
  useEffect(() => {
    if (window.matchMedia('(max-width: 767px)').matches) setBgSrc(BG_VIDEO_MOBILE);
  }, []);
  const [cur, setCur] = useState(0);
  const [showStory, setShowStory] = useState(false);
  const [showCoffee, setShowCoffee] = useState(false);
  const [added, setAdded] = useState(false);

  const SLIDE_MS = 15000;
  const [tick, setTick] = useState(0); // reinicia el temporizador al navegar a mano
  const goTo = (idx: number) => {
    setCur(idx);
    setTick((k) => k + 1);
  };
  const go = (dir: number) => goTo((cur + dir + shown.length) % shown.length);

  // el temporizador solo corre con la sección a la vista (y empieza de cero al llegar)
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setInView(e.isIntersecting);
      if (e.isIntersecting) setTick((k) => k + 1);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // avance automático cada 15 s (se detiene con una ventana abierta o fuera de vista)
  useEffect(() => {
    if (showStory || showCoffee || !inView) return;
    const id = window.setTimeout(() => {
      if (!document.hidden) setCur((c) => (c + 1) % shown.length);
      setTick((k) => k + 1);
    }, SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [cur, tick, showStory, showCoffee, inView]);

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
    <section id="farmers" ref={sectionRef} className="relative w-full overflow-hidden pt-6 pb-6 md:pt-8 md:pb-8" style={{ background: INK }}>
      {/* Fondo: video del cafetal en bucle + velo oscuro para leer el contenido */}
      <video
        key={bgSrc}
        src={bgSrc}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0" style={{ background: 'rgba(0,0,0,0.42)' }} />
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-10">
        {/* Encabezado */}
        <div className="text-center">
          <p
            className="inline-flex items-center gap-2 text-[11px] tracking-[0.3em] uppercase font-sans font-semibold mb-3"
            style={{ color: '#FFFFFF' }}
          >
            <span className="inline-block w-2 h-2 rounded-full" style={{ background: '#BBDA1F' }} />
            {t('farmers_eyebrow')}
          </p>
          {/* Título tipo póster: naranja degradado y, tras el corte curvo, naranja suave */}
          <h2 ref={titleRef} className="relative mx-auto w-full flex justify-center" style={{ lineHeight: 1 }} aria-label={t('farmers_title')}>
            <span className="relative inline-block" aria-hidden="true">
              <span style={{ ...TITLE_FONT, ...TITLE_STRONG }}>{t('farmers_title')}</span>
              <span
                className="absolute inset-0"
                style={{ ...TITLE_FONT, color: TITLE_SOFT, WebkitMaskImage: TITLE_CURVE, maskImage: TITLE_CURVE, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' }}
              >
                {t('farmers_title')}
              </span>
            </span>
          </h2>
        </div>

        {/* ── Carrusel: uno grande al centro, los demás a los costados ── */}
        <div className="relative -mt-6 md:-mt-16 h-[345px] md:h-[420px] select-none [--f-gap:62vw] md:[--f-gap:340px]">
          {shown.map((farmer, idx) => {
            const n = shown.length;
            let off = (idx - cur + n) % n;
            if (off > n / 2) off -= n;
            const center = off === 0;
            const visible = Math.abs(off) <= 1;
            return (
              <div
                key={farmer.name}
                className="absolute top-0 left-1/2 w-[230px] md:w-[300px]"
                style={{
                  transform: `translateX(calc(-50% + ${off} * var(--f-gap))) scale(${center ? 1 : 0.74})`,
                  transformOrigin: 'top center',
                  opacity: visible ? 1 : 0,
                  zIndex: center ? 3 : visible ? 2 : 1,
                  // laterales opacos (tapan el título) pero atenuados
                  filter: center ? 'none' : 'brightness(1.12) contrast(0.78) saturate(0.7)',
                  transition: 'transform 0.8s cubic-bezier(0.2,0.8,0.2,1), opacity 0.6s ease, filter 0.6s ease',
                  pointerEvents: visible ? 'auto' : 'none',
                }}
              >
                <button
                  onClick={() => (center ? undefined : goTo(idx))}
                  className={`block w-full text-left ${center ? 'cursor-default' : 'cursor-pointer'}`}
                  tabIndex={center ? -1 : 0}
                  aria-label={center ? undefined : farmer.name}
                >
                  <div
                    className="relative overflow-hidden rounded-xl"
                    style={{ aspectRatio: '1 / 1', background: '#d9d6cc', boxShadow: center ? '0 18px 40px rgba(0,0,0,0.45)' : 'none' }}
                  >
                    <img
                      src={farmer.image}
                      alt={farmer.name}
                      className="absolute inset-0 w-full h-full object-cover object-top"
                      style={{ filter: 'grayscale(1) contrast(1.05)' }}
                    />
                    {/* nombre dentro de la foto, abajo y centrado, en naranja degradado */}
                    <span
                      className="absolute bottom-3 md:bottom-4 inset-x-0 text-center text-2xl md:text-[32px] leading-none uppercase"
                      style={{
                        fontFamily: "'Inter', system-ui, sans-serif",
                        fontWeight: 900,
                        letterSpacing: '-0.01em',
                        backgroundImage: 'linear-gradient(90deg, #FF8A00 0%, #F52E01 100%)',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        color: 'transparent',
                        filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.45))',
                      }}
                    >
                      {farmer.name.split(' ')[0]}
                    </span>
                  </div>
                </button>

                {/* Dos botones: su historia / su café (unifica productores y catálogo) */}
                <div className="mt-4 flex flex-col gap-2" style={{ pointerEvents: center ? 'auto' : 'none' }}>
                  <button
                    onClick={() => openStory(idx)}
                    tabIndex={center ? 0 : -1}
                    className="w-full rounded-full px-3 py-2.5 text-xs md:text-sm font-bold cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
                    style={{ fontFamily: "'Inter', system-ui, sans-serif", color: INK, background: 'rgba(255,255,255,0.85)', border: `1.5px solid ${INK}` }}
                  >
                    {t('farmers_btn_story')}
                  </button>
                  {products.some((p) => p.producerId === farmer.id) && (
                    <button
                      onClick={() => openCoffee(idx)}
                      tabIndex={center ? 0 : -1}
                      className="relative overflow-hidden w-full rounded-full px-3 py-2.5 text-xs md:text-sm font-bold cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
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

          {/* Flechas */}
          <button
            onClick={() => go(-1)}
            aria-label={t('farmers_prev')}
            className="absolute left-0 md:left-[8%] top-[38%] z-10 w-11 h-11 md:w-12 md:h-12 rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
            style={{ background: INK, color: GREEN }}
          >
            <ChevronLeft size={22} strokeWidth={2.5} />
          </button>
          <button
            onClick={() => go(1)}
            aria-label={t('farmers_next')}
            className="absolute right-0 md:right-[8%] top-[38%] z-10 w-11 h-11 md:w-12 md:h-12 rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
            style={{ background: GREEN, color: INK }}
          >
            <ChevronRight size={22} strokeWidth={2.5} />
          </button>
        </div>

        {/* Puntos */}
        <div className="mt-2 flex justify-center gap-2">
          {shown.map((farmer, i) => (
            <button
              key={farmer.name}
              onClick={() => goTo(i)}
              aria-label={farmer.name}
              className="relative h-1.5 w-10 rounded-full overflow-hidden cursor-pointer"
              style={{ background: 'rgba(255,255,255,0.3)' }}
            >
              {i === cur && inView && (
                <span key={tick} className="absolute inset-0 origin-left" style={{ background: GREEN, animation: `farmers-progress ${SLIDE_MS}ms linear both` }} />
              )}
            </button>
          ))}
        </div>
      </div>
      <style>{`@keyframes farmers-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }`}</style>

              {/* Historia del productor (se abre con el botón verde) */}
              <div
                className="fixed inset-0 z-[70] p-3 pt-24 md:p-6 md:pt-24 flex items-center justify-center bg-black/50"
                style={{
                  opacity: showStory ? 1 : 0,
                  pointerEvents: showStory ? 'auto' : 'none',
                  transition: 'opacity 0.3s ease',
                }}
                onClick={() => setShowStory(false)}
              >
                <div
                  className="w-full max-w-3xl max-h-full overflow-y-auto rounded-2xl"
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
                  className="fixed inset-0 z-[70] p-3 pt-24 md:p-6 md:pt-24 flex items-center justify-center bg-black/50"
                  style={{ opacity: showCoffee ? 1 : 0, pointerEvents: showCoffee ? 'auto' : 'none', transition: 'opacity 0.3s ease' }}
                  onClick={() => setShowCoffee(false)}
                >
                  <div
                    className="w-full max-w-3xl max-h-full overflow-y-auto rounded-2xl"
                    style={{
                      background: '#F7F4EA',
                      border: '1px solid rgba(13,13,12,0.10)',
                      boxShadow: '0 24px 60px rgba(13,13,12,0.25)',
                      transform: showCoffee ? 'translateY(0) scale(1)' : 'translateY(14px) scale(0.98)',
                      transition: 'transform 0.35s cubic-bezier(0.2,0.8,0.2,1)',
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="grid md:grid-cols-[285px_1fr] gap-5 md:gap-7 p-5 md:p-7">
                      <div>
                        <div className="relative overflow-hidden rounded-xl w-full max-w-[260px] md:max-w-none mx-auto md:mx-0" style={{ aspectRatio: '4 / 5', background: '#d9d6cc' }}>
                          <img src={product.image} alt={t(`detail_${product.id}`)} className="absolute inset-0 w-full h-full object-cover" />
                        </div>
                        {/* Compromisos: se escriben solos y se marcan con check */}
                        {showCoffee && (
                          <TypedChecklist
                            className="mt-5"
                            runKey={product.id}
                            items={[t('farmers_promise1'), t('farmers_promise2'), t('farmers_promise3')]}
                          />
                        )}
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
    </section>
  );
};

export default Farmers;
