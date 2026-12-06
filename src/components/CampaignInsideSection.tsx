import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Play } from 'lucide-react';
import { CAMPAIGN_INSIDE } from '../data/content';

interface CampaignInsideSectionProps {
  onOpenCampaign: (clipId?: string) => void;
  onScrollToCampaigns: () => void;
}

/**
 * <CampaignInsideSection />
 * Explica por dentro el caso real de Pepe y Roni:
 * - El reto inicial («Vamos a lanzar una pizza» / «¿Qué hacemos con la fila?»).
 * - «01 · La idea» y «02 · Cómo la ejecutamos» visibles y legibles sin rodeos.
 * - Portada renovada con dos escenas reales en formato vertical 9:16 (la fiesta en
 *   la fila + el horno sobre el camión) sin estirar fotos ni dejar huecos negros.
 */
export const CampaignInsideSection: React.FC<CampaignInsideSectionProps> = ({
  onOpenCampaign,
  onScrollToCampaigns,
}) => {
  const prefersReduced = useReducedMotion();
  const [focusedSceneIndex, setFocusedSceneIndex] = useState<number>(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    if (prefersReduced) return;
    CAMPAIGN_INSIDE.scenes.forEach((scene, idx) => {
      const vid = videoRefs.current[idx];
      if (!vid) return;
      if (scene.startSec > 0 && vid.currentTime < scene.startSec) {
        vid.currentTime = scene.startSec;
      }
    });
  }, [prefersReduced]);

  return (
    <section
      id="campana-por-dentro"
      aria-labelledby="heading-campana"
      className="relative w-full bg-[#0B0B0B] text-[#F6F2EA] border-t border-white/10 py-14 md:py-20 scroll-mt-14"
    >
      <div className="mx-auto max-w-[1360px] px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Columna izquierda: reto, la idea y cómo la ejecutamos */}
        <div className="lg:col-span-6 flex flex-col items-start gap-5">
          <div className="space-y-3">
            <p className="text-xs sm:text-sm font-normal text-[#A8A29E]">
              {CAMPAIGN_INSIDE.eyebrow}
            </p>

            <h2
              id="heading-campana"
              className="text-[clamp(2.25rem,4.4vw,3.75rem)] font-normal tracking-[-0.035em] leading-[1.04] text-[#F6F2EA]"
            >
              {CAMPAIGN_INSIDE.brief}
            </h2>

            <div className="pt-0.5 flex items-center gap-3">
              <span className="text-lg sm:text-xl italic font-normal text-[#FF1A17] -rotate-2 inline-block tracking-[-0.02em]">
                {CAMPAIGN_INSIDE.marginQuestion}
              </span>
              <svg
                viewBox="0 0 58 26"
                fill="none"
                aria-hidden="true"
                className="w-11 h-5 text-[#FF1A17] shrink-0"
              >
                <path
                  d="M2 20C19 19 36 14 52 5M42 4L53 4L50 15"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Desglose directo: La idea + Cómo la ejecutamos */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
            <button
              type="button"
              onMouseEnter={() => setFocusedSceneIndex(0)}
              onFocus={() => setFocusedSceneIndex(0)}
              onClick={() => setFocusedSceneIndex(0)}
              className={`text-left p-4 border transition-colors ${
                focusedSceneIndex === 0
                  ? 'border-[#FF1A17]/70 bg-white/[0.03]'
                  : 'border-white/10 hover:border-white/25'
              }`}
            >
              <p className="text-xs font-normal text-[#FF1A17] mb-1.5">
                {CAMPAIGN_INSIDE.ideaLabel}
              </p>
              <p className="text-[0.9375rem] sm:text-base font-normal text-[#F6F2EA]/90 leading-[1.6]">
                {CAMPAIGN_INSIDE.ideaText}
              </p>
            </button>

            <button
              type="button"
              onMouseEnter={() => setFocusedSceneIndex(1)}
              onFocus={() => setFocusedSceneIndex(1)}
              onClick={() => setFocusedSceneIndex(1)}
              className={`text-left p-4 border transition-colors ${
                focusedSceneIndex === 1
                  ? 'border-[#FF1A17]/70 bg-white/[0.03]'
                  : 'border-white/10 hover:border-white/25'
              }`}
            >
              <p className="text-xs font-normal text-[#FF1A17] mb-1.5">
                {CAMPAIGN_INSIDE.executionLabel}
              </p>
              <p className="text-[0.9375rem] sm:text-base font-normal text-[#F6F2EA]/90 leading-[1.6]">
                {CAMPAIGN_INSIDE.executionText}
              </p>
            </button>
          </div>

          {/* Acciones: abrir la campaña en el reproductor o bajar a Nuestras campañas */}
          <div className="pt-1 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => onOpenCampaign('fila')}
              className="inline-flex items-center gap-2 text-base sm:text-lg font-normal text-[#FF1A17] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px] whitespace-nowrap"
            >
              <span>{CAMPAIGN_INSIDE.ctaLabel} →</span>
            </button>

            <button
              type="button"
              onClick={onScrollToCampaigns}
              className="inline-flex items-center gap-1.5 text-sm font-normal text-[#A8A29E] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px] whitespace-nowrap"
            >
              <span>{CAMPAIGN_INSIDE.nextLabel} ↓</span>
            </button>
          </div>
        </div>

        {/* Columna derecha: díptico 9:16 real de la idea (en la fila) y la ejecución (horno en la calle) */}
        <div className="lg:col-span-6 grid grid-cols-2 gap-4 sm:gap-5 items-start">
          {CAMPAIGN_INSIDE.scenes.map((scene, idx) => {
            const isFocused = focusedSceneIndex === idx;
            return (
              <button
                key={scene.clipId}
                type="button"
                onClick={() => onOpenCampaign(scene.clipId)}
                onMouseEnter={() => setFocusedSceneIndex(idx)}
                aria-label={`${scene.step}: ${scene.caption}. Abrir video`}
                className={`group text-left focus-visible:outline-none transition-transform duration-300 ${
                  idx === 1 ? 'sm:mt-7' : ''
                }`}
              >
                <div
                  className={`relative w-full aspect-[9/16] overflow-hidden bg-[#141414] border transition-colors ${
                    isFocused
                      ? 'border-[#FF1A17]/80'
                      : 'border-white/10 group-hover:border-white/30'
                  }`}
                >
                  {prefersReduced ? (
                    <img
                      src={scene.poster}
                      alt={scene.caption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <video
                      ref={(el) => {
                        videoRefs.current[idx] = el;
                      }}
                      src={
                        scene.startSec > 0
                          ? `${scene.videoUrl}#t=${scene.startSec}`
                          : scene.videoUrl
                      }
                      poster={scene.poster}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      onLoadedMetadata={(e) => {
                        if (scene.startSec > 0) {
                          e.currentTarget.currentTime = scene.startSec;
                        }
                      }}
                      onTimeUpdate={(e) => {
                        if (scene.startSec > 0) {
                          const v = e.currentTarget;
                          if (v.currentTime < scene.startSec - 0.5 || v.currentTime >= scene.endSec) {
                            v.currentTime = scene.startSec;
                          }
                        }
                      }}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/70 via-transparent to-transparent"
                  />

                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 right-3 w-9 h-9 rounded-full border border-[#F6F2EA]/75 bg-black/55 flex items-center justify-center text-[#F6F2EA] group-hover:border-[#FF1A17] group-hover:bg-[#FF1A17] group-hover:text-[#0B0B0B] transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  </span>
                </div>

                <div className="pt-3 space-y-0.5">
                  <p className="text-xs font-normal text-[#FF1A17]">{scene.step}</p>
                  <p className="text-xs sm:text-sm font-normal text-[#F6F2EA]/90 leading-snug">
                    {scene.caption}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
