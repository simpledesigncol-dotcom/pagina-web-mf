import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { CASES_LIST, CaseSlug, CaseStudy } from '../data/content';
import { playMarkerSlash, playStampThunk } from '../utils/soundEngine';

interface CasesSectionProps {
  soundMuted: boolean;
  activeCase: CaseSlug;
  activeClipId: string;
  playerOpen: boolean;
  onSwitchCase: (slug: CaseSlug, clipId: string, openPlayer: boolean) => void;
  onSelectClip: (clipId: string) => void;
  onOpenPlayer: () => void;
  onReturnToPoster: () => void;
  onStartProjectFromCase: (clientName: string) => void;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/**
 * <CasesSection /> — NUESTRAS CAMPAÑAS
 * 1. Primer nivel: selector de clientes («Pepe y Roni», «KFC × Dayro Moreno», «Supermercados Comunal»).
 * 2. Dentro de «Pepe y Roni»: tres fichas hermanas con enlace directo propio:
 *    - «Las filas no son aburridas» (historia de papayera + fila + resultados Pizza Master 2025/2026)
 *    - «El horno» / «Horno en la calle» (solo material de horno en calle)
 *    - «Jacobsen» / «Pepe y Roni × Jacobsen» (solo material de lanzamiento con Jacobsen)
 * 3. KFC × Dayro Moreno: fotograma original del rodaje, crédito «Grabación y edición» y texto aprobado.
 * 4. Supermercados Comunal · Julián Pinilla: texto y video originales sin añadidos.
 */
export const CasesSection: React.FC<CasesSectionProps> = ({
  soundMuted,
  activeCase,
  activeClipId,
  playerOpen,
  onSwitchCase,
  onSelectClip,
  onOpenPlayer,
  onReturnToPoster,
  onStartProjectFromCase,
}) => {
  const prefersReduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [slashSweeping, setSlashSweeping] = useState(false);

  const currentIndex = Math.max(
    0,
    CASES_LIST.findIndex((c) => c.slug === activeCase)
  );
  const currentCase: CaseStudy = CASES_LIST[currentIndex] ?? CASES_LIST[0];

  const activeClip =
    currentCase.clips.find((c) => c.id === activeClipId) ??
    currentCase.clips[0] ??
    null;

  const hasSiblingCards = currentCase.clips.length > 1;
  const activeTitle = activeClip?.label ?? currentCase.title;
  const activeCredit = activeClip?.credit ?? currentCase.credit;
  const activeDescription = activeClip?.description ?? currentCase.description;
  const activeVideoUrl = activeClip?.videoUrl ?? currentCase.videoUrl;
  const activePoster = activeClip?.poster ?? currentCase.poster;
  const activeResultsTitle = activeClip?.resultsTitle;
  const activeResults = activeClip?.results;

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, [activeCase, activeClipId, playerOpen]);

  const pauseCurrentVideo = () => {
    const vid = videoRef.current;
    if (vid && !vid.paused) {
      vid.pause();
    }
    setIsPlaying(false);
  };

  const buildShareUrl = (overrideClipId?: string, forceOpen = true) => {
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('proyecto', currentCase.slug);
    const clipToUse = overrideClipId ?? activeClip?.id;
    if (clipToUse) {
      url.searchParams.set('corte', clipToUse);
    }
    url.searchParams.set('ver', forceOpen ? '1' : '0');
    return `${url.origin}${url.pathname}?${url.searchParams.toString()}#proyectos`;
  };

  const handleSelectProject = (nextSlug: CaseSlug, keepPlayerOpen: boolean) => {
    const nextCase = CASES_LIST.find((c) => c.slug === nextSlug) ?? CASES_LIST[0];
    const nextDefaultClip = nextCase.clips[0]?.id ?? '';

    if (nextSlug === activeCase) {
      if (keepPlayerOpen && !playerOpen) {
        onOpenPlayer();
      }
      return;
    }

    pauseCurrentVideo();
    playMarkerSlash(soundMuted);

    if (!prefersReduced) {
      setSlashSweeping(true);
      window.setTimeout(() => {
        onSwitchCase(nextSlug, nextDefaultClip, keepPlayerOpen);
      }, 120);
      window.setTimeout(() => {
        setSlashSweeping(false);
      }, 320);
    } else {
      onSwitchCase(nextSlug, nextDefaultClip, keepPlayerOpen);
    }
  };

