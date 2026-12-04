import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CAMPAIGN_INSIDE } from '../data/content';
import { playStampThunk } from '../utils/soundEngine';

interface CampaignInsideSectionProps {
  soundMuted: boolean;
  onOpenPepeProject: () => void;
}

/**
 * <CampaignInsideSection />
 * Sustituye a "Qué hacemos" y "Menos trámite, más verdad".
 * Escena editorial única: "Una campaña, por dentro" (inspirada en 03-marca-y-campana.png).
 * Una sola decisión visible por vez, respaldada con fotogramas reales de Pepe y Roni.
 */
export const CampaignInsideSection: React.FC<CampaignInsideSectionProps> = ({
  soundMuted,
  onOpenPepeProject,
}) => {
  const prefersReduced = useReducedMotion();
  const [decisionOpen, setDecisionOpen] = useState(false);

  const handleToggleDecision = () => {
    if (!decisionOpen) {
      playStampThunk(soundMuted);
    }
    setDecisionOpen((prev) => !prev);
  };

  return (
    <section
      id="campana-por-dentro"
      aria-labelledby="heading-campana"
      className="relative w-full bg-[#0B0B0B] text-[#F6F2EA] border-t border-white/10 overflow-hidden scroll-mt-14"
    >
      <div className="mx-auto max-w-[1360px] grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[78dvh]">
        {/* Columna izquierda: texto editorial + una sola decisión visible por vez */}
        <div className="lg:col-span-6 relative z-10 px-6 md:px-12 py-16 lg:py-24 flex flex-col justify-between">
          <div className="space-y-6">
            <p className="text-xs sm:text-sm font-normal text-[#A8A29E]">
              {CAMPAIGN_INSIDE.eyebrow}
            </p>

            <h2
              id="heading-campana"
              className="text-[clamp(2.5rem,5.4vw,4.3rem)] font-normal tracking-[-0.035em] leading-[1.03] text-[#F6F2EA] max-w-lg"
            >
              {CAMPAIGN_INSIDE.brief}
            </h2>

            {/* Nota al margen en rojo mirando hacia el fotograma */}
            <div className="pt-2 pl-6 sm:pl-16 flex items-center gap-3">
              <span className="text-lg sm:text-2xl italic font-normal text-[#FF1A17] -rotate-6 inline-block tracking-[-0.02em]">
                {CAMPAIGN_INSIDE.marginQuestion}
              </span>
              <svg
                viewBox="0 0 58 26"
                fill="none"
                aria-hidden="true"
                className="w-12 h-6 text-[#FF1A17] shrink-0"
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

          {/* Una sola decisión visible por vez */}
          <div className="pt-12">
            <AnimatePresence mode="wait">
              {!decisionOpen ? (
                <motion.div
                  key="decision-collapsed"
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: prefersReduced ? 0.05 : 0.24 }}
                >
                  <button
                    type="button"
                    onClick={handleToggleDecision}
                    className="inline-flex items-center gap-2 text-base sm:text-lg font-normal text-[#F6F2EA] hover:text-[#FF1A17] transition-colors py-2 min-h-[44px]"
                  >
                    <span>{CAMPAIGN_INSIDE.actionBefore} →</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="decision-revealed"
                  initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: prefersReduced ? 0.05 : 0.28 }}
                  className="space-y-5 max-w-md border-t border-white/15 pt-6"
                >
                  <p className="text-xl sm:text-2xl font-normal tracking-[-0.02em] leading-snug text-[#F6F2EA]">
                    {CAMPAIGN_INSIDE.decisionTitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-6">
                    <button
                      type="button"
                      onClick={onOpenPepeProject}
                      className="inline-flex items-center gap-2 text-sm sm:text-base font-normal text-[#FF1A17] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px]"
                    >
                      <span>{CAMPAIGN_INSIDE.decisionLink} →</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleDecision}
                      className="inline-flex items-center text-xs sm:text-sm font-normal text-[#A8A29E] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px]"
                    >
                      Volver
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Columna derecha: fotograma real de Pepe y Roni */}
        <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-full overflow-hidden">
          <img
            src={decisionOpen ? CAMPAIGN_INSIDE.afterImage : CAMPAIGN_INSIDE.beforeImage}
            alt={decisionOpen ? CAMPAIGN_INSIDE.afterAlt : CAMPAIGN_INSIDE.beforeAlt}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover object-center transition-all duration-500 ${
              decisionOpen ? 'grayscale-0 opacity-90' : 'grayscale contrast-125 opacity-65'
            }`}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#0B0B0B]/35 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/80 via-transparent to-[#0B0B0B]/40"
          />
        </div>
      </div>
    </section>
  );
};
