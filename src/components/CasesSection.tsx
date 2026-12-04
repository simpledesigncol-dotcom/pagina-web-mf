import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { CASES_LIST, CaseSlug, CaseStudy } from '../data/content';
import { playMarkerSlash, playStampThunk } from '../utils/soundEngine';

interface CasesSectionProps {
  soundMuted: boolean;
  activeCase: CaseSlug;
  onSelectCase: (slug: CaseSlug) => void;
  activeClipId: string;
  onSelectClip: (clipId: string) => void;
  playerOpen: boolean;
  onTogglePlayer: (open: boolean) => void;
  onStartProjectFromCase: (clientName: string) => void;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/**
 * <CasesSection /> — PROYECTOS
 * 1. Afiche cinematográfico por proyecto con selector legible de los tres nombres y «Ver la pieza».
 * 2. Al abrir, el afiche se convierte en reproductor sobre el mismo fondo negro (#0B0B0B):
 *    - Un solo video activo, una sola barra de reproducción y proporción original (9:16).
 *    - «Otra pieza» alterna los cortes del cliente actual.
 *    - «Siguiente proyecto» cambia al siguiente cliente.
 *    - «Compartir pieza» (con «Copiar enlace» de alternativa) comparte URL directa al cliente y corte.
 *    - «← Proyectos» vuelve al afiche recuperando el proyecto seleccionado.
 *    - En móvil los otros cortes aparecen debajo del video y navegan tocando.
 */
export const CasesSection: React.FC<CasesSectionProps> = ({
  soundMuted,
  activeCase,
  onSelectCase,
  activeClipId,
  onSelectClip,
  playerOpen,
  onTogglePlayer,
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

  const otherClips = currentCase.clips.filter(
    (c) => activeClip && c.id !== activeClip.id
  );

  const activeVideoUrl = activeClip?.videoUrl ?? currentCase.videoUrl;
  const activePoster = activeClip?.poster ?? currentCase.poster;

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, [activeCase, activeClipId, playerOpen]);

  const buildShareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('caso');
    url.searchParams.delete('escena');
    url.searchParams.set('proyecto', currentCase.slug);
    if (activeClip?.id) {
      url.searchParams.set('corte', activeClip.id);
    }
    url.searchParams.set('ver', '1');
    return `${url.origin}${url.pathname}?${url.searchParams.toString()}#proyectos`;
  };

  const switchCase = (nextSlug: CaseSlug, keepPlayerOpen: boolean) => {
    const nextCase = CASES_LIST.find((c) => c.slug === nextSlug) ?? CASES_LIST[0];
    const nextDefaultClip = nextCase.clips[0]?.id ?? '';

    if (nextSlug === activeCase) {
      onTogglePlayer(keepPlayerOpen);
      return;
    }

    playMarkerSlash(soundMuted);
    if (!prefersReduced) {
      setSlashSweeping(true);
      window.setTimeout(() => {
        onSelectCase(nextSlug);
        onSelectClip(nextDefaultClip);
        onTogglePlayer(keepPlayerOpen);
      }, 140);
      window.setTimeout(() => {
        setSlashSweeping(false);
      }, 360);
    } else {
      onSelectCase(nextSlug);
      onSelectClip(nextDefaultClip);
      onTogglePlayer(keepPlayerOpen);
    }
  };

  const handleOpenPlayer = () => {
    playStampThunk(soundMuted);
    if (!activeClipId && currentCase.clips[0]) {
      onSelectClip(currentCase.clips[0].id);
    }
    onTogglePlayer(true);
  };

  const handleReturnToPoster = () => {
    // Al volver desde reproductor, recuperamos el proyecto seleccionado en modo afiche
    if (window.location.search.includes('ver=')) {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('ver');
      window.history.replaceState({}, '', `${cleanUrl.pathname}${cleanUrl.search}#proyectos`);
    }
    onTogglePlayer(false);
  };

  const handleNextProject = () => {
    const nextIdx = (currentIndex + 1) % CASES_LIST.length;
    switchCase(CASES_LIST[nextIdx].slug, playerOpen);
  };

