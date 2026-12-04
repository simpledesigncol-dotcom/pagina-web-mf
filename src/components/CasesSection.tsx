import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Pause, Play } from 'lucide-react';
import { CASES_LIST, CaseSlug, CaseStudy } from '../data/content';
import { playMarkerSlash, playStampThunk } from '../utils/soundEngine';
import { CorbataCharacter } from './CorbataCharacter';
import { TachonCharacter } from './TachonCharacter';

interface CasesSectionProps {
  soundMuted: boolean;
  activeCase: CaseSlug;
  onSelectCase: (slug: CaseSlug) => void;
  activeScene: string;
  onSelectScene: (scene: string) => void;
}

/**
 * <CasesSection /> — JUGADAS A PANTALLA COMPLETA
 * Cada caso ocupa pantalla completa a sangre con degradado oscuro (#0A0A0A):
 * 01 Pepe y Roni ("Las filas no son aburridas.")
 * 02 Supermercados Comunal ("Julián Pinilla")
 * 03 KFC ("Grabación y edición")
 * Incluye índice 01/02/03 con miniaturas, logos reales de clientes,
 * barra de progreso minimalista en rojo (#E11B1B), transición con barrido de rayón rojo
 * sin recargar página, enlace "Pásala ↗", "Siguiente jugada →" y CTA "Tengo un proyecto ↗".
 */
