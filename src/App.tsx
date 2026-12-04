import { useEffect, useState } from 'react';
import { CASES_LIST, CaseSlug } from './data/content';
import { NormalizedStroke } from './components/BrandMarks';
import { NavBar } from './components/NavBar';
import { HeroSection } from './components/HeroSection';
import { CampaignInsideSection } from './components/CampaignInsideSection';
import { CasesSection } from './components/CasesSection';
import { FooterContact } from './components/FooterContact';
import { TachonCharacter } from './components/TachonCharacter';

function parseDeepLinkedState(): {
  caso: CaseSlug;
  corte: string;
  openPlayerDirectly: boolean;
  hasParam: boolean;
  isUnknownRoute: boolean;
} {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const isUnknownRoute = pathname !== '/';

  const params = new URLSearchParams(window.location.search);
  const rawSlug = params.get('proyecto') ?? params.get('caso');
  const rawClip = params.get('corte') ?? params.get('escena') ?? '';

  const matchCase = CASES_LIST.find((c) => c.slug === rawSlug);
  if (matchCase) {
    const validClip =
      matchCase.clips.find((cl) => cl.id === rawClip)?.id ??
      matchCase.clips[0]?.id ??
      '';
    return {
      caso: matchCase.slug,
      corte: validClip,
      openPlayerDirectly: true,
      hasParam: true,
      isUnknownRoute,
    };
  }

  return {
    caso: 'pepe-y-roni',
    corte: 'fila',
    openPlayerDirectly: false,
    hasParam: false,
    isUnknownRoute,
  };
}

export default function App() {
  const initial = parseDeepLinkedState();

  const [enteredHero, setEnteredHero] = useState(initial.hasParam);
  const [enteredViaDraw, setEnteredViaDraw] = useState(false);
  const [visitorStrokes, setVisitorStrokes] = useState<NormalizedStroke[]>([]);

  // Sonido silenciado por defecto («Sonido solo si se activa»)
  const [soundMuted, setSoundMuted] = useState(true);

  const [activeCase, setActiveCase] = useState<CaseSlug>(initial.caso);
  const [activeClipId, setActiveClipId] = useState<string>(initial.corte);
  const [playerOpen, setPlayerOpen] = useState<boolean>(initial.openPlayerDirectly);
  const [sourceProject, setSourceProject] = useState<string | null>(null);
  const [contactFocusTick, setContactFocusTick] = useState(0);

  useEffect(() => {
    if (!initial.hasParam) return;
    const t = window.setTimeout(() => {
      document.getElementById('proyectos')?.scrollIntoView({ behavior: 'smooth' });
    }, 150);
    return () => window.clearTimeout(t);
  }, [initial.hasParam]);

  const scrollToElement = (id: string) => {
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleRevealStudio = (viaDraw: boolean, strokes?: NormalizedStroke[]) => {
    setEnteredViaDraw(viaDraw);
    setVisitorStrokes(viaDraw && strokes ? strokes : []);
    setEnteredHero(true);
    window.scrollTo({ top: 0 });
  };

  const handleJumpFromNav = (sectionId: 'campana-por-dentro' | 'contacto') => {
    if (!enteredHero) {
      setEnteredViaDraw(false);
      setVisitorStrokes([]);
      setEnteredHero(true);
    }
    scrollToElement(sectionId);
  };

  const handleOpenPepeProject = () => {
    setActiveCase('pepe-y-roni');
    setActiveClipId('fila');
    setPlayerOpen(false);
    scrollToElement('proyectos');
  };

  const handleStartProjectContact = (projectName?: string) => {
    if (projectName) {
      setSourceProject(projectName);
    }
    setContactFocusTick((n) => n + 1);
    scrollToElement('contacto');
  };

  if (initial.isUnknownRoute) {
    return (
      <div className="min-h-[100dvh] bg-[#0B0B0B] text-[#F6F2EA] flex flex-col justify-between px-6 py-10">
        <NavBar
          entered={true}
          soundMuted={soundMuted}
          onToggleMute={() => setSoundMuted((prev) => !prev)}
          onLogoClick={() => {
            window.location.href = '/';
          }}
          onJumpToSection={(sectionId) => {
            window.location.href = `/#${sectionId}`;
          }}
        />
        <main className="mx-auto max-w-[780px] text-center pt-20 space-y-6">
          <div className="flex items-center justify-center">
            <TachonCharacter pose="offering" className="w-40 sm:w-48 h-auto" />
          </div>
          <p className="text-xs tracking-[0.2em] text-[#FF1A17]">404</p>
          <h1 className="text-3xl sm:text-5xl font-normal tracking-[-0.03em]">
            Alguien ya tachó esta página.
          </h1>
          <a
            href="/"
            className="inline-flex items-center gap-2 bg-[#FF1A17] text-[#F6F2EA] text-sm font-normal px-6 py-3.5 hover:bg-[#df1613] transition-colors min-h-[44px]"
          >
            Volver al inicio →
          </a>
        </main>
        <div />
      </div>
    );
  }

  return (
    <div className="relative bg-[#0B0B0B] text-[#F6F2EA] min-h-screen">
      <NavBar
        entered={enteredHero}
        soundMuted={soundMuted}
        onToggleMute={() => setSoundMuted((prev) => !prev)}
        onLogoClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onJumpToSection={handleJumpFromNav}
      />

      <main>
        <HeroSection
          entered={enteredHero}
          enteredViaDraw={enteredViaDraw}
          visitorStrokes={visitorStrokes}
          onRevealStudio={handleRevealStudio}
          onScrollToProjects={() => scrollToElement('proyectos')}
          onStartProjectContact={() => handleStartProjectContact()}
          soundMuted={soundMuted}
        />

        {enteredHero && (
          <>
            <CampaignInsideSection
              soundMuted={soundMuted}
              onOpenPepeProject={handleOpenPepeProject}
            />

            <CasesSection
              soundMuted={soundMuted}
              activeCase={activeCase}
              onSelectCase={setActiveCase}
              activeClipId={activeClipId}
              onSelectClip={setActiveClipId}
              playerOpen={playerOpen}
              onTogglePlayer={setPlayerOpen}
              onStartProjectFromCase={(clientName) =>
                handleStartProjectContact(clientName)
              }
            />

            <FooterContact
              soundMuted={soundMuted}
              sourceProject={sourceProject}
              onClearSourceProject={() => setSourceProject(null)}
              focusTrigger={contactFocusTick}
            />
          </>
        )}
      </main>
    </div>
  );
}
