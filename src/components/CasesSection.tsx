import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Award, Check, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import {
  CASES_LIST,
  CaseSlug,
  CaseStudy,
  buildCasePath,
} from '../data/content';
import { trackEvent } from '../utils/analytics';
import { playMarkerSlash, playStampThunk } from '../utils/soundEngine';

interface CasesSectionProps {
  activeCase: CaseSlug;
  activeClipId: string;
  isCaseRoute?: boolean;
  onSwitchCase: (slug: CaseSlug, clipId: string) => void;
  onSelectClip: (clipId: string) => void;
  onStartProjectFromCase: (clientName: string) => void;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const CasesSection: React.FC<CasesSectionProps> = ({
  activeCase,
  activeClipId,
  isCaseRoute = false,
  onSwitchCase,
  onSelectClip,
  onStartProjectFromCase,
}) => {
  const prefersReduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const trackedPlaybackKeyRef = useRef<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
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
    setCurrentTime(0);
    setDuration(0);
    const vid = videoRef.current;
    if (!vid || !activeVideoUrl) {
      setIsPlaying(false);
      if (currentCase.youtubeId) {
        const key = `${currentCase.slug}:youtube`;
        if (trackedPlaybackKeyRef.current !== key) {
          trackedPlaybackKeyRef.current = key;
          trackEvent('caso_reproduccion', {
            slug: currentCase.slug,
            cliente: currentCase.client,
            pieza: activeTitle,
          });
        }
      }
      return;
    }
    vid.muted = videoMuted;
    if (!prefersReduced) {
      void vid.play().catch(() => {
        setIsPlaying(false);
      });
    }
  }, [activeCase, activeClipId, activeTitle, activeVideoUrl, currentCase.client, currentCase.slug, currentCase.youtubeId, prefersReduced, videoMuted]);

  const pauseCurrentVideo = () => {
    const vid = videoRef.current;
    if (vid && !vid.paused) {
      vid.pause();
    }
    setIsPlaying(false);
  };

  const buildShareUrl = (overrideClipId?: string) => {
    const casePath = buildCasePath(
      currentCase.slug,
      overrideClipId ?? activeClip?.id
    );
    return `${window.location.origin}${casePath}`;
  };

  const handleSelectProject = (nextSlug: CaseSlug) => {
    if (nextSlug === activeCase) return;

    const nextCase = CASES_LIST.find((c) => c.slug === nextSlug) ?? CASES_LIST[0];
    const nextDefaultClip = nextCase.clips[0]?.id ?? '';

    pauseCurrentVideo();
    playMarkerSlash();

    if (!prefersReduced) {
      setSlashSweeping(true);
      window.setTimeout(() => {
        onSwitchCase(nextSlug, nextDefaultClip);
      }, 120);
      window.setTimeout(() => {
        setSlashSweeping(false);
      }, 320);
    } else {
      onSwitchCase(nextSlug, nextDefaultClip);
    }
  };

  const handlePickClip = (clipId: string) => {
    if (clipId === activeClip?.id) return;
    pauseCurrentVideo();
    playMarkerSlash();
    onSelectClip(clipId);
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
    const shareUrl = buildShareUrl(overrideClipId);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedUrl(shareUrl);
      window.setTimeout(() => setCopiedUrl(null), 2600);
    } catch {
      setCopiedUrl(shareUrl);
    }
  };

  const handleShare = async () => {
    playStampThunk();
    const shareUrl = buildShareUrl(activeClip?.id);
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
      className="relative w-full bg-[#0B0B0B] text-[#F6F2EA] border-t border-white/10 pt-20 pb-16 md:py-24 overflow-hidden scroll-mt-16"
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

      {/* Encabezado y selector de clientes en primer nivel */}
      <div className="mx-auto w-full max-w-[1360px] px-6 md:px-12 pb-8 border-b border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs sm:text-sm font-normal text-[#FF1A17] mb-1.5">
            Lo que hemos hecho
          </p>
          <h2
            id="heading-proyectos"
            className="text-[clamp(2.25rem,4.4vw,3.75rem)] font-normal tracking-[-0.035em] leading-[1.04] text-[#F6F2EA]"
          >
            Nuestras campañas
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Seleccionar cliente"
          className="flex flex-wrap items-center gap-5 sm:gap-8"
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
                onClick={() => handleSelectProject(item.slug)}
                className={`relative whitespace-nowrap shrink-0 text-sm sm:text-base font-normal pb-2 pt-1 transition-colors min-h-[44px] inline-flex items-center ${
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

      {/* Contenido directo: historia + fichas hermanas a la izquierda y video 9:16 a la derecha */}
      <div className="mx-auto w-full max-w-[1360px] px-6 md:px-12 pt-8 lg:pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={currentCase.logo}
                width={40}
                height={40}
                loading="lazy"
                decoding="async"
                alt={currentCase.logoAlt}
                className={`w-10 h-10 object-cover shrink-0 ${
                  currentCase.slug === 'kfc'
                    ? 'bg-white p-1 rounded-md object-contain'
                    : 'rounded-full'
                }`}
              />
              <span className="text-sm sm:text-base font-normal text-[#F6F2EA]">
                {currentCase.client}
              </span>
            </div>

            {isCaseRoute ? (
              <h1 className="text-[clamp(1.6rem,2.6vw,2.25rem)] font-normal tracking-[-0.025em] leading-[1.12] text-[#F6F2EA]">
                {activeTitle}
              </h1>
            ) : (
              <h3 className="text-[clamp(1.6rem,2.6vw,2.25rem)] font-normal tracking-[-0.025em] leading-[1.12] text-[#F6F2EA]">
                {activeTitle}
              </h3>
            )}

            <p className="text-xs sm:text-sm font-normal text-[#A8A29E]">
              {activeCredit}
            </p>

            <p className="text-[0.9375rem] sm:text-base font-normal text-[#F6F2EA]/90 leading-[1.6] max-w-xl">
              {activeDescription}
            </p>

            {activeResultsTitle && activeResults && activeResults.length > 0 && (
              <div className="pt-4 border-t border-white/15 space-y-3">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-normal text-[#FF1A17]">
                  <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{activeResultsTitle}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeResults.map((resLine) => {
                    const [year, ...rest] = resLine.split('·');
                    const detail = rest.join('·').trim();
                    return (
                      <div
                        key={resLine}
                        className="border border-white/15 bg-white/[0.02] px-3.5 py-2.5 flex items-baseline gap-2.5"
                      >
                        <span className="text-sm font-normal tabular-nums text-[#FF1A17] shrink-0">
                          {year.trim()}
                        </span>
                        {detail && (
                          <span className="text-xs sm:text-sm font-normal text-[#F6F2EA]">
                            {detail}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {hasSiblingCards && (
            <div className="pt-4 border-t border-white/15 space-y-3">
              <p className="text-xs sm:text-sm font-normal text-[#A8A29E]">
                Piezas de {currentCase.client}
              </p>

              <div
                role="tablist"
                aria-label={`Campañas de ${currentCase.client}`}
                className="divide-y divide-white/10 border-t border-b border-white/10"
              >
                {currentCase.clips.map((clip) => {
                  const isSelected = clip.id === activeClip?.id;
                  const directHref = buildCasePath(currentCase.slug, clip.id);
                  return (
                    <div
                      key={clip.id}
                      className={`flex items-center justify-between gap-3 py-2 px-2 transition-colors ${
                        isSelected ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                      }`}
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => handlePickClip(clip.id)}
                        className="flex-1 text-left flex items-center gap-3 py-1.5 min-h-[44px]"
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
                          handlePickClip(clip.id);
                          void handleCopyLink(clip.id);
                        }}
                        aria-label={`Copiar enlace directo a ${clip.label}`}
                        className="shrink-0 text-xs text-[#A8A29E] hover:text-[#FF1A17] transition-colors py-2 px-2 min-h-[44px] inline-flex items-center"
                      >
                        Enlace ↗
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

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
              onClick={() => {
                trackEvent('tengo_un_proyecto_click', {
                  location: 'case_section',
                  cliente: currentCase.client,
                });
                onStartProjectFromCase(currentCase.client);
              }}
              className="inline-flex items-center gap-1.5 text-sm font-normal text-[#FF1A17] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px] whitespace-nowrap"
            >
              <span>Tengo un proyecto ↗</span>
            </button>
          </div>
        </div>

        {/* Columna derecha: reproductor 9:16 siempre silenciado por defecto */}
        <div className="lg:col-span-6 flex flex-col items-center lg:items-end">
          {activeVideoUrl ? (
            <div className="w-full max-w-[285px] sm:max-w-[300px] space-y-3">
              <div className="relative w-full aspect-[9/16] bg-black overflow-hidden border border-white/10">
                <video
                  ref={videoRef}
                  key={activeVideoUrl}
                  autoPlay={!prefersReduced}
                  loop
                  playsInline
                  preload="metadata"
                  muted={videoMuted}
                  poster={activePoster}
                  src={activeVideoUrl}
                  onClick={togglePlay}
                  onLoadedMetadata={(e) => {
                    setDuration(e.currentTarget.duration || 0);
                  }}
                  onPlay={() => {
                    setIsPlaying(true);
                    const key = `${currentCase.slug}:${activeClip?.id ?? 'main'}`;
                    if (trackedPlaybackKeyRef.current !== key) {
                      trackedPlaybackKeyRef.current = key;
                      trackEvent('caso_reproduccion', {
                        slug: currentCase.slug,
                        cliente: currentCase.client,
                        pieza: activeTitle,
                      });
                    }
                  }}
                  onPause={() => setIsPlaying(false)}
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
                    className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/15 transition-colors"
                  >
                    <span className="w-16 h-16 rounded-full border border-[#F6F2EA]/85 bg-black/55 flex items-center justify-center text-[#F6F2EA]">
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
                  title={videoMuted ? 'Activar audio' : 'Silenciar'}
                  className="text-[#A8A29E] hover:text-[#F6F2EA] transition-colors p-1.5 min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0"
                >
                  {videoMuted ? (
                    <VolumeX className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-[#FF1A17]" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          ) : currentCase.youtubeId ? (
            <div className="w-full max-w-[285px] sm:max-w-[300px] space-y-3">
              <div className="relative w-full aspect-[9/16] bg-black overflow-hidden border border-white/10">
                <iframe
                  key={currentCase.youtubeId}
                  src={`https://www.youtube-nocookie.com/embed/${currentCase.youtubeId}?autoplay=1&mute=1&loop=1&playlist=${currentCase.youtubeId}&rel=0&modestbranding=1&playsinline=1&controls=1`}
                  title={`${currentCase.client} — ${currentCase.credit}`}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
};
