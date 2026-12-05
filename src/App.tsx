import { useCallback, useEffect, useState } from 'react';
import { CASES_LIST, CaseSlug, resolveCaseClipId } from './data/content';
import { NormalizedStroke } from './components/BrandMarks';
import { NavBar, NavSectionId } from './components/NavBar';
import { HeroSection } from './components/HeroSection';
import { StudioDifferenceSection } from './components/StudioDifferenceSection';
import { CampaignInsideSection } from './components/CampaignInsideSection';
import { CasesSection } from './components/CasesSection';
import { FooterContact } from './components/FooterContact';
import { TachonCharacter } from './components/TachonCharacter';

interface DeepLinkState {
  caso: CaseSlug;
  corte: string;
  openPlayerDirectly: boolean;
  hasParam: boolean;
  hashTarget: NavSectionId | null;
  isUnknownRoute: boolean;
}

function isBrowserReload(): boolean {
  try {
    const entries = window.performance.getEntriesByType('navigation');
    const nav = entries[0] as PerformanceNavigationTiming | undefined;
    return nav?.type === 'reload';
  } catch {
    return false;
  }
}

function parseDeepLinkedState(options?: { ignoreReloadHash?: boolean }): DeepLinkState {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const isUnknownRoute = pathname !== '/';

  const params = new URLSearchParams(window.location.search);
  const rawSlug = params.get('proyecto') ?? params.get('caso');
  const rawClip = params.get('corte') ?? params.get('escena') ?? params.get('ficha') ?? '';
  const verParam = params.get('ver');

  const rawHash = window.location.hash.replace('#', '');
  const hashTarget: NavSectionId | null =
    rawHash === 'contacto' ||
    rawHash === 'proyectos' ||
    rawHash === 'campana-por-dentro' ||
    rawHash === 'que-hacemos'
      ? rawHash
      : null;

  const matchCase = CASES_LIST.find((c) => c.slug === rawSlug);
  if (matchCase) {
    const validClip = resolveCaseClipId(matchCase.slug, rawClip);
    const openPlayerDirectly = verParam !== '0';
    return {
      caso: matchCase.slug,
      corte: validClip,
      openPlayerDirectly,
      hasParam: true,
      hashTarget,
      isUnknownRoute,
    };
  }

  // Si se recarga la web sin ?proyecto=, no arrastrar hashes residuales
  const effectiveHash =
    options?.ignoreReloadHash && isBrowserReload() ? null : hashTarget;

  return {
    caso: 'pepe-y-roni',
    corte: 'fila',
    openPlayerDirectly: false,
    hasParam: Boolean(effectiveHash),
    hashTarget: effectiveHash,
    isUnknownRoute,
  };
}

function buildProjectsUrl(slug: CaseSlug, clipId: string, openPlayer: boolean): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('proyecto', slug);
  if (clipId) {
    url.searchParams.set('corte', clipId);
  }
  url.searchParams.set('ver', openPlayer ? '1' : '0');
  return `${url.pathname}?${url.searchParams.toString()}#proyectos`;
}

