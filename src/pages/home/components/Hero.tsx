import { useTranslation } from 'react-i18next';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// ─────────────────────────────────────────────────────────────
// Fondo del hero: dos videos que se alternan con fundido, en ciclo.
//   hero8 → fundido → hero4 → fundido → hero8 …
// Los MP4 "-web"/"-mobile" son versiones comprimidas de los originales en 4K.
// ─────────────────────────────────────────────────────────────
const HERO_VIDEOS = [
  { web: '/Holzen/videos/hero8-web.mp4', mobile: '/Holzen/videos/hero8-mobile.mp4' },
  { web: '/Holzen/videos/hero4-web.mp4', mobile: '/Holzen/videos/hero4-mobile.mp4' },
];
const HERO_POSTER = '/Holzen/images/hero8-poster.jpg';
const FADE_MS = 1400; // duración del fundido entre videos
// Logo del hero: versión con "coffee" en blanco (el navbar usa holzen-logo.png)
const LOGO = '/Holzen/images/holzen-logo-coffee-blanco.png';

const LIME = '#BBDA1F';
const GREEN = '#26E237'; // verde de la palabra "holzen" del logo (botones)
// Resaltador tipo "brochazo" detrás de la frase destacada: naranja #F52E01 con
// degradado y bordes irregulares a la derecha (SVG como fondo, se estira al texto).
const HIGHLIGHT_BRUSH = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 100' preserveAspectRatio='none'>
    <defs><linearGradient id='g' x1='0' x2='1' y1='0' y2='0'>
      <stop offset='0' stop-color='#FF8A00'/><stop offset='0.55' stop-color='#F52E01'/><stop offset='1' stop-color='#E5300A'/>
    </linearGradient></defs>
    <path fill='url(#g)' d='M3 16 Q70 7 150 11 T300 9 L334 7 L362 13 L344 19 L394 21 L358 29 L399 37 L350 43 L392 52 L349 59 L397 68 L343 75 L376 84 L332 90 Q210 95 120 92 T5 87 Q0 52 3 16 Z'/>
    <path fill='#F52E01' d='M300 24 L384 27 L330 31 Z M296 64 L388 63 L336 68 Z M310 46 L372 47 L320 50 Z'/>
  </svg>`,
)}")`;
const INK = '#0D0D0C';

// Resalta con cursiva y resaltador naranja la parte indicada del titular (p. ej. "second chance")
const highlightTitle = (text: string, highlight: string) => {
  const i = highlight ? text.indexOf(highlight) : -1;
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <span
        className="md:whitespace-nowrap"
        style={{
          fontFamily: "'Dancing Script', cursive",
          fontWeight: 700,
          fontSize: '1.06em',
          letterSpacing: 0,
          lineHeight: 1.05,
          padding: '0 0.42em 0.04em 0.18em',
          backgroundImage: HIGHLIGHT_BRUSH,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
          WebkitBoxDecorationBreak: 'clone',
          boxDecorationBreak: 'clone',
        }}
      >
        {highlight}
      </span>
      {text.slice(i + highlight.length)}
    </>
  );
};

const scrollTo = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
};

