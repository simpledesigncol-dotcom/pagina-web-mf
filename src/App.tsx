import { useCallback, useEffect, useState } from 'react';
import {
  CASES_LIST,
  CaseSlug,
  buildCaseQueryPath,
  resolveCaseClipId,
} from './data/content';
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
    return {
      caso: matchCase.slug,
      corte: validClip,
      hasParam: true,
      hashTarget,
      isUnknownRoute,
    };
  }

  const effectiveHash =
    options?.ignoreReloadHash && isBrowserReload() ? null : hashTarget;

  return {
    caso: 'pepe-y-roni',
    corte: 'fila',
    hasParam: Boolean(effectiveHash),
    hashTarget: effectiveHash,
    isUnknownRoute,
  };
}

export default function App() {
  const [initial] = useState(() => parseDeepLinkedState({ ignoreReloadHash: true }));

  const [enteredHero, setEnteredHero] = useState(initial.hasParam);
  const [activeCase, setActiveCase] = useState<CaseSlug>(initial.caso);
  const [activeClipId, setActiveClipId] = useState<string>(initial.corte);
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

  const pushProjectsHistory = useCallback((slug: CaseSlug, clipId: string) => {
    const nextUrl = `${window.location.pathname}${buildCaseQueryPath(slug, clipId)}`;
    const statePayload = {
      enteredHero: true,
      caso: slug,
      corte: clipId,
    };
    window.history.pushState(statePayload, '', nextUrl);
  }, []);

  const handleRevealStudio = useCallback(() => {
    setEnteredHero(true);
    window.history.replaceState(
      { enteredHero: true },
      '',
      window.location.pathname + window.location.search
    );
    window.scrollTo({ top: 0 });
  }, []);

  const handleJumpFromNav = (sectionId: NavSectionId) => {
    if (!enteredHero) {
      setEnteredHero(true);
    }
    if (sectionId === 'contacto') {
      setContactOpenTrigger((n) => n + 1);
    }
    scrollToElement(sectionId);
  };

  const handleOpenProjectInPlayer = (slug: CaseSlug, preferredClipId?: string) => {
    const match = CASES_LIST.find((c) => c.slug === slug) ?? CASES_LIST[0];
    const clipId = resolveCaseClipId(match.slug, preferredClipId ?? '');
    setActiveCase(match.slug);
    setActiveClipId(clipId);
    pushProjectsHistory(match.slug, clipId);
    scrollToElement('proyectos');
  };

  const handleSwitchCase = (slug: CaseSlug, clipId: string) => {
    setActiveCase(slug);
    setActiveClipId(clipId);
    pushProjectsHistory(slug, clipId);
  };

  const handleSelectClip = (clipId: string) => {
    const resolved = resolveCaseClipId(activeCase, clipId);
    setActiveClipId(resolved);
    pushProjectsHistory(activeCase, resolved);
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
        onLogoClick={() => {
          window.history.replaceState({ enteredHero: true }, '', window.location.pathname);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onJumpToSection={handleJumpFromNav}
      />

      <main>
        <HeroSection
          entered={enteredHero}
          onRevealStudio={handleRevealStudio}
          onScrollToDifference={() => scrollToElement('que-hacemos')}
          onStartProjectContact={() => handleStartProjectContact()}
        />

        {enteredHero && (
          <>
            <StudioDifferenceSection
              onOpenProjectFromDifference={(slug) => handleOpenProjectInPlayer(slug)}
              onScrollToInside={() => scrollToElement('campana-por-dentro')}
            />

            <CampaignInsideSection
              onOpenCampaign={(clipId) =>
                handleOpenProjectInPlayer('pepe-y-roni', clipId ?? 'fila')
              }
              onScrollToCampaigns={() => scrollToElement('proyectos')}
            />

            <CasesSection
              activeCase={activeCase}
              activeClipId={activeClipId}
              onSwitchCase={handleSwitchCase}
              onSelectClip={handleSelectClip}
              onStartProjectFromCase={(clientName) =>
                handleStartProjectContact(clientName)
              }
            />

            <FooterContact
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
