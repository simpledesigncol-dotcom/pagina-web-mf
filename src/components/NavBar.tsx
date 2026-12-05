import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { MalaFamaLogo } from './BrandMarks';

export type NavSectionId = 'que-hacemos' | 'campana-por-dentro' | 'proyectos' | 'contacto';

interface NavBarProps {
  entered: boolean;
  soundMuted: boolean;
  onToggleMute: () => void;
  onLogoClick: () => void;
  onJumpToSection: (sectionId: NavSectionId) => void;
}

/**
 * <NavBar /> — Cabecera única en toda la web.
 * - En fachada corporativa (!entered): "Servicios" (abre Qué hacemos) y "Contacto".
 * - Sobre portada roja (#FF1A17): tinta negra (#0B0B0B) con tachón crema (#FFF0D4).
 * - Al bajar hacia el resto de la web (#0B0B0B): fondo negro con blanco cálido (#F6F2EA).
 */
export const NavBar: React.FC<NavBarProps> = ({
  entered,
  soundMuted,
  onToggleMute,
  onLogoClick,
  onJumpToSection,
}) => {
  const [overRedCover, setOverRedCover] = useState(true);

  useEffect(() => {
    if (!entered) {
      setOverRedCover(true);
      return;
    }

    const updateBarTheme = () => {
      const heroEl = document.getElementById('inicio');
      if (!heroEl) {
        setOverRedCover(false);
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      setOverRedCover(rect.bottom > 88);
    };

    updateBarTheme();
    window.addEventListener('scroll', updateBarTheme, { passive: true });
    window.addEventListener('resize', updateBarTheme);
    return () => {
      window.removeEventListener('scroll', updateBarTheme);
      window.removeEventListener('resize', updateBarTheme);
    };
  }, [entered]);

  if (!entered) {
    return (
      <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-6 py-6 md:px-12">
          <nav
            aria-label="Navegación inicial"
            className="flex items-center gap-7 text-sm text-[#F6F2EA]/90 pointer-events-auto"
          >
            <button
              type="button"
              onClick={() => onJumpToSection('que-hacemos')}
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
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        overRedCover
          ? 'bg-[#FF1A17]/92 border-b border-[#0B0B0B]/15 text-[#0B0B0B]'
          : 'bg-[#0B0B0B]/92 backdrop-blur-md border-b border-white/10 text-[#F6F2EA]'
      }`}
    >
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-6 px-6 py-3 md:px-12">
        <button
          type="button"
          onClick={onLogoClick}
          aria-label="MALA FAMA — Inicio"
          className="shrink-0 whitespace-nowrap bg-transparent border-0 p-0 cursor-pointer"
        >
          <MalaFamaLogo
            className="w-16 sm:w-20 h-auto block"
            inkColor={overRedCover ? '#0B0B0B' : '#F6F2EA'}
            slashColor={overRedCover ? '#FFF0D4' : '#FF1A17'}
          />
        </button>

        <nav aria-label="Navegación principal" className="flex items-center gap-5 sm:gap-7 shrink-0">
          <button
            type="button"
            onClick={() => onJumpToSection('que-hacemos')}
            className={`hidden md:inline-flex items-center whitespace-nowrap shrink-0 text-sm font-normal transition-colors py-2 min-h-[44px] ${
              overRedCover
                ? 'text-[#0B0B0B]/85 hover:text-[#0B0B0B]'
                : 'text-[#A8A29E] hover:text-[#F6F2EA]'
            }`}
          >
            Qué hacemos
          </button>

          <button
            type="button"
            onClick={() => onJumpToSection('proyectos')}
            className={`hidden md:inline-flex items-center whitespace-nowrap shrink-0 text-sm font-normal transition-colors py-2 min-h-[44px] ${
              overRedCover
                ? 'text-[#0B0B0B]/85 hover:text-[#0B0B0B]'
                : 'text-[#A8A29E] hover:text-[#F6F2EA]'
            }`}
          >
            Nuestras campañas
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={soundMuted ? 'Activar sonido' : 'Silenciar sonido'}
            title={soundMuted ? 'Sonido desactivado (toca para activar)' : 'Silenciar sonido'}
            className={`inline-flex items-center gap-1.5 text-xs transition-colors py-2 px-1.5 min-h-[44px] whitespace-nowrap shrink-0 ${
              overRedCover
                ? 'text-[#0B0B0B]/80 hover:text-[#0B0B0B]'
                : 'text-[#A8A29E] hover:text-[#F6F2EA]'
            }`}
          >
            {soundMuted ? (
              <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2
                className={`w-4 h-4 shrink-0 ${overRedCover ? 'text-[#FFF0D4]' : 'text-[#FF1A17]'}`}
                aria-hidden="true"
              />
            )}
            <span className="hidden sm:inline">{soundMuted ? 'Sonido' : 'Sonido activo'}</span>
          </button>

          <button
            type="button"
            onClick={() => onJumpToSection('contacto')}
            className={`whitespace-nowrap shrink-0 text-sm sm:text-base font-normal transition-colors py-2 min-h-[44px] inline-flex items-center ${
              overRedCover
                ? 'text-[#0B0B0B] hover:opacity-70'
                : 'text-[#F6F2EA] hover:text-[#FF1A17]'
            }`}
          >
            Contacto ↗
          </button>
        </nav>
      </div>
    </header>
  );
};