const Hero = () => {
  const { t, i18n } = useTranslation();
  const contentRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // En escritorio el titular va siempre en 2 líneas: si alguna línea no cabe
  // (p. ej. en español en pantallas medianas), se reduce la letra lo justo.
  useLayoutEffect(() => {
    const fit = () => {
      const h1 = titleRef.current;
      const box = contentRef.current;
      if (!h1 || !box) return;
      h1.style.removeProperty('--hero-fs');
      if (!window.matchMedia('(min-width: 768px)').matches) return;
      const cs = getComputedStyle(box);
      const avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const w = h1.scrollWidth;
      if (w > avail) {
        h1.style.setProperty('--hero-fs', `${(parseFloat(getComputedStyle(h1).fontSize) * avail * 0.98) / w}px`);
      }
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [i18n.language]);

  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    setMobile(window.matchMedia('(max-width: 767px)').matches);
  }, []);

  // Reproduce el video activo desde el inicio; poco antes de terminar, pasa al siguiente
  useEffect(() => {
    const v = videoRefs.current[active];
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {
      // reproducción automática bloqueada: queda el primer cuadro
    });
    // precarga el siguiente
    const next = videoRefs.current[(active + 1) % HERO_VIDEOS.length];
    if (next) next.preload = 'auto';
    const onTime = () => {
      if (v.duration && v.duration - v.currentTime < FADE_MS / 1000) {
        v.removeEventListener('timeupdate', onTime);
        setActive((i) => (i + 1) % HERO_VIDEOS.length);
      }
    };
    v.addEventListener('timeupdate', onTime);
    return () => v.removeEventListener('timeupdate', onTime);
  }, [active, mobile]);

  // pausa el video que se acaba de ocultar, cuando termina el fundido
  useEffect(() => {
    const t = window.setTimeout(() => {
      videoRefs.current.forEach((v, i) => {
        if (v && i !== active) v.pause();
      });
    }, FADE_MS);
    return () => window.clearTimeout(t);
  }, [active]);

  return (
    <section
      id="hero"
      className="relative w-full overflow-hidden h-screen min-h-[600px]"
      style={{ background: INK }}
    >
      {/* Videos que se alternan con fundido */}
      {HERO_VIDEOS.map((v, i) => (
        <video
          key={i}
          ref={(el) => {
            videoRefs.current[i] = el;
          }}
          src={mobile ? v.mobile : v.web}
          poster={i === 0 ? HERO_POSTER : undefined}
          muted
          playsInline
          preload={i === 0 ? 'auto' : 'metadata'}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: i === active ? 1 : 0, transition: `opacity ${FADE_MS}ms ease-in-out` }}
        />
      ))}

      {/* Oscurecido suave: un velo ligero + viñeta suave en los bordes + un poco más a la izquierda (texto) */}
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.12)' }} />
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 75% 70% at 55% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.42) 100%)' }}
      />
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0.12) 40%, rgba(0,0,0,0) 65%)' }}
      />


      {/* Contenido: el titular queda centrado en la pantalla; logo arriba y botones abajo */}
      <div ref={contentRef} className="relative z-10 h-full max-w-[1400px] mx-auto px-5 md:px-10 flex items-center">
        {/* en móvil este bloque no es "relative": así los botones se anclan abajo del hero */}
        <div className="w-full md:relative">
          <div className="relative">
          <img
            src={LOGO}
            alt="Holzen coffee"
            // logo más pequeño que el titular, pero legible; separado hacia arriba
            className="absolute bottom-full left-0 mb-40 md:mb-14 h-14 md:h-20 w-auto block"
          />
          <h1
            ref={titleRef}
            // escritorio: siempre 2 líneas (sin cortes); móvil: baja de línea según el ancho
            className="whitespace-pre-line md:whitespace-pre"
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontWeight: 600,
              // escritorio: −1 pt respecto a la versión anterior; móvil: +1 pt (2.4rem → 2.4rem + 1.33px)
              fontSize: 'var(--hero-fs, clamp(calc(2.4rem + 1.33px), calc(6.8vw + 9.33px), calc(5.7rem + 9.33px)))',
              lineHeight: 1.03,
              letterSpacing: '-0.025em',
              color: '#FFFFFF',
              margin: 0,
            }}
          >
            {highlightTitle(t('hero_subtitle'), t('hero_subtitle_highlight'))}
          </h1>
          </div>

          {/* móvil: botones abajo, justo encima del texto "Specialty coffee · Peru"; escritorio: debajo del titular */}
          <div className="absolute left-5 right-5 bottom-14 md:left-0 md:right-auto md:bottom-auto md:top-full md:mt-14 flex flex-wrap gap-3">
            <button
              onClick={() => scrollTo('products')}
              className="inline-flex items-center rounded-full px-6 py-2.5 text-sm font-medium tracking-wide uppercase whitespace-nowrap cursor-pointer transition-all duration-200 hover:bg-white hover:border-white"
              style={{ background: GREEN, border: `1px solid ${GREEN}`, color: INK }}
            >
              {t('hero_cta_primary')}
            </button>
            <button
              onClick={() => scrollTo('farmers')}
              className="inline-flex items-center rounded-full px-6 py-2.5 text-sm font-medium tracking-wide whitespace-nowrap cursor-pointer transition-all duration-200 hover:!bg-[#26E237] hover:!text-[#0D0D0C]"
              style={{ background: 'transparent', border: `1px solid ${GREEN}`, color: GREEN }}
            >
              {t('hero_cta_secondary')}
            </button>
          </div>
        </div>

        {/* Pie pequeño */}
        <p
          className="absolute bottom-0 left-5 md:left-10 pb-5 md:pb-6 text-[11px] tracking-[0.18em] uppercase"
          style={{ fontFamily: "'Inter', system-ui, sans-serif", color: LIME, opacity: 0.85 }}
        >
          {t('hero_eyebrow')}
        </p>
      </div>
    </section>
  );
};

export default Hero;
