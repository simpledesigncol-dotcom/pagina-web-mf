import { useCallback, useEffect, useState } from 'react';
import {
  CASES_LIST,
  CaseSlug,
  SITE_ORIGIN,
  buildCasePath,
  getRouteMeta,
  normalizePathname,
  parseCaseSlug,
  resolveCaseClipId,
} from './data/content';
import { initAnalytics, trackPageView } from './utils/analytics';
import { NavBar, NavSectionId } from './components/NavBar';
import { HeroSection } from './components/HeroSection';
import { StudioDifferenceSection } from './components/StudioDifferenceSection';
import { CampaignInsideSection } from './components/CampaignInsideSection';
import { CasesSection } from './components/CasesSection';
import { FooterContact } from './components/FooterContact';
import { CorbataCharacter } from './components/CorbataCharacter';

interface DeepLinkState {
  caso: CaseSlug;
  corte: string;
  isCaseRoute: boolean;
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

function syncDocumentHeadMeta(pathname: string): void {
  const meta = getRouteMeta(pathname);
  const origin = window.location.origin || SITE_ORIGIN;
  const canonicalUrl = meta.is404
    ? `${origin}${normalizePathname(pathname)}`
    : `${origin}${meta.path}`;
  const ogImg = meta.ogImage.replace(SITE_ORIGIN, origin);

  document.title = meta.title;

  const setMetaAttr = (
    selector: string,
    attrName: string,
    value: string
  ) => {
    const el = document.querySelector(selector);
    if (el) {
      el.setAttribute(attrName, value);
    }
  };

  setMetaAttr('meta[name="description"]', 'content', meta.description);
  setMetaAttr('link[rel="canonical"]', 'href', canonicalUrl);
  setMetaAttr('meta[property="og:url"]', 'content', canonicalUrl);
  setMetaAttr('meta[property="og:title"]', 'content', meta.title);
  setMetaAttr('meta[property="og:description"]', 'content', meta.description);
  setMetaAttr('meta[property="og:image"]', 'content', ogImg);
  setMetaAttr('meta[name="twitter:title"]', 'content', meta.title);
  setMetaAttr('meta[name="twitter:description"]', 'content', meta.description);
  setMetaAttr('meta[name="twitter:image"]', 'content', ogImg);
}

function parseDeepLinkedState(options?: { ignoreReloadHash?: boolean }): DeepLinkState {
  const pathname = normalizePathname(window.location.pathname);
  const params = new URLSearchParams(window.location.search);
  const rawClip = params.get('corte') ?? params.get('escena') ?? params.get('ficha') ?? '';

  const rawHash = window.location.hash.replace('#', '');
  const hashTarget: NavSectionId | null =
    rawHash === 'contacto' ||
    rawHash === 'proyectos' ||
    rawHash === 'campana-por-dentro' ||
    rawHash === 'que-hacemos'
      ? rawHash
      : null;

  // 1. Ruta limpia por caso: /jugadas/:slug
  if (pathname.startsWith('/jugadas/')) {
    const segments = pathname.split('/').filter(Boolean);
    const pathSlug = segments.length === 2 ? parseCaseSlug(segments[1]) : null;
    if (pathSlug) {
      const validClip = resolveCaseClipId(pathSlug, rawClip);
      return {
        caso: pathSlug,
        corte: validClip,
        isCaseRoute: true,
        hasParam: true,
        hashTarget: hashTarget ?? 'proyectos',
        isUnknownRoute: false,
      };
    }
    return {
      caso: 'pepe-y-roni',
      corte: 'fila',
      isCaseRoute: false,
      hasParam: false,
      hashTarget: null,
      isUnknownRoute: true,
    };
  }

  const isUnknownRoute = pathname !== '/';

  // 2. Compatibilidad con enlaces antiguos ?proyecto=...
  const rawSlug = params.get('proyecto') ?? params.get('caso');
  const legacySlug = parseCaseSlug(rawSlug);
  if (!isUnknownRoute && legacySlug) {
    const validClip = resolveCaseClipId(legacySlug, rawClip);
    return {
      caso: legacySlug,
      corte: validClip,
      isCaseRoute: true,
      hasParam: true,
      hashTarget: hashTarget ?? 'proyectos',
      isUnknownRoute: false,
    };
  }

  const effectiveHash =
    options?.ignoreReloadHash && isBrowserReload() ? null : hashTarget;

  return {
    caso: 'pepe-y-roni',
    corte: 'fila',
    isCaseRoute: false,
    hasParam: Boolean(effectiveHash),
    hashTarget: effectiveHash,
    isUnknownRoute,
  };
}

export default function App() {
  const [initial] = useState(() => parseDeepLinkedState({ ignoreReloadHash: true }));

  const [isUnknownRoute, setIsUnknownRoute] = useState(initial.isUnknownRoute);
  const [enteredHero, setEnteredHero] = useState(initial.hasParam);
  const [isCaseRoute, setIsCaseRoute] = useState(initial.isCaseRoute);
  const [activeCase, setActiveCase] = useState<CaseSlug>(initial.caso);
  const [activeClipId, setActiveClipId] = useState<string>(initial.corte);
  const [sourceProject, setSourceProject] = useState<string | null>(null);
  const [contactOpenTrigger, setContactOpenTrigger] = useState(
    initial.hashTarget === 'contacto' ? 1 : 0
  );

  // Inicializar analítica y sincronizar metadatos SEO de la ruta activa
  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    const targetPath = isUnknownRoute
      ? normalizePathname(window.location.pathname)
      : isCaseRoute
        ? `/jugadas/${activeCase}`
        : '/';
    syncDocumentHeadMeta(targetPath);
    trackPageView(targetPath, document.title);
  }, [activeCase, isCaseRoute, isUnknownRoute]);

  // Normalizar enlaces antiguos ?proyecto= a /jugadas/:slug y posicionar scroll
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    if (initial.isCaseRoute && normalizePathname(window.location.pathname) === '/') {
      const nextUrl = buildCasePath(initial.caso, initial.corte);
      window.history.replaceState(
        { enteredHero: true, caso: initial.caso, corte: initial.corte },
        '',
        nextUrl
      );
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
  }, [initial.caso, initial.corte, initial.hasParam, initial.hashTarget, initial.isCaseRoute]);

  // Sincronización con Atrás / Adelante del navegador sin recargar página
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const parsed = parseDeepLinkedState();
      setIsUnknownRoute(parsed.isUnknownRoute);
      setIsCaseRoute(parsed.isCaseRoute);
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
    const nextUrl = buildCasePath(slug, clipId);
    const statePayload = {
      enteredHero: true,
      caso: slug,
      corte: clipId,
    };
    window.history.pushState(statePayload, '', nextUrl);
    syncDocumentHeadMeta(`/jugadas/${slug}`);
    setIsCaseRoute(true);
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
    if (sectionId !== 'proyectos' && isCaseRoute) {
      window.history.pushState({ enteredHero: true }, '', `/#${sectionId}`);
      setIsCaseRoute(false);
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

  if (isUnknownRoute) {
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
            <CorbataCharacter pose="stamping" className="w-40 sm:w-48 h-auto" />
          </div>
          <p className="text-xs tracking-[0.2em] text-[#FF1A17]">404</p>
          <h1 className="text-3xl sm:text-5xl font-normal tracking-[-0.03em]">
            Alguien ya selló esta página.
          </h1>
          <p className="text-sm sm:text-base text-[#A8A29E] max-w-md mx-auto leading-relaxed">
            La ruta que buscas no existe o fue movida. Vuelve al inicio de MALA FAMA para recorrer nuestras campañas.
          </p>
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
          setIsCaseRoute(false);
          window.history.pushState({ enteredHero: true }, '', '/');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onJumpToSection={handleJumpFromNav}
      />

      <main>
        <HeroSection
          entered={enteredHero}
          isCaseRoute={isCaseRoute}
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
              isCaseRoute={isCaseRoute}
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