  const handleNextClip = () => {
    if (currentCase.clips.length <= 1) return;
    const idx = currentCase.clips.findIndex((c) => c.id === activeClip?.id);
    const next = currentCase.clips[(idx + 1) % currentCase.clips.length];
    onSelectClip(next.id);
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

  const handleCopyLink = async () => {
    const shareUrl = buildShareUrl();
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
    const shareUrl = buildShareUrl();
    try {
      if (navigator.share) {
        await navigator.share({
          title: `MALA FAMA — ${currentCase.client}`,
          text: activeClip ? `${currentCase.title} · ${activeClip.label}` : currentCase.title,
          url: shareUrl,
        });
        return;
      }
    } catch {
      // Usuario canceló o navigator.share no disponible -> usar copia al portapapeles
    }
    await handleCopyLink();
  };

  const nextProjectObj = CASES_LIST[(currentIndex + 1) % CASES_LIST.length];

  return (
    <section
      id="proyectos"
      aria-labelledby="heading-proyectos"
      className="relative w-full min-h-[100dvh] bg-[#0B0B0B] text-[#F6F2EA] border-t border-white/10 overflow-hidden flex flex-col justify-between scroll-mt-14"
    >
      {/* Barrido rojo breve al cambiar de proyecto */}
      <AnimatePresence>
        {slashSweeping && !prefersReduced && (
          <motion.div
            key="project-slash-sweep"
            initial={{ x: '-105%' }}
            animate={{ x: '105%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 flex items-center"
          >
            <div className="w-full h-28 -rotate-3 bg-[#FF1A17]/85 blur-md" />
          </motion.div>
        )}
      </AnimatePresence>

      {!playerOpen ? (
        /* ==============================================================
           MODO 1: AFICHE CINEMATOGRÁFICO (02-escenas.png arriba derecha)
           ============================================================== */
        <div className="relative min-h-[100dvh] w-full flex flex-col justify-between">
          {/* Imagen de afiche a sangre con scrims para legibilidad AA */}
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
            <img
              src={currentCase.poster}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[50%_22%] opacity-60 transition-opacity duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#0B0B0B]/70 to-[#0B0B0B]/30" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-transparent to-[#0B0B0B]/80" />
          </div>

          {/* Espaciador para la cabecera fija */}
          <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 md:px-12 pt-24">
            <p
              id="heading-proyectos"
              className="text-xs sm:text-sm font-normal text-[#A8A29E]"
            >
              Proyectos
            </p>
          </div>

          {/* Contenido del afiche abajo: izquierda titular y acción, derecha selector de 3 proyectos */}
          <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 md:px-12 pt-20 pb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div className="space-y-5 max-w-2xl">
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

              <h2 className="text-[clamp(2.5rem,5.8vw,4.6rem)] font-normal tracking-[-0.035em] leading-[1.02] text-[#F6F2EA]">
                {currentCase.title}
              </h2>

              <p className="text-sm sm:text-base font-normal text-[#A8A29E]">
                {currentCase.credit}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={handleOpenPlayer}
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

            {/* Selector legible con los tres nombres de proyectos */}
            <div
              role="tablist"
              aria-label="Seleccionar proyecto"
              className="flex flex-wrap items-center gap-6 sm:gap-8 border-t lg:border-t-0 border-white/15 pt-4 lg:pt-0"
            >
              {CASES_LIST.map((item) => {
                const isSelected = item.slug === currentCase.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => switchCase(item.slug, false)}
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
        </div>
      ) : (
        /* ==============================================================
           MODO 2: REPRODUCTOR ABIERTO SOBRE EL MISMO FONDO NEGRO #0B0B0B
           (02-escenas.png abajo izquierda y 05-movil.png columna central)
           ============================================================== */
        <div className="relative min-h-[100dvh] w-full bg-[#0B0B0B] flex flex-col justify-between pt-20 sm:pt-24 pb-8">
          {/* Cuerpo principal del reproductor */}
          <div className="mx-auto w-full max-w-[1360px] px-6 md:px-12 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center my-auto">
            {/* Columna izquierda: cliente, titular grande, crédito y acciones de pieza */}
            <div className="lg:col-span-4 space-y-5">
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
                className="text-[clamp(2.2rem,4.5vw,3.8rem)] font-normal tracking-[-0.035em] leading-[1.03] text-[#F6F2EA]"
              >
                {currentCase.title}
              </h2>

              <p className="text-sm sm:text-base font-normal text-[#A8A29E]">
                {currentCase.credit}
              </p>

              {activeClip && currentCase.clips.length > 1 && (
                <p className="text-xs sm:text-sm font-normal text-[#F6F2EA]/85">
                  Pieza actual: {activeClip.label}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-5 pt-2">
                {currentCase.clips.length > 1 && (
                  <button
                    type="button"
                    onClick={handleNextClip}
                    className="inline-flex items-center gap-1.5 text-sm font-normal text-[#FF1A17] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px]"
                  >
                    <span>Otra pieza</span>
                  </button>
                )}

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
                  onClick={() => void handleCopyLink()}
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
              </div>
            </div>

            {/* Centro: UN solo video activo en proporción original (9:16) y UNA sola barra de reproducción */}
            <div className="lg:col-span-5 flex flex-col items-center">
              {activeVideoUrl ? (
                <div className="w-full max-w-[340px] sm:max-w-[360px] space-y-3">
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

                    {/* Botón central de Play cuando está pausado */}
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

                  {/* Única barra de reproducción minimalista */}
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
                <div className="w-full max-w-[340px] sm:max-w-[360px]">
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
                    src={currentCase.poster}
                    alt={currentCase.client}
                    referrerPolicy="no-referrer"
                    className="w-60 h-auto object-contain"
                  />
                  <p className="text-sm font-normal text-[#A8A29E] leading-relaxed max-w-xs">
                    Pieza registrada para {currentCase.client}.
                  </p>
                </div>
              )}
            </div>

            {/* Columna derecha en escritorio / debajo del video en móvil: otros cortes del mismo cliente */}
            <div className="lg:col-span-3 flex flex-col gap-5">
              {otherClips.length > 0 && (
                <div className="space-y-4">
                  <p className="text-xs font-normal text-[#A8A29E]">
                    Otros cortes de {currentCase.client}
                  </p>
                  <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                    {otherClips.map((clip) => (
                      <button
                        key={clip.id}
                        type="button"
                        onClick={() => onSelectClip(clip.id)}
                        className="group text-left space-y-2 focus-visible:outline-none"
                      >
                        <div className="relative aspect-video w-full overflow-hidden bg-black">
                          <img
                            src={clip.poster}
                            alt={clip.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-300"
                          />
                        </div>
                        <span className="block text-sm font-normal text-[#F6F2EA] group-hover:text-[#FF1A17] transition-colors">
                          {clip.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Barra inferior del reproductor: ← Proyectos · Tengo un proyecto ↗ · Siguiente proyecto → */}
          <div className="mx-auto w-full max-w-[1360px] px-6 md:px-12 pt-5 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
              <button
                type="button"
                onClick={handleReturnToPoster}
                className="inline-flex items-center gap-1.5 font-normal text-[#F6F2EA] hover:text-[#FF1A17] transition-colors py-2 min-h-[44px] whitespace-nowrap"
              >
                <span>← Proyectos</span>
              </button>

              <button
                type="button"
                onClick={() => onStartProjectFromCase(currentCase.client)}
                className="inline-flex items-center gap-1.5 font-normal text-[#FF1A17] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px] whitespace-nowrap"
              >
                <span>Tengo un proyecto ↗</span>
              </button>

              <button
                type="button"
                onClick={handleNextProject}
                className="inline-flex items-center gap-1.5 font-normal text-[#F6F2EA] hover:text-[#FF1A17] transition-colors py-2 min-h-[44px] whitespace-nowrap"
                title={`Siguiente proyecto: ${nextProjectObj.client}`}
              >
                <span>Siguiente proyecto →</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
