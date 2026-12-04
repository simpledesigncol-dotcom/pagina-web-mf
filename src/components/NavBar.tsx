import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { MalaFamaLogo } from './BrandMarks';

interface NavBarProps {
  entered: boolean;
  soundMuted: boolean;
  onToggleMute: () => void;
  onLogoClick: () => void;
  onJumpToSection: (sectionId: 'campana-por-dentro' | 'contacto') => void;
}

/**
 * <NavBar /> — Cabecera única en toda la web.
 * - En fachada corporativa (!entered): "Servicios" (abre escena editorial) y "Contacto" (abre contacto).
 * - Dentro de MALA FAMA (entered): Logo oficial a la izquierda, audio opcional (silenciado por defecto) y "Contacto ↗".
 */
export const NavBar: React.FC<NavBarProps> = ({
  entered,
  soundMuted,
  onToggleMute,
  onLogoClick,
  onJumpToSection,
}) => {
  if (!entered) {
    return (
      <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-6 py-6 md:px-12">
          <nav
            aria-label="Navegación inicial"
            className="flex items-center gap-7 text-sm text-[#F6F2EA]/85 pointer-events-auto"
          >
            <button
              type="button"
              onClick={() => onJumpToSection('campana-por-dentro')}
              className="whitespace-nowrap shrink-0 hover:text-[#FF1A17] transition-colors py-2 min-h-[44px]"
            >
              Servicios
            </button>
            <button
              type="button"
              onClick={() => onJumpToSection('contacto')}
              className="whitespace-nowrap shrink-0 hover:text-[#FF1A17] transition-colors py-2 min-h-[44px]"
            >
              Contacto
            </button>
          </nav>
        </div>
      </header>
    );
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#0B0B0B]/88 backdrop-blur-md border-b border-white/10">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-3 md:px-12">
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            onLogoClick();
          }}
          aria-label="MALA FAMA — Inicio"
          className="shrink-0 whitespace-nowrap"
        >
          <MalaFamaLogo className="w-16 sm:w-20 h-auto block" />
        </a>

        <div className="flex items-center gap-5 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={soundMuted ? 'Activar sonido' : 'Silenciar sonido'}
            title={soundMuted ? 'Sonido desactivado (toca para activar)' : 'Silenciar sonido'}
            className="inline-flex items-center gap-1.5 text-xs text-[#A8A29E] hover:text-[#F6F2EA] transition-colors py-2 px-1.5 min-h-[44px] whitespace-nowrap shrink-0"
          >
            {soundMuted ? (
              <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#FF1A17] shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{soundMuted ? 'Sonido' : 'Sonido activo'}</span>
          </button>

          <a
            href="#contacto"
            onClick={(e) => {
              e.preventDefault();
              onJumpToSection('contacto');
            }}
            className="whitespace-nowrap shrink-0 text-sm sm:text-base font-normal text-[#F6F2EA] hover:text-[#FF1A17] transition-colors py-2 min-h-[44px] inline-flex items-center"
          >
            Contacto ↗
          </a>
        </div>
      </div>
    </header>
  );
};