export default function App() {
  const [initial] = useState(() => parseDeepLinkedState({ ignoreReloadHash: true }));

  const [enteredHero, setEnteredHero] = useState(initial.hasParam);
  const [enteredViaDraw, setEnteredViaDraw] = useState(false);
  const [visitorStrokes, setVisitorStrokes] = useState<NormalizedStroke[]>([]);

  // Sonido silenciado por defecto
  const [soundMuted, setSoundMuted] = useState(true);

  const [activeCase, setActiveCase] = useState<CaseSlug>(initial.caso);
  const [activeClipId, setActiveClipId] = useState<string>(initial.corte);
  const [playerOpen, setPlayerOpen] = useState<boolean>(initial.openPlayerDirectly);
  const [sourceProject, setSourceProject] = useState<string | null>(null);
  const [contactOpenTrigger, setContactOpenTrigger] = useState(
    initial.hashTarget === 'contacto' ? 1 : 0
  );

  // Al iniciar sin enlace profundo, limpiar hash residual y fijar scroll en el inicio
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (!initial.hasParam) {
      if (window.location.hash) {
        window.history.replaceState(
          window.history.state,
          '',
          window.location.pathname + window.location.search
        );
      }
      window.scrollTo({ top: 0 });
      return;
    }
    const targetId = initial.hashTarget ?? 'proyectos';
    const t = window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
    }, 150);
    return () => window.clearTimeout(t);
  }, [initial.hasParam, initial.hashTarget]);

  // Sincronización con botón Atrás / Adelante del navegador sin repetir la intro
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const parsed = parseDeepLinkedState();
      const hadEntered = Boolean(event.state?.enteredHero) || parsed.hasParam;
      if (hadEntered) {
        setEnteredHero(true);
      }
      setActiveCase(parsed.caso);
      setActiveClipId(parsed.corte);
      setPlayerOpen(parsed.openPlayerDirectly);
      if (parsed.hashTarget === 'contacto') {
        setContactOpenTrigger((n) => n + 1);
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const scrollToElement = useCallback((id: string) => {
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  }, []);

  const pushProjectsHistory = useCallback(
    (slug: CaseSlug, clipId: string, openPlayer: boolean, mode: 'push' | 'replace' = 'push') => {
      const nextUrl = buildProjectsUrl(slug, clipId, openPlayer);
      const statePayload = {
        enteredHero: true,
        caso: slug,
        corte: clipId,
        playerOpen: openPlayer,
      };
      if (mode === 'replace') {
        window.history.replaceState(statePayload, '', nextUrl);
      } else {
        window.history.pushState(statePayload, '', nextUrl);
      }
    },
    []
  );

  const handleRevealStudio = useCallback(
    (viaDraw: boolean, strokes?: NormalizedStroke[]) => {
      setEnteredViaDraw(viaDraw);
      setVisitorStrokes(viaDraw && strokes ? strokes : []);
      setEnteredHero(true);
      window.history.replaceState(
        { enteredHero: true },
        '',
        window.location.pathname + window.location.search
      );
      window.scrollTo({ top: 0 });
    },
    []
  );

  const handleJumpFromNav = (sectionId: NavSectionId) => {
    if (!enteredHero) {
      setEnteredViaDraw(false);
      setVisitorStrokes([]);
      setEnteredHero(true);
    }
    if (sectionId === 'contacto') {
      setContactOpenTrigger((n) => n + 1);
    }
    scrollToElement(sectionId);
  };

  // Desde «Qué hacemos» o «Una campaña, por dentro» -> abre el caso elegido en el reproductor
  const handleOpenProjectInPlayer = (slug: CaseSlug, preferredClipId?: string) => {
    const match = CASES_LIST.find((c) => c.slug === slug) ?? CASES_LIST[0];
    const clipId = resolveCaseClipId(match.slug, preferredClipId ?? '');
    setActiveCase(match.slug);
    setActiveClipId(clipId);
    setPlayerOpen(true);
    pushProjectsHistory(match.slug, clipId, true, 'push');
    scrollToElement('proyectos');
  };

  const handleSwitchCase = (slug: CaseSlug, clipId: string, openPlayer: boolean) => {
    setActiveCase(slug);
    setActiveClipId(clipId);
    setPlayerOpen(openPlayer);
    pushProjectsHistory(slug, clipId, openPlayer, openPlayer ? 'push' : 'replace');
  };

  const handleSelectClip = (clipId: string) => {
    const resolved = resolveCaseClipId(activeCase, clipId);
    setActiveClipId(resolved);
    pushProjectsHistory(activeCase, resolved, playerOpen, 'push');
  };

  const handleOpenPlayer = () => {
    const resolvedClip =
      activeClipId || CASES_LIST.find((c) => c.slug === activeCase)?.clips[0]?.id || '';
    setActiveClipId(resolvedClip);
    setPlayerOpen(true);
    pushProjectsHistory(activeCase, resolvedClip, true, 'push');
  };

  const handleReturnToPoster = () => {
    setPlayerOpen(false);
    pushProjectsHistory(activeCase, activeClipId, false, 'push');
  };

  const handleStartProjectContact = (projectName?: string) => {
    if (projectName) {
      setSourceProject(projectName);
    }
    setContactOpenTrigger((n) => n + 1);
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
        onLogoClick={() => {
          window.history.replaceState({ enteredHero: true }, '', window.location.pathname);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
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
            <StudioDifferenceSection
              soundMuted={soundMuted}
              onOpenProjectFromDifference={(slug) => handleOpenProjectInPlayer(slug)}
              onScrollToWork={() => scrollToElement('proyectos')}
            />

            <CampaignInsideSection
              onOpenCampaign={(clipId) =>
                handleOpenProjectInPlayer('pepe-y-roni', clipId ?? 'fila')
              }
              onScrollToCampaigns={() => scrollToElement('proyectos')}
            />

            <CasesSection
              soundMuted={soundMuted}
              activeCase={activeCase}
              activeClipId={activeClipId}
              playerOpen={playerOpen}
              onSwitchCase={handleSwitchCase}
              onSelectClip={handleSelectClip}
              onOpenPlayer={handleOpenPlayer}
              onReturnToPoster={handleReturnToPoster}
              onStartProjectFromCase={(clientName) =>
                handleStartProjectContact(clientName)
              }
            />

            <FooterContact
              soundMuted={soundMuted}
              sourceProject={sourceProject}
              onClearSourceProject={() => setSourceProject(null)}
              openTrigger={contactOpenTrigger}
            />
          </>
        )}
      </main>
    </div>
  );
}
