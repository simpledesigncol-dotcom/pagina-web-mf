import React from 'react';
import { CAMPAIGN_INSIDE } from '../data/content';

interface CampaignInsideSectionProps {
  onOpenCampaign: () => void;
}

/**
 * <CampaignInsideSection />
 * Bloque editorial compacto («Una campaña, por dentro»):
 * - Cero vacío negro: altura ajustada al contenido, sin separadores ni estiramientos.
 * - Desde 900px: ~42% texto agrupado a la izquierda + ~58% fotograma real reconocible a la derecha.
 * - En móvil (390px): fotograma inmediatamente debajo con respiro limpio de 20px.
 * - «Ver la campaña →» abre directamente Pepe y Roni -> La fila dentro del reproductor.
 */
export const CampaignInsideSection: React.FC<CampaignInsideSectionProps> = ({
  onOpenCampaign,
}) => {
  return (
    <section
      id="campana-por-dentro"
      aria-labelledby="heading-campana"
      className="relative w-full bg-[#0B0B0B] text-[#F6F2EA] border-t border-white/10 scroll-mt-14"
    >
      <div className="mx-auto max-w-[1360px] px-6 md:px-12 py-12 md:py-16 min-[900px]:grid min-[900px]:grid-cols-12 min-[900px]:items-center gap-5 min-[900px]:gap-10">
        {/* Columna izquierda (~42%): todos los textos y CTA agrupados sin huecos */}
        <div className="min-[900px]:col-span-5 flex flex-col items-start gap-4">
          <p className="text-xs sm:text-sm font-normal text-[#A8A29E]">
            {CAMPAIGN_INSIDE.eyebrow}
          </p>

          <h2
            id="heading-campana"
            className="text-[clamp(2.25rem,4.6vw,3.9rem)] font-normal tracking-[-0.035em] leading-[1.03] text-[#F6F2EA] max-w-md"
          >
            {CAMPAIGN_INSIDE.brief}
          </h2>

          <div className="pt-1 flex items-center gap-3">
            <span className="text-lg sm:text-xl italic font-normal text-[#FF1A17] -rotate-3 inline-block tracking-[-0.02em]">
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

          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenCampaign}
              className="inline-flex items-center gap-2 text-base sm:text-lg font-normal text-[#F6F2EA] hover:text-[#FF1A17] transition-colors py-2 min-h-[44px] whitespace-nowrap"
            >
              <span>{CAMPAIGN_INSIDE.ctaLabel} →</span>
            </button>
          </div>
        </div>

        {/* Columna derecha (~58%): fotograma real de Pepe y Roni sin bloques negros vacíos */}
        <div className="mt-5 min-[900px]:mt-0 min-[900px]:col-span-7">
          <button
            type="button"
            onClick={onOpenCampaign}
            aria-label="Abrir la campaña Pepe y Roni — La fila"
            className="group relative block w-full aspect-[4/3] overflow-hidden bg-[#141414] text-left focus-visible:outline-none"
          >
            <img
              src={CAMPAIGN_INSIDE.image}
              alt={CAMPAIGN_INSIDE.imageAlt}
              loading="eager"
              decoding="sync"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[50%_15%] transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/35 via-transparent to-transparent"
            />
          </button>
        </div>
      </div>
    </section>
  );
};
