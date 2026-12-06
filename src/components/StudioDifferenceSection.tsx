import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { CaseSlug, STUDIO_DIFFERENCE } from '../data/content';
import { playMarkerSlash, playStampThunk } from '../utils/soundEngine';

interface StudioDifferenceSectionProps {
  onOpenProjectFromDifference: (slug: CaseSlug) => void;
  onScrollToInside: () => void;
}

/**
 * <StudioDifferenceSection /> — «QUÉ HACEMOS»
 * - Mantiene las 4 filas de servicios y el panel «De lo típico a MALA FAMA».
 * - Al pasar el ratón sobre la frase típica o elegir un servicio (ratón, teclado o toque),
 *   la Nube entra y estampa su sello sobre «Lo de siempre» dejando leer la frase un instante;
 *   luego el Tachón cruza con su marcador, traza la línea roja, mueve ojos, mano y marcador,
 *   sonríe al terminar y revela la respuesta debajo.
 * - Al cambiar de fila se cancela de inmediato la animación y temporizadores anteriores.
 * - Con prefers-reduced-motion muestra enseguida ambos textos y el tachón final.
 */
export const StudioDifferenceSection: React.FC<StudioDifferenceSectionProps> = ({
  onOpenProjectFromDifference,
  onScrollToInside,
}) => {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [runSeq, setRunSeq] = useState(0);

  const stampTimerRef = useRef<number | null>(null);
  const slashTimerRef = useRef<number | null>(null);

  const fronts = STUDIO_DIFFERENCE.fronts;
  const activeFront = fronts[activeIndex] ?? fronts[0];

  const clearAudioTimers = useCallback(() => {
    if (stampTimerRef.current !== null) {
      window.clearTimeout(stampTimerRef.current);
      stampTimerRef.current = null;
    }
    if (slashTimerRef.current !== null) {
      window.clearTimeout(slashTimerRef.current);
      slashTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearAudioTimers, [clearAudioTimers]);

  const triggerRow = useCallback(
    (index: number, animate: boolean, force = false) => {
      if (!force && index === activeIndex && isRunning) return;

      clearAudioTimers();
      setActiveIndex(index);

      if (prefersReduced || !animate) {
        setIsRunning(false);
        return;
      }

      // Reinicia el ciclo cancelando el gesto previo en el acto
      setIsRunning(false);
      setRunSeq((s) => s + 1);
      window.requestAnimationFrame(() => {
        setIsRunning(true);
      });

      stampTimerRef.current = window.setTimeout(() => {
        playStampThunk();
      }, 240);

      slashTimerRef.current = window.setTimeout(() => {
        playMarkerSlash();
      }, 860);
    },
    [activeIndex, clearAudioTimers, isRunning, prefersReduced]
  );

  const panelStateClass = prefersReduced
    ? 'mf-svc-reduced'
    : isRunning
      ? 'mf-svc-run'
      : '';

  return (
    <section
      id="que-hacemos"
      aria-labelledby="heading-que-hacemos"
      className="relative w-full bg-[#0B0B0B] text-[#F6F2EA] border-t border-white/10 py-14 md:py-20 overflow-hidden scroll-mt-16"
    >
      <div className="mx-auto max-w-[1360px] px-6 md:px-12">
        <h2
          id="heading-que-hacemos"
          className="text-[clamp(2.25rem,4.4vw,3.75rem)] font-normal tracking-[-0.035em] leading-[1.04] text-[#F6F2EA] mb-6 md:mb-8"
        >
          {STUDIO_DIFFERENCE.headline}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-[minmax(250px,0.82fr)_minmax(320px,1.28fr)] gap-6 md:gap-12 items-start">
          {/* Izquierda: 4 servicios (2x2 en móvil, columna limpia en escritorio) */}
          <div>
            <nav
              aria-label="Servicios"
              className="grid grid-cols-2 md:grid-cols-1 gap-x-2.5 md:gap-x-0"
            >
              {fronts.map((front, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={front.id}
                    type="button"
                    aria-pressed={isSelected}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse') {
                        triggerRow(idx, true);
                      }
                    }}
                    onClick={() => triggerRow(idx, true)}
                    onFocus={() => triggerRow(idx, true)}
                    className={`text-left border-t border-white/20 md:last:border-b transition-colors py-3 md:py-4 px-2.5 min-h-[48px] text-[0.95rem] sm:text-lg md:text-[clamp(1.06rem,1.8vw,1.4rem)] font-normal tracking-[-0.02em] ${
                      isSelected
                        ? 'bg-[#181818] text-white shadow-[inset_3px_0_0_#FF1A17] pl-3.5'
                        : 'bg-transparent text-[#F6F2EA]/85 hover:bg-[#181818] hover:text-white'
                    }`}
                  >
                    {front.title}
                  </button>
                );
              })}
            </nav>

            <p className="mt-3 text-xs sm:text-sm text-[#A8A29E]">{STUDIO_DIFFERENCE.help}</p>
          </div>

          {/* Derecha: «Lo de siempre» -> gesto Nube + Tachón -> «MALA FAMA» + explicación */}
          <article
            key={prefersReduced ? `reduced-${activeFront.id}` : `${activeFront.id}-${runSeq}`}
            aria-label={STUDIO_DIFFERENCE.panelTitle}
            className={`border-t border-white/20 pt-4 ${panelStateClass}`}
          >
            <span className="block text-xs sm:text-sm font-normal text-[#A8A29E]">
              {STUDIO_DIFFERENCE.label}
            </span>

            <div className="relative pt-8 pb-6 sm:pt-9 sm:pb-8 pr-14 sm:pr-20 mt-1 isolate">
              {/* La Nube corporativa que entra y sella sobre «lo de siempre» */}
              <svg
                className="mf-svc-cloud pointer-events-none absolute right-[2%] -top-1 w-[60px] sm:w-[76px] h-auto"
                viewBox="0 0 115 82"
                aria-hidden="true"
              >
                <path
                  d="M66 34Q65 3 80 6Q95 9 85 16Q77 21 71 13"
                  fill="none"
                  stroke="#a4a4a4"
                  strokeWidth="3"
                />
                <path
                  fill="#999"
                  d="M10 55Q2 47 18 38Q29 29 42 30Q64 18 78 30Q99 27 101 42Q110 61 89 64L32 69Q8 68 10 55Z"
                />
                <path
                  fill="#fff0d4"
                  d="M39 43h17q-3 15-14 7zm21 0h16q-4 15-13 8z"
                />
                <path
                  fill="#131313"
                  d="M36 41h45v3H36zm10 3h5v5h-5zm19 0h5v5h-5zm-7 12 4-3 4 4-3 3 4 9-6 5-5-6 4-8z"
                />
                <g className="mf-svc-stamp">
                  <path
                    d="m82 58 14-6"
                    fill="none"
                    stroke="#151515"
                    strokeWidth="4"
                  />
                  <path
                    d="M98 49q-8-9-2-13 9-3 7 10l-1 4"
                    fill="#141414"
                    stroke="#a7a7a7"
                  />
                  <path d="m91 51 17-2 3 6-20 3z" fill="#FF1A17" />
                </g>
              </svg>

              {/* Frase típica interactiva (ratón, foco o toque) */}
              <span
                role="button"
                tabIndex={0}
                aria-label={`Ver la intervención sobre la frase: ${activeFront.agencyHabit}`}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') {
                    triggerRow(activeIndex, true, true);
                  }
                }}
                onFocus={() => triggerRow(activeIndex, true)}
                onClick={() => triggerRow(activeIndex, true, true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerRow(activeIndex, true, true);
                  }
                }}
                className="relative inline-block max-w-full cursor-pointer text-[clamp(1.2rem,2.3vw,1.9rem)] font-normal tracking-[-0.03em] leading-[1.15] text-[#F6F2EA] focus-visible:outline-2 focus-visible:outline-[#F6F2EA] focus-visible:outline-offset-[5px]"
              >
                <span className="relative">{activeFront.agencyHabit}</span>

                {/* Línea roja de brocha que sigue al marcador */}
                <svg
                  className="mf-svc-ink pointer-events-none absolute top-[47%] left-0 w-full h-[12px] overflow-visible"
                  viewBox="0 0 400 12"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    fill="#FF1A17"
                    d="M0 9 36 5 210 4 396 0 400 4 368 7 48 9 5 12 35 8Z"
                  />
                </svg>

                {/* El Tachón animando ojos, brazos/mano, marcador y sonrisa */}
                <svg
                  className="mf-svc-actor pointer-events-none absolute w-[54px] sm:w-[clamp(66px,7vw,92px)] h-auto z-[2]"
                  viewBox="0 0 116 86"
                  aria-hidden="true"
                >
                  <path
                    d="m62 52-7 18-13 3m38-23 7 18 11 2"
                    fill="none"
                    stroke="#aaa"
                    strokeWidth="4"
                  />
                  <path
                    d="M37 75q6-9 17-5l3 5zm48-2q9-9 16-3l6 4z"
                    fill="#efe5d2"
                  />
                  <path
                    d="M26 42 32 38 21 39 32 34 25 34 99 15Q108 15 102 39L98 48 24 60l10-7-15 2 13-7-12 1Z"
                    fill="#FF1A17"
                  />
                  <g className="mf-svc-eye">
                    <path
                      d="m67 32 29-6q-1 12-10 13l-4-6q-7 13-15 6z"
                      fill="#fff0d4"
                    />
                    <path
                      d="m65 32 32-7"
                      stroke="#131313"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M72 33q-2 7 3 6 3-1 2-7zm15-4q-2 7 3 6 3-1 2-7z"
                      fill="#202020"
                    />
                  </g>
                  <path
                    className="mf-svc-grin"
                    d="M74 45q7 5 14-4"
                    fill="none"
                    stroke="#161616"
                    strokeWidth="2"
                  />
                  {/* Mano + marcador negro con punta roja */}
                  <g className="mf-svc-hand">
                    <path
                      d="m72 45-20 10-19-9m46 1-19 13-24-12"
                      fill="none"
                      stroke="#aaa"
                      strokeWidth="3.3"
                      strokeLinecap="round"
                    />
                    <g transform="rotate(18 22 40)">
                      <path
                        d="M12 40q0-4 5-4h25q4 0 3 7H17l-5-1Z"
                        fill="#222"
                        stroke="#d6d1c9"
                        strokeWidth="1.3"
                      />
                      <path d="m6 41 6-3v6z" fill="#FF1A17" />
                    </g>
                  </g>
                </svg>
              </span>
            </div>

            {/* Bloque MALA FAMA + lo que hacemos */}
            <div className="mf-svc-response border-t border-white/15 pt-4 space-y-1.5">
              <span className="block text-xs sm:text-sm font-normal text-[#FF1A17]">
                {STUDIO_DIFFERENCE.ourWayLabel}
              </span>
              <p
                aria-live="polite"
                className="m-0 text-[clamp(1.06rem,1.7vw,1.38rem)] leading-[1.45] tracking-[-0.02em] text-[#F6F2EA] max-w-2xl"
              >
                {activeFront.malaFamaWay}
              </p>
            </div>

            <div className="mt-4 pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => triggerRow(activeIndex, true, true)}
                  className="text-xs sm:text-sm text-[#A8A29E] hover:text-[#F6F2EA] underline underline-offset-4 py-2 min-h-[44px]"
                >
                  {STUDIO_DIFFERENCE.repeatLabel}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenProjectFromDifference(activeFront.caseSlug)}
                  className="text-xs sm:text-sm text-[#FF1A17] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px]"
                >
                  Ver en campañas →
                </button>
              </div>

              <button
                type="button"
                onClick={onScrollToInside}
                className="text-xs sm:text-sm text-[#A8A29E] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px]"
              >
                {STUDIO_DIFFERENCE.nextLabel} ↓
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
