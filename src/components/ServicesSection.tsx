import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { SERVICES_LIST } from '../data/content';
import { playStampThunk } from '../utils/soundEngine';
import { CorbataCharacter } from './CorbataCharacter';

interface ServicesSectionProps {
  soundMuted: boolean;
}

/**
 * <ServicesSection /> — QUÉ HACEMOS
 * 4 servicios en filas minimalistas sobre #0A0A0A.
 * Al pasar el cursor o tocar en móvil, Don Corbata aprueba la fila con su sello.
 */
export const ServicesSection: React.FC<ServicesSectionProps> = ({ soundMuted }) => {
  const [approvedId, setApprovedId] = useState<string | null>(null);

  const handleHoverOrTap = (id: string, shouldPlaySound: boolean) => {
    if (shouldPlaySound && approvedId !== id) {
      playStampThunk(soundMuted);
    }
    setApprovedId(id);
  };

  return (
    <section
      id="servicios"
      aria-labelledby="heading-servicios"
      className="w-full bg-[#0A0A0A] text-[#F5F5F5] py-20 lg:py-28 border-t border-white/10"
    >
      <div className="mx-auto max-w-[1320px] px-5 md:px-10">
        <div className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h2
            id="heading-servicios"
            className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-[#F5F5F5]"
          >
            Qué hacemos
          </h2>
          <p className="text-sm text-[#A3A3A3]">
            Pasa el sello por encima para aprobar.
          </p>
        </div>

        <div className="divide-y divide-white/10 border-t border-b border-white/10">
          {SERVICES_LIST.map((service) => {
            const isApproved = approvedId === service.id;
            return (
              <div
                key={service.id}
                onMouseEnter={() => handleHoverOrTap(service.id, false)}
                onClick={() => handleHoverOrTap(service.id, true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleHoverOrTap(service.id, true);
                  }
                }}
                className="group relative py-7 sm:py-9 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer transition-colors hover:bg-white/[0.02]"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
                  <span className="text-xs font-medium text-[#A3A3A3] tabular-nums">
                    {service.number}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#F5F5F5] group-hover:text-[#E11B1B] transition-colors">
                    {service.title}
                  </h3>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 md:max-w-lg w-full">
                  <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
                    {service.description}
                  </p>

                  <div className="shrink-0 w-24 flex items-center justify-end min-h-[48px]">
                    {isApproved ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 1.15 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.25 }}
                        className="flex items-center gap-2"
                      >
                        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E11B1B]">
                          Aprobado
                        </span>
                        <CorbataCharacter pose="stamping" className="w-12 h-auto" />
                      </motion.div>
                    ) : (
                      <span className="text-xs text-[#A3A3A3]/60 group-hover:text-[#F5F5F5] transition-colors">
                        →
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
