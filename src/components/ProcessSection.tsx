import React from 'react';
import { motion } from 'framer-motion';
import { PROCESS_STEPS } from '../data/content';
import { TachonCharacter } from './TachonCharacter';

/**
 * <ProcessSection /> — CÓMO TRABAJAMOS
 * 3 pasos grandes:
 * 01 Cuéntanos -> 02 Lo rayamos (quitamos lo aburrido) -> 03 Que hablen.
 * El marcador tacha la versión "aburrida" de cada paso y destaca la real.
 */
export const ProcessSection: React.FC = () => {
  return (
    <section
      id="proceso"
      aria-labelledby="heading-proceso"
      className="w-full bg-[#0A0A0A] text-[#F5F5F5] py-20 lg:py-28 border-t border-white/10"
    >
      <div className="mx-auto max-w-[1320px] px-5 md:px-10">
        <div className="mb-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3]">
              Cómo trabajamos
            </p>
            <h2
              id="heading-proceso"
              className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-[#F5F5F5]"
            >
              Menos trámite, más verdad.
            </h2>
          </div>

          <TachonCharacter pose="slashing" className="w-28 sm:w-32 h-auto shrink-0" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-12">
          {PROCESS_STEPS.map((step, idx) => (
            <article key={step.number} className="space-y-5 border-t border-white/15 pt-7">
              <span className="block text-xs font-medium text-[#E11B1B] tabular-nums">
                {step.number}
              </span>

              {/* Versión aburrida tachada por el marcador rojo */}
              <div className="relative inline-block">
                <span className="text-sm sm:text-base text-[#A3A3A3]">
                  {step.boring}
                </span>
                <svg
                  viewBox="0 0 220 20"
                  fill="none"
                  aria-hidden="true"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  <motion.path
                    d="M2 13C68 8 148 7 218 11"
                    stroke="#E11B1B"
                    strokeWidth="4"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 0.38, delay: idx * 0.1 }}
                  />
                </svg>
              </div>

              {/* Paso real */}
              <h3 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] leading-[1.1] text-[#F5F5F5]">
                {step.real}
              </h3>

              <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
                {step.detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
