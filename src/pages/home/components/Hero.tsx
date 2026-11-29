import { useTranslation } from 'react-i18next';
import { useEffect, useRef, useState } from 'react';

// ─────────────────────────────────────────────────────────────
// Fondo del hero: se alternan una foto (con zoom lento) y un video,
// con fundido entre ambos, en ciclo.
//   foto (IMAGE_MS) → fundido → video completo → fundido → foto …
// Los MP4 "-web"/"-mobile" son versiones comprimidas de hero8.mp4 (4K, 28 MB).
// ─────────────────────────────────────────────────────────────
const HERO_IMAGE = '/Holzen/images/hero1-web.jpg';
const HERO_VIDEO = '/Holzen/videos/hero8-web.mp4';
const HERO_VIDEO_MOBILE = '/Holzen/videos/hero8-mobile.mp4';
const IMAGE_MS = 6000; // tiempo que se ve la foto
const FADE_MS = 1400; // duración del fundido
// Logo del hero: versión con "coffee" en blanco (el navbar usa holzen-logo.png)
const LOGO = '/Holzen/images/holzen-logo-coffee-blanco.png';

const LIME = '#BBDA1F';
const INK = '#0D0D0C';

const scrollTo = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
};

const Hero = () => {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showVideo, setShowVideo] = useState(false);
  const [cycle, setCycle] = useState(0); // reinicia el zoom de la foto en cada vuelta
  const [videoSrc, setVideoSrc] = useState(HERO_VIDEO);

  useEffect(() => {
    if (window.matchMedia('(max-width: 767px)').matches) setVideoSrc(HERO_VIDEO_MOBILE);
  }, []);

  // Foto → video: tras IMAGE_MS arranca el video desde el inicio y se funde encima
  useEffect(() => {
    if (showVideo) return;
    const timer = window.setTimeout(() => {
      const v = videoRef.current;
      if (!v) return;
      v.currentTime = 0;
      v.play().then(() => setShowVideo(true)).catch(() => {
        // reproducción automática bloqueada: se queda la foto
      });
    }, IMAGE_MS);
    return () => window.clearTimeout(timer);
  }, [showVideo, cycle]);

  // Video → foto: poco antes de terminar, se funde de vuelta a la foto
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => {
      if (showVideo && v.duration && v.duration - v.currentTime < FADE_MS / 1000) {
        setShowVideo(false);
        setCycle((c) => c + 1);
      }
    };
    const onEnded = () => v.pause();
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('ended', onEnded);
    return () => {
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('ended', onEnded);
    };
  }, [showVideo]);

  return (
    <section
      id="hero"
      className="relative w-full overflow-hidden h-screen min-h-[600px]"
      style={{ background: INK }}
    >
      <style>{`
        @keyframes hero-kenburns { from { transform: scale(1.04); } to { transform: scale(1.14); } }
        @media (prefers-reduced-motion: reduce) { .hero-kenburns { animation: none !important; } }
      `}</style>

      {/* Foto con zoom lento */}
      <img
        key={cycle}
        src={HERO_IMAGE}
        alt=""
        className="hero-kenburns absolute inset-0 w-full h-full object-cover"
        style={{
          objectPosition: '62% 15%',
          animation: `hero-kenburns ${(IMAGE_MS + FADE_MS * 2) / 1000}s ease-out both`,
        }}
      />

      {/* Video que se funde sobre la foto */}
      <video
        ref={videoRef}
        src={videoSrc}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover"
        style={{ opacity: showVideo ? 1 : 0, transition: `opacity ${FADE_MS}ms ease-in-out` }}
      />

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
                className="h-24 md:h-36 w-auto block mb-6 md:mb-8"
              />
              <h1
                className="whitespace-pre-line"
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontWeight: 600,
                  fontSize: 'clamp(1.5rem, 3.4vw, 2.85rem)',
                  lineHeight: 1.03,
                  letterSpacing: '-0.025em',
                  color: LIME,
                  margin: '0 0 1.75rem',
                }}
              >
                {t('hero_subtitle')}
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

            {/* Descripción, pequeña y a la derecha */}
            <p
              className="md:max-w-[22rem] text-[13px] leading-[1.5]"
              style={{ fontFamily: "'Inter', system-ui, sans-serif", color: LIME, textShadow: '0 1px 10px rgba(0,0,0,0.7)' }}
            >
              {t('hero_desc')}
            </p>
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
