import { useEffect, useState } from 'react';
import { CaseSlug } from './data/content';
import { NavBar } from './components/NavBar';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { CasesSection } from './components/CasesSection';
import { ProcessSection } from './components/ProcessSection';
import { FooterContact } from './components/FooterContact';
import { CorbataCharacter } from './components/CorbataCharacter';
import { TachonCharacter } from './components/TachonCharacter';

function parseDeepLinkedCase(): {
  caso: CaseSlug;
  escena: string;
  hasParam: boolean;
  isUnknownRoute: boolean;
} {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const isUnknownRoute = pathname !== '/';

  const params = new URLSearchParams(window.location.search);
  const rawCaso = params.get('caso');
  const rawEscena = params.get('escena') || '';

  if (rawCaso === 'kfc' || rawCaso === 'pinilla' || rawCaso === 'pepe-y-roni') {
    return { caso: rawCaso, escena: rawEscena, hasParam: true, isUnknownRoute };
  }
  return { caso: 'pepe-y-roni', escena: 'fila', hasParam: false, isUnknownRoute };
}

/**
 * MALA FAMA — Bloqueo de flujo real en Intro:
 * Mientras el usuario está en "Soluciones creativas 360°" (!enteredHero),
 * la web bloquea el avance hacia abajo hasta que raye la fachada o pulse "Saltar →".
 * Al desbloquear, aparece el hero MALA FAMA y se habilita todo el recorrido completo.
 */
export default function App() {
  const initial = parseDeepLinkedCase();
  const [enteredHero, setEnteredHero] = useState(initial.hasParam);
  const [lockedNudge, setLockedNudge] = useState(0);
  const [soundMuted, setSoundMuted] = useState(false);
  const [activeCase, setActiveCase] = useState<CaseSlug>(initial.caso);
  const [activeScene, setActiveScene] = useState<string>(initial.escena);

  useEffect(() => {
    if (!initial.hasParam) return;
    const t = window.setTimeout(() => {
      document.getElementById('jugadas')?.scrollIntoView({ behavior: 'smooth' });
    }, 150);
    return () => window.clearTimeout(t);
  }, [initial.hasParam]);

  if (initial.isUnknownRoute) {
    return (
      <div className="min-h-[100dvh] bg-[#0A0A0A] text-[#F5F5F5] flex flex-col justify-between px-6 py-10">
        <NavBar
          entered={true}
          soundMuted={soundMuted}
          onToggleMute={() => setSoundMuted((prev) => !prev)}
          onLogoClick={() => {
            window.location.href = '/';
          }}
        />
        <main className="mx-auto max-w-[780px] text-center pt-20 space-y-6">
          <div className="flex items-center justify-center gap-4">
            <TachonCharacter pose="slashing" className="w-36 sm:w-44 h-auto" />
            <CorbataCharacter pose="floating" className="w-32 sm:w-36 h-auto" />
          </div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#E11B1B]">404</p>
          <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em]">
            Alguien ya tachó esta página.
          </h1>
          <a
            href="/"
            className="inline-flex items-center gap-2 bg-[#E11B1B] text-[#F5F5F5] text-sm font-medium px-6 py-3.5 hover:bg-[#c81515] transition-colors"
          >
            Volver al inicio →
          </a>
        </main>
        <div />
      </div>
    );
  }

  return (
    <div
      className={`relative bg-[#0A0A0A] text-[#F5F5F5] ${
        enteredHero ? 'min-h-screen' : 'h-[100dvh] overflow-hidden'
      }`}
    >
      <NavBar
        entered={enteredHero}
        soundMuted={soundMuted}
        onToggleMute={() => setSoundMuted((prev) => !prev)}
        onLogoClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onAttemptLockedNav={() => setLockedNudge((n) => n + 1)}
      />

      <main>
        <HeroSection
          entered={enteredHero}
          onEnterHero={() => {
            setEnteredHero(true);
            window.scrollTo({ top: 0 });
          }}
          soundMuted={soundMuted}
          lockedNudge={lockedNudge}
        />

        {enteredHero && (
          <>
            <ServicesSection soundMuted={soundMuted} />

            <CasesSection
              soundMuted={soundMuted}
              activeCase={activeCase}
              onSelectCase={setActiveCase}
              activeScene={activeScene}
              onSelectScene={setActiveScene}
            />

            <ProcessSection />

            <FooterContact soundMuted={soundMuted} />
          </>
        )}
      </main>
    </div>
  );
}