  const handlePickClip = (clipId: string) => {
    if (clipId === activeClip?.id) return;
    pauseCurrentVideo();
    playMarkerSlash(soundMuted);
    onSelectClip(clipId);
  };

  const handleOpen = () => {
    playStampThunk(soundMuted);
    onOpenPlayer();
  };

  const handleBackToPosters = () => {
    pauseCurrentVideo();
    onReturnToPoster();
  };

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play();
    } else {
      vid.pause();
    }
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vid = videoRef.current;
    if (!vid || !duration) return;
    const nextTime = (Number(e.target.value) / 100) * duration;
    vid.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleCopyLink = async (overrideClipId?: string) => {
    const shareUrl = buildShareUrl(overrideClipId, playerOpen || Boolean(overrideClipId));
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedUrl(shareUrl);
      window.setTimeout(() => setCopiedUrl(null), 2600);
    } catch {
      setCopiedUrl(shareUrl);
    }
  };

  const handleShare = async () => {
    playStampThunk(soundMuted);
    const shareUrl = buildShareUrl(undefined, true);
    try {
      if (navigator.share) {
        await navigator.share({
          title: `MALA FAMA — ${currentCase.client} · ${activeTitle}`,
          text: activeDescription,
          url: shareUrl,
        });
        return;
      }
    } catch {
      // Fallback a portapapeles
    }
    await handleCopyLink(activeClip?.id);
  };

  return (
    <section
      id="proyectos"
      aria-labelledby="heading-proyectos"
      className="relative w-full min-h-[100dvh] bg-[#0B0B0B] text-[#F6F2EA] border-t border-white/10 overflow-hidden flex flex-col justify-between scroll-mt-14"
    >
      <AnimatePresence>
        {slashSweeping && !prefersReduced && (
          <motion.div
            key="project-slash-sweep"
            initial={{ x: '-105%' }}
            animate={{ x: '105%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 flex items-center"
          >
            <div className="w-full h-24 -rotate-3 bg-[#FF1A17]/85 blur-md" />
          </motion.div>
        )}
      </AnimatePresence>

      {!playerOpen ? (
        /* ==============================================================
           MODO 1: AFICHE Y FICHAS DE NUESTRAS CAMPAÑAS
           ============================================================== */
        <div className="relative min-h-[100dvh] w-full flex flex-col justify-between">
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
            <img
              src={activePoster}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[50%_22%] opacity-55 transition-opacity duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#0B0B0B]/80 to-[#0B0B0B]/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-transparent to-[#0B0B0B]/80" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 md:px-12 pt-20 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-xs sm:text-sm font-normal text-[#FF1A17] mb-1.5">
                Lo que hemos hecho
              </p>
              <h2
                id="heading-proyectos"
                className="text-[clamp(2.4rem,5vw,4.3rem)] font-normal tracking-[-0.035em] leading-[1.02] text-[#F6F2EA]"
              >
                Nuestras campañas
              </h2>
            </div>

            {/* Primer nivel: selector de clientes */}
            <div
              role="tablist"
              aria-label="Seleccionar cliente"
              className="flex flex-wrap items-center gap-6 sm:gap-8"
            >
              {CASES_LIST.map((item) => {
                const isSelected = item.slug === currentCase.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectProject(item.slug, false)}
                    className={`relative whitespace-nowrap shrink-0 text-sm sm:text-base font-normal pb-2 transition-colors min-h-[44px] inline-flex items-center ${
                      isSelected
                        ? 'text-[#F6F2EA]'
                        : 'text-[#A8A29E] hover:text-[#F6F2EA]'
                    }`}
                  >
                    <span>{item.client}</span>
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#FF1A17]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 md:px-12 pt-8 pb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div className="space-y-4 max-w-2xl">
              <div className="flex items-center gap-3">
                <img
                  src={currentCase.logo}
                  alt={currentCase.logoAlt}
                  referrerPolicy="no-referrer"
                  className={`w-10 h-10 object-cover shrink-0 ${
                    currentCase.slug === 'kfc'
                      ? 'bg-white p-1 rounded-md object-contain'
                      : 'rounded-full'
                  }`}
                />
                <span className="text-base font-normal text-[#F6F2EA]">
                  {currentCase.client}
                </span>
              </div>

              <h3 className="text-[clamp(1.95rem,4vw,3.3rem)] font-normal tracking-[-0.035em] leading-[1.04] text-[#F6F2EA]">
                {activeTitle}
              </h3>

              <p className="text-xs sm:text-sm font-normal text-[#A8A29E]">
                {activeCredit}
              </p>

              <p className="text-sm sm:text-base font-normal text-[#F6F2EA]/90 leading-relaxed max-w-xl">
                {activeDescription}
              </p>

              {/* Resultados únicamente para Pepe y Roni en «Las filas no son aburridas» */}
              {activeResultsTitle && activeResults && activeResults.length > 0 && (
                <div className="pt-2 border-t border-white/15 space-y-1.5">
                  <p className="text-xs font-normal text-[#FF1A17]">
                    {activeResultsTitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs sm:text-sm text-[#F6F2EA]">
                    {activeResults.map((resLine) => (
                      <span key={resLine}>{resLine}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={handleOpen}
                  className="inline-flex items-center gap-2.5 text-base sm:text-lg font-normal text-[#FF1A17] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px]"
                >
                  <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                  <span>{currentCase.actionLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleShare()}
                  className="inline-flex items-center gap-1.5 text-sm font-normal text-[#A8A29E] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px]"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="w-4 h-4 text-[#FF1A17]" aria-hidden="true" />
                      <span>Enlace copiado</span>
                    </>
                  ) : (
                    <span>Compartir pieza</span>
                  )}
                </button>
              </div>
            </div>

            {/* Segundo nivel en Pepe y Roni: tres fichas hermanas, cada una con su enlace directo */}
            {hasSiblingCards && (
              <div className="w-full lg:w-[440px] shrink-0 border-t lg:border-t-0 lg:border-l border-white/15 pt-5 lg:pt-0 lg:pl-8 space-y-3">
                <p className="text-xs font-normal text-[#A8A29E]">
                  Campañas de {currentCase.client}
                </p>

                <div
                  role="tablist"
                  aria-label={`Campañas de ${currentCase.client}`}
                  className="divide-y divide-white/10 border-t border-b border-white/10"
                >
                  {currentCase.clips.map((clip) => {
                    const isSelected = clip.id === activeClip?.id;
                    const directHref = `?proyecto=${currentCase.slug}&corte=${clip.id}&ver=1#proyectos`;
                    return (
                      <div
                        key={clip.id}
                        className={`flex items-center justify-between gap-3 py-2.5 px-2 transition-colors ${
                          isSelected ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                        }`}
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => handlePickClip(clip.id)}
                          className="flex-1 text-left flex items-center gap-3 py-1.5 min-h-[40px]"
                        >
                          <span
                            aria-hidden="true"
                            className={`text-xs w-3.5 shrink-0 ${
                              isSelected ? 'text-[#FF1A17]' : 'text-transparent'
                            }`}
                          >
                            ▶
                          </span>
                          <span className="space-y-0.5">
                            <span className="block text-sm sm:text-base font-normal text-[#F6F2EA]">
                              {clip.shortLabel}
                            </span>
                            {clip.label !== clip.shortLabel && (
                              <span className="block text-xs text-[#A8A29E]">
                                {clip.label}
                              </span>
                            )}
                          </span>
                        </button>

                        <a
                          href={directHref}
                          onClick={(e) => {
                            e.preventDefault();
                            onSwitchCase(currentCase.slug, clip.id, true);
                          }}
                          aria-label={`Abrir enlace directo a ${clip.label}`}
                          className="shrink-0 text-xs text-[#A8A29E] hover:text-[#FF1A17] transition-colors py-2 px-1.5 min-h-[40px] inline-flex items-center"
                        >
                          Abrir ↗
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ==============================================================
           MODO 2: REPRODUCTOR ABIERTO CON FICHAS HERMANAS Y VIDEO
           ============================================================== */
        <div className="relative min-h-[100dvh] w-full bg-[#0B0B0B] flex flex-col pt-20 sm:pt-24 pb-10">
          {/* Barra superior: volver + selector de clientes */}
          <div className="mx-auto w-full max-w-[1360px] px-6 md:px-12 pb-5 border-b border-white/10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <button
                type="button"
                onClick={handleBackToPosters}
                className="inline-flex items-center self-start text-sm font-normal text-[#A8A29E] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px] whitespace-nowrap"
              >
                ← Nuestras campañas
              </button>

              <div
                role="tablist"
                aria-label="Cambiar de cliente dentro del reproductor"
                className="flex flex-wrap items-center gap-4 sm:gap-7"
              >
                {CASES_LIST.map((item) => {
                  const isSelected = item.slug === currentCase.slug;
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-label={item.client}
                      onClick={() => handleSelectProject(item.slug, true)}
                      className={`relative whitespace-nowrap shrink-0 text-sm sm:text-base font-normal pb-2 pt-1 px-1 transition-colors min-h-[44px] inline-flex items-center ${
                        isSelected
                          ? 'text-[#F6F2EA]'
                          : 'text-[#A8A29E] hover:text-[#F6F2EA]'
                      }`}
                    >
                      <span className="sm:hidden">{item.shortLabel}</span>
                      <span className="hidden sm:inline">{item.client}</span>
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#FF1A17]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Cuerpo del reproductor */}
          <div className="mx-auto w-full max-w-[1360px] px-6 md:px-12 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start flex-1">
            {/* Info + texto aprobado + resultados opcionales */}
            <div className="order-1 lg:col-span-5 lg:col-start-1 lg:row-start-1 space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src={currentCase.logo}
                  alt={currentCase.logoAlt}
                  referrerPolicy="no-referrer"
                  className={`w-9 h-9 object-cover shrink-0 ${
                    currentCase.slug === 'kfc'
                      ? 'bg-white p-1 rounded-md object-contain'
                      : 'rounded-full'
                  }`}
                />
                <span className="text-sm sm:text-base font-normal text-[#F6F2EA]">
                  {currentCase.client}
                </span>
              </div>

              <h2
                id="heading-proyectos"
                className="text-[clamp(2.1rem,4.2vw,3.5rem)] font-normal tracking-[-0.035em] leading-[1.04] text-[#F6F2EA]"
              >
                {activeTitle}
              </h2>

              <p className="text-xs sm:text-sm font-normal text-[#A8A29E]">
                {activeCredit}
              </p>

              <p className="text-sm sm:text-base font-normal text-[#F6F2EA]/90 leading-relaxed">
                {activeDescription}
              </p>

              {activeResultsTitle && activeResults && activeResults.length > 0 && (
                <div className="pt-2 border-t border-white/15 space-y-1.5">
                  <p className="text-xs font-normal text-[#FF1A17]">
                    {activeResultsTitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs sm:text-sm text-[#F6F2EA]">
                    {activeResults.map((resLine) => (
                      <span key={resLine}>{resLine}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Acciones de pieza y enlace directo */}
              <div className="flex flex-wrap items-center gap-5 pt-1">
                <button
                  type="button"
                  onClick={() => void handleShare()}
                  className="inline-flex items-center gap-1.5 text-sm font-normal text-[#F6F2EA] hover:text-[#FF1A17] transition-colors py-2 min-h-[44px]"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="w-4 h-4 text-[#FF1A17]" aria-hidden="true" />
                      <span>Enlace copiado</span>
                    </>
                  ) : (
                    <span>Compartir pieza</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyLink(activeClip?.id)}
                  className="inline-flex items-center text-xs sm:text-sm font-normal text-[#A8A29E] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px]"
                >
                  Copiar enlace
                </button>

                {currentCase.youtubeId && (
                  <a
                    href={`https://youtube.com/shorts/${currentCase.youtubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-xs sm:text-sm font-normal text-[#A8A29E] hover:text-[#FF1A17] transition-colors py-2 min-h-[44px]"
                  >
                    Ver en YouTube ↗
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => onStartProjectFromCase(currentCase.client)}
                  className="inline-flex items-center gap-1.5 text-sm font-normal text-[#FF1A17] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px] whitespace-nowrap"
                >
                  <span>Tengo un proyecto ↗</span>
                </button>
              </div>
            </div>

            {/* Video único en proporción original (9:16) y barra de reproducción única */}
            <div className="order-2 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2 flex flex-col items-center">
              {activeVideoUrl ? (
                <div className="w-full max-w-[300px] sm:max-w-[310px] space-y-3">
                  <div className="relative w-full aspect-[9/16] bg-black overflow-hidden">
                    <video
                      ref={videoRef}
                      key={activeVideoUrl}
                      playsInline
                      preload="metadata"
                      muted={videoMuted}
                      poster={activePoster}
                      src={activeVideoUrl}
                      onClick={togglePlay}
                      onLoadedMetadata={(e) => {
                        setDuration(e.currentTarget.duration || 0);
                      }}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onEnded={() => setIsPlaying(false)}
                      onTimeUpdate={(e) => {
                        setCurrentTime(e.currentTarget.currentTime);
                      }}
                      className="w-full h-full object-contain cursor-pointer"
                    />

                    {!isPlaying && (
                      <button
                        type="button"
                        onClick={togglePlay}
                        aria-label="Reproducir video"
                        className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/10 transition-colors"
                      >
                        <span className="w-16 h-16 rounded-full border border-[#F6F2EA]/80 bg-black/50 flex items-center justify-center text-[#F6F2EA]">
                          <Play className="w-6 h-6 fill-current ml-0.5" aria-hidden="true" />
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3 px-1">
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Pausar pieza' : 'Reproducir pieza'}
                      className="text-[#F6F2EA] hover:text-[#FF1A17] transition-colors p-1.5 min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0"
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                      ) : (
                        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      )}
                    </button>

                    <span className="text-xs font-normal tabular-nums text-[#A8A29E] whitespace-nowrap shrink-0">
                      {formatSeconds(currentTime)} / {formatSeconds(duration)}
                    </span>

                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={0.5}
                      value={duration > 0 ? (currentTime / duration) * 100 : 0}
                      onChange={handleScrub}
                      aria-label="Progreso de reproducción"
                      className="w-full accent-[#FF1A17] h-1 bg-white/25 cursor-pointer"
                    />

                    <button
                      type="button"
                      onClick={() => setVideoMuted((m) => !m)}
                      aria-label={videoMuted ? 'Activar audio del video' : 'Silenciar video'}
                      className="text-[#A8A29E] hover:text-[#F6F2EA] transition-colors p-1.5 min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0"
                    >
                      {videoMuted ? (
                        <VolumeX className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              ) : currentCase.youtubeId ? (
                <div className="w-full max-w-[300px] sm:max-w-[310px] space-y-3">
                  <div className="relative w-full aspect-[9/16] bg-black overflow-hidden">
                    <iframe
                      key={currentCase.youtubeId}
                      src={`https://www.youtube-nocookie.com/embed/${currentCase.youtubeId}?rel=0&modestbranding=1&playsinline=1&controls=1`}
                      title={`${currentCase.client} — ${currentCase.credit}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  </div>
                </div>
              ) : (
                <div className="w-full max-w-[380px] py-8 flex flex-col items-center text-center gap-5">
                  <img
                    src={activePoster}
                    alt={currentCase.client}
                    referrerPolicy="no-referrer"
                    className="w-60 h-auto object-contain"
                  />
                </div>
              )}
            </div>

            {/* Fichas hermanas dentro del reproductor (Pepe y Roni: Las filas no son aburridas, El horno, Jacobsen) */}
            {hasSiblingCards && (
              <div className="order-3 lg:col-span-5 lg:col-start-1 lg:row-start-2 pt-3 border-t border-white/10 space-y-3">
                <p className="text-xs font-normal text-[#A8A29E]">
                  Campañas de {currentCase.client}
                </p>

                <ul className="space-y-1">
                  {currentCase.clips.map((clip) => {
                    const isActive = activeClip?.id === clip.id;
                    return (
                      <li key={clip.id}>
                        <button
                          type="button"
                          aria-current={isActive ? 'true' : undefined}
                          onClick={() => handlePickClip(clip.id)}
                          className={`w-full text-left flex items-center justify-between gap-3 py-2.5 min-h-[44px] transition-colors ${
                            isActive
                              ? 'text-[#F6F2EA]'
                              : 'text-[#A8A29E] hover:text-[#F6F2EA]'
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className={`text-xs w-4 shrink-0 ${
                                isActive ? 'text-[#FF1A17]' : 'text-transparent'
                              }`}
                            >
                              ▶
                            </span>
                            <span className="text-base sm:text-lg font-normal tracking-[-0.015em]">
                              {clip.shortLabel}
                            </span>
                          </span>
                          {clip.label !== clip.shortLabel && (
                            <span className="text-xs text-[#A8A29E]">
                              {clip.label}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
