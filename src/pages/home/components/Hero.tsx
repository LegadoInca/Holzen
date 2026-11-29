import { useTranslation } from 'react-i18next';
import { useEffect, useRef, useState } from 'react';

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
const ORANGE = '#F52E01'; // naranja del titular (tomado de la imagen de referencia)
const INK = '#0D0D0C';

// Resalta en naranja y letra cursiva la parte indicada del titular (p. ej. "second chance")
const highlightTitle = (text: string, highlight: string) => {
  const i = highlight ? text.indexOf(highlight) : -1;
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <span
        style={{
          color: ORANGE,
          fontFamily: "'Dancing Script', cursive",
          fontWeight: 700,
          fontSize: '1.22em',
          letterSpacing: 0,
          lineHeight: 0.9,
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
  const { t } = useTranslation();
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

      {/* Oscurecido lateral para que el texto lima se lea (como la referencia) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.60) 36%, rgba(0,0,0,0.14) 68%, rgba(0,0,0,0) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(0deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0) 40%)' }}
      />
      {/* Sombra suave abajo a la derecha: asegura que la descripción se lea sobre cualquier foto */}
      <div
        className="absolute inset-0 hidden md:block"
        style={{ background: 'radial-gradient(ellipse 55% 50% at 84% 80%, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0) 72%)' }}
      />
      {/* Degradado arriba: el navbar transparente se lee sobre cualquier foto */}
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 24%)' }}
      />
      <div className="absolute inset-0 bg-black/30 md:hidden" />

      {/* Contenido */}
      <div className="relative z-10 h-full max-w-[1400px] mx-auto px-5 md:px-10 flex flex-col">
        <div className="flex-1 flex items-center pt-[10vh]">
          <div className="w-full flex flex-col md:flex-row md:items-end md:justify-between gap-8 md:gap-12">
            {/* Titular + botones */}
            <div className="max-w-3xl">
              <img
                src={LOGO}
                alt="Holzen coffee"
                // logo más pequeño que el titular, pero legible; un poco elevado
                className="relative -top-3 md:-top-5 h-14 md:h-20 w-auto block mb-4 md:mb-6"
              />
              <h1
                className="whitespace-pre-line"
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontWeight: 600,
                  // +2 pt respecto a la versión anterior
                  fontSize: 'clamp(calc(1.5rem + 5.33px), calc(3.4vw + 5.33px), calc(2.85rem + 5.33px))',
                  lineHeight: 1.03,
                  letterSpacing: '-0.025em',
                  color: '#FFFFFF',
                  margin: '0 0 1.75rem',
                }}
              >
                {highlightTitle(t('hero_subtitle'), t('hero_subtitle_highlight'))}
              </h1>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => scrollTo('products')}
                  className="inline-flex items-center rounded-full px-6 py-2.5 text-sm font-medium tracking-wide uppercase whitespace-nowrap cursor-pointer transition-all duration-200 hover:bg-white hover:border-white"
                  style={{ background: LIME, border: `1px solid ${LIME}`, color: INK }}
                >
                  {t('hero_cta_primary')}
                </button>
                <button
                  onClick={() => scrollTo('farmers')}
                  className="inline-flex items-center rounded-full px-6 py-2.5 text-sm font-medium tracking-wide whitespace-nowrap cursor-pointer transition-all duration-200 hover:!bg-[#BBDA1F] hover:!text-[#0D0D0C]"
                  style={{ background: 'transparent', border: `1px solid ${LIME}`, color: LIME }}
                >
                  {t('hero_cta_secondary')}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Pie pequeño */}
        <p
          className="pb-5 md:pb-6 text-[11px] tracking-[0.18em] uppercase"
          style={{ fontFamily: "'Inter', system-ui, sans-serif", color: LIME, opacity: 0.85 }}
        >
          {t('hero_eyebrow')}
        </p>
      </div>
    </section>
  );
};

export default Hero;