export const CasesSection: React.FC<CasesSectionProps> = ({
  soundMuted,
  activeCase,
  onSelectCase,
  activeScene,
  onSelectScene,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [slashSweeping, setSlashSweeping] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [selectedClipId, setSelectedClipId] = useState<string>('fila');

  const currentIndex = Math.max(
    0,
    CASES_LIST.findIndex((c) => c.slug === activeCase)
  );
  const currentCase: CaseStudy = CASES_LIST[currentIndex] ?? CASES_LIST[0];

  useEffect(() => {
    if (currentCase.extraClips && currentCase.extraClips.length > 0) {
      const match = currentCase.extraClips.find((c) => c.id === activeScene);
      setSelectedClipId(match ? match.id : currentCase.extraClips[0].id);
    }
    setIsPlaying(false);
    setProgressPct(0);
  }, [currentCase, activeScene]);

  const activeVideoUrl =
    currentCase.extraClips?.find((c) => c.id === selectedClipId)?.videoUrl ??
    currentCase.videoUrl;

  const switchCaseWithSlash = (nextSlug: CaseSlug, defaultScene = '') => {
    if (nextSlug === activeCase) return;
    playMarkerSlash(soundMuted);
    setSlashSweeping(true);
    window.setTimeout(() => {
      onSelectCase(nextSlug);
      onSelectScene(defaultScene);
    }, 170);
    window.setTimeout(() => {
      setSlashSweeping(false);
    }, 420);
  };

  const handleNextCase = () => {
    const nextIdx = (currentIndex + 1) % CASES_LIST.length;
    const nextCase = CASES_LIST[nextIdx];
    switchCaseWithSlash(nextCase.slug, nextCase.extraClips?.[0]?.id ?? '');
  };

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play();
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vid = videoRef.current;
    if (!vid || !vid.duration) return;
    const nextPct = Number(e.target.value);
    vid.currentTime = (nextPct / 100) * vid.duration;
    setProgressPct(nextPct);
  };

  const handleShare = async () => {
    playStampThunk(soundMuted);
    const url = new URL(window.location.href);
    url.searchParams.set('caso', currentCase.slug);
    if (selectedClipId) {
      url.searchParams.set('escena', selectedClipId);
    }
    const shareUrl = `${url.origin}${url.pathname}?${url.searchParams.toString()}#jugadas`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: `MALA FAMA — ${currentCase.client}`,
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopiedSlug(currentCase.slug);
      window.setTimeout(() => setCopiedSlug(null), 2200);
    } catch {
      // Cancelado por usuario
    }
  };

  return (
    <section
      id="jugadas"
      aria-labelledby="heading-jugadas"
      className="relative w-full min-h-[100dvh] bg-[#0A0A0A] text-[#F5F5F5] overflow-hidden border-t border-white/10 flex flex-col justify-between"
    >
      {/* Fondo a sangre con imagen/poster del caso activo + degradado oscuro para lectura AA */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <img
          src={currentCase.poster}
          alt=""
          className="w-full h-full object-cover opacity-35 transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/85 to-[#0A0A0A]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/80" />
      </div>

      {/* Transición barrido con rayón rojo al cambiar de jugada */}
      <AnimatePresence>
        {slashSweeping && (
          <motion.div
            key="red-slash-sweep"
            initial={{ x: '-105%' }}
            animate={{ x: '105%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 flex items-center"
          >
            <div className="w-full h-32 sm:h-44 -rotate-6 bg-[#E11B1B] opacity-90 shadow-[0_0_60px_rgba(225,27,27,0.65)]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cabecera superior con índice 01 / 02 / 03 + miniaturas */}
      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 md:px-10 pt-24 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/15 pb-5">
          <p id="heading-jugadas" className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3]">
            Jugadas · {currentCase.index} / 03
          </p>

          <div
            role="tablist"
            aria-label="Seleccionar jugada"
            className="flex flex-wrap items-center gap-3"
          >
            {CASES_LIST.map((item) => {
              const selected = item.slug === currentCase.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() =>
                    switchCaseWithSlash(item.slug, item.extraClips?.[0]?.id ?? '')
                  }
                  className={`group flex items-center gap-2.5 pr-3 py-1 transition-opacity min-h-[44px] ${
                    selected ? 'opacity-100' : 'opacity-55 hover:opacity-95'
                  }`}
                >
                  <img
                    src={item.poster}
                    alt=""
                    className={`w-10 h-10 object-cover transition-all ${
                      selected
                        ? 'ring-2 ring-[#E11B1B]'
                        : 'grayscale group-hover:grayscale-0'
                    }`}
                  />
                  <div className="text-left">
                    <span
                      className={`block text-[11px] tabular-nums ${
                        selected ? 'text-[#E11B1B]' : 'text-[#A3A3A3]'
                      }`}
                    >
                      {item.index}
                    </span>
                    <span className="block text-xs font-medium text-[#F5F5F5] whitespace-nowrap">
                      {item.client}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Cuerpo principal del caso a pantalla completa */}
      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 md:px-10 py-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Columna izquierda: logo cliente, cliente, titular grande, cita y clips */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center gap-3.5">
            <img
              src={currentCase.logo}
              alt={currentCase.logoAlt}
              className={`w-11 h-11 object-cover shrink-0 ${
                currentCase.slug === 'kfc'
                  ? 'bg-white p-1 rounded-md object-contain'
                  : 'rounded-full'
              }`}
            />
            <span className="text-base font-medium text-[#F5F5F5]">
              {currentCase.client}
            </span>
          </div>

          <h3 className="text-[clamp(2.4rem,5.4vw,4.5rem)] font-medium tracking-[-0.035em] leading-[1.02] text-[#F5F5F5]">
            {currentCase.title}
          </h3>

          <p className="text-base sm:text-lg text-[#D4D4D4] leading-relaxed max-w-xl">
            {currentCase.quote}
          </p>

          {/* Clips múltiples si es Pepe y Roni, o acción directa */}
          {currentCase.extraClips ? (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {currentCase.extraClips.map((clip) => {
                const active = clip.id === selectedClipId;
                return (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={() => {
                      setSelectedClipId(clip.id);
                      onSelectScene(clip.id);
                      setIsPlaying(false);
                      setProgressPct(0);
                    }}
                    className={`inline-flex items-center gap-2 text-sm font-medium px-4 py-2.5 transition-colors min-h-[44px] ${
                      active
                        ? 'text-[#E11B1B] bg-white/5 border border-[#E11B1B]/60'
                        : 'text-[#F5F5F5] hover:text-[#E11B1B] border border-white/15'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
                    <span>{clip.label}</span>
                  </button>
                );
              })}
            </div>
          ) : activeVideoUrl ? (
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-2.5 text-sm sm:text-base font-medium text-[#E11B1B] hover:text-[#F5F5F5] transition-colors py-2 min-h-[44px]"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              )}
              <span>
                {isPlaying ? 'Pausar pieza' : `${currentCase.actionLabel} ↗`}
              </span>
            </button>
          ) : null}
        </div>

        {/* Columna derecha: video vertical real con barra minimalista roja o estado vacío con personajes */}
        <div className="lg:col-span-6 flex flex-col items-center lg:items-end">
          {activeVideoUrl ? (
            <div className="w-full max-w-[340px] space-y-3">
              <video
                ref={videoRef}
                key={activeVideoUrl}
                controls
                playsInline
                preload="metadata"
                poster={currentCase.poster}
                src={activeVideoUrl}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                onTimeUpdate={(e) => {
                  const vid = e.currentTarget;
                  if (vid.duration > 0) {
                    setProgressPct((vid.currentTime / vid.duration) * 100);
                  }
                }}
                className="w-full aspect-[9/16] max-h-[500px] bg-black object-contain"
              />

              {/* Barra minimalista de progreso roja inspirada en el mockup 2 */}
              <div className="flex items-center gap-3 px-1">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pausar video' : 'Reproducir video'}
                  className="text-[#F5F5F5] hover:text-[#E11B1B] transition-colors p-1 min-w-[36px] min-h-[36px] flex items-center justify-center"
                >
                  {isPlaying ? (
                    <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  )}
                </button>

                <input
                  type="range"
                  min={0}
                  max={100}
                  step={0.5}
                  value={progressPct}
                  onChange={handleScrub}
                  aria-label="Progreso de reproducción"
                  className="w-full accent-[#E11B1B] h-1 bg-white/25 cursor-pointer"
                />
              </div>
            </div>
          ) : (
            /* Estado sin archivo de video aún para KFC: muestra objeto real + personajes (regla UX estados vacíos) */
            <div className="w-full max-w-[440px] bg-[#111111]/85 p-6 sm:p-8 flex flex-col items-center text-center gap-4">
              <img
                src={currentCase.poster}
                alt="Cinta MiniDV KFC × Dayron Moreno"
                className="w-56 h-auto object-contain opacity-90"
              />
              <div className="flex items-center justify-center gap-2 pt-2">
                <TachonCharacter pose="observing" className="w-24 h-auto" />
                <CorbataCharacter pose="floating" className="w-20 h-auto" />
              </div>
              <p className="text-sm text-[#D4D4D4] max-w-xs leading-relaxed">
                Aquí va el corte final de KFC × Dayron Moreno. Todavía falta subir su archivo <span className="text-[#F5F5F5] font-medium">.mp4</span> a <span className="text-[#E11B1B]">public/media/</span>.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Pie inferior del caso: Pásala ↗ · Siguiente jugada → · CTA Tengo un proyecto ↗ */}
      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 md:px-10 pt-4 pb-10 border-t border-white/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex items-center gap-1.5 text-[#F5F5F5] hover:text-[#E11B1B] transition-colors min-h-[44px]"
            >
              {copiedSlug === currentCase.slug ? (
                <>
                  <Check className="w-4 h-4 text-[#E11B1B]" aria-hidden="true" />
                  <span>Enlace copiado</span>
                </>
              ) : (
                <span>Pásala ↗</span>
              )}
            </button>

            <button
              type="button"
              onClick={handleNextCase}
              className="inline-flex items-center gap-1.5 font-medium text-[#F5F5F5] hover:text-[#E11B1B] transition-colors min-h-[44px]"
            >
              <span>Siguiente jugada →</span>
            </button>
          </div>

          <a
            href="#contacto"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 font-medium text-[#F5F5F5] hover:text-[#E11B1B] transition-colors min-h-[44px]"
          >
            <span className="text-[#A3A3A3]">¿Quieres una jugada así?</span>
            <span className="text-[#E11B1B]">Tengo un proyecto ↗</span>
          </a>
        </div>
      </div>
    </section>
  );
};
