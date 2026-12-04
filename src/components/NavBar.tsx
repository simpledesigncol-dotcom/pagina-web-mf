import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { MalaFamaLogo } from './BrandMarks';

interface NavBarProps {
  entered: boolean;
  soundMuted: boolean;
  onToggleMute: () => void;
  onLogoClick?: () => void;
  onAttemptLockedNav?: () => void;
}

/**
 * <NavBar />
 * - En la fachada inicial (!entered): barra web corporativa limpia ("Servicios   Contacto").
 *   Si el visitante intenta avanzar por el menú antes de rayar, activa el aviso del marcador.
 * - Al entrar a MALA FAMA (entered): logo MALA FAMA a la izquierda y "Contacto ↗" a la derecha.
 */
export const NavBar: React.FC<NavBarProps> = ({
  entered,
  soundMuted,
  onToggleMute,
  onLogoClick,
  onAttemptLockedNav,
}) => {
  const scrollToContact = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!entered) {
    return (
      <header className="fixed top-0 left-0 right-0 z-30 pointer-events-none">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-6 py-7 md:px-12">
          <nav
            aria-label="Navegación corporativa inicial"
            className="flex items-center gap-8 text-sm text-[#A3A3A3] pointer-events-auto"
          >
            <button
              type="button"
              onClick={onAttemptLockedNav}
              className="hover:text-[#F5F5F5] transition-colors py-1"
            >
              Servicios
            </button>
            <button
              type="button"
              onClick={onAttemptLockedNav}
              className="hover:text-[#F5F5F5] transition-colors py-1"
            >
              Contacto
            </button>
          </nav>
        </div>
      </header>
    );
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#0A0A0A]/85 backdrop-blur-md border-b border-white/10">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 py-3.5 md:px-10">
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            if (onLogoClick) {
              onLogoClick();
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          aria-label="Inicio MALA FAMA"
          className="shrink-0 whitespace-nowrap"
        >
          <MalaFamaLogo className="w-16 sm:w-20 h-auto block" />
        </a>

        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={soundMuted ? 'Activar audio' : 'Silenciar audio'}
            title={soundMuted ? 'Activar audio' : 'Silenciar audio'}
            className="inline-flex items-center justify-center w-9 h-9 text-[#A3A3A3] hover:text-[#F5F5F5] transition-colors shrink-0"
          >
            {soundMuted ? (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <a
            href="#contacto"
            onClick={scrollToContact}
            className="whitespace-nowrap shrink-0 text-sm sm:text-base font-medium text-[#F5F5F5] hover:text-[#E11B1B] transition-colors py-2 min-h-[44px] inline-flex items-center"
          >
            Contacto ↗
          </a>
        </div>
      </div>
    </header>
  );
};
