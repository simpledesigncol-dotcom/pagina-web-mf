import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SITE_COPY } from '../data/content';
import { playMarkerSlash, playStampThunk } from '../utils/soundEngine';
import { MalaFamaLogo, NormalizedStroke, RayaloGraffiti } from './BrandMarks';
import { CorbataCharacter } from './CorbataCharacter';
import { TachonCharacter } from './TachonCharacter';

interface HeroSectionProps {
  entered: boolean;
  enteredViaDraw: boolean;
  visitorStrokes: NormalizedStroke[];
  onRevealStudio: (viaDraw: boolean, strokes?: NormalizedStroke[]) => void;
  onScrollToProjects: () => void;
  onStartProjectContact: () => void;
  soundMuted: boolean;
}

interface Point {
  x: number;
  y: number;
}

interface SplitGeometry {
  yLeftPct: number;
  yRightPct: number;
  shiftUpperX: number;
  shiftUpperY: number;
  shiftLowerX: number;
  shiftLowerY: number;
  rotateUpper: number;
  rotateLower: number;
}

const FACHADA_BG = '/assets/aistudio/01-fachada_192fa8ab.png';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function buildSlitPath(strokes: Point[][]): string {
  return strokes
    .filter((s) => s.length >= 2)
    .map((s) => {
      const coords = s.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
      return `M ${coords[0]} L ${coords.slice(1).join(' L ')}`;
    })
    .join(' ');
}

/**
 * <HeroSection />
 * 1. Primera carga: edificio gris en B&W, titular «Soluciones creativas 360°», «Ver plan mensual»,
 *    «Contacto» y «Saltar intro». Cero personajes, cero tinta, cero animación automática.
 * 2. Clic en «Ver plan mensual →»: aparece la nube gris con sello, cae el «°» y el Tachón
 *    ofrece el mango del marcador junto a «Ráyalo.». La fachada sigue intacta.
 * 3. Pointer Events (ratón, dedo, lápiz):
 *    - En móvil restringe captura táctil solo a la zona del titular para conservar el scroll fuera.
 *    - Cada movimiento pinta tinta #FF1A17 real y abre una rendija roja bajo la tinta.
 *    - Al cruzar >= 1/3 del ancho visible de línea, fachada e imagen + letras se parten
 *      siguiendo el ángulo real del trazo (600ms, sin parpadeos) usando un único <h1> semántico.
 * 4. Portada revelada: rojo #FF1A17 de borde a borde hasta hacer scroll, logo negro oficial
 *    con tachón crema (#FFF0D4) adaptado sobre MALA, «Que hablen.», «Ver proyectos ↓»
 *    y «Tengo un proyecto ↗».
 */
export const HeroSection: React.FC<HeroSectionProps> = ({
  entered,
  enteredViaDraw,
  visitorStrokes,
  onRevealStudio,
  onScrollToProjects,
  onStartProjectContact,
  soundMuted,
}) => {
  const prefersReduced = useReducedMotion();

  const [readyToDraw, setReadyToDraw] = useState(false);
  const [stampingNow, setStampingNow] = useState(false);
  const [tachonSmiling, setTachonSmiling] = useState(false);
  const [splittingOpen, setSplittingOpen] = useState(false);
  const [splitGeom, setSplitGeom] = useState<SplitGeometry | null>(null);
  const [inkSnapshotUrl, setInkSnapshotUrl] = useState<string | null>(null);
  const [lookOffset, setLookOffset] = useState<Point>({ x: -0.6, y: -0.45 });
  const [hasInk, setHasInk] = useState(false);
  const [slitSvgPath, setSlitSvgPath] = useState('');
  const [slitProgress, setSlitProgress] = useState(0);
  const [zoneSize, setZoneSize] = useState<{ w: number; h: number }>({ w: 480, h: 160 });

  const containerRef = useRef<HTMLDivElement>(null);
  const drawingZoneRef = useRef<HTMLDivElement>(null);
  const headlineLineRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const isDrawingRef = useRef(false);
  const movedRef = useRef(false);
  const lastPointRef = useRef<Point | null>(null);
  const currentStrokeRef = useRef<Point[]>([]);
  const completedStrokesRef = useRef<Point[][]>([]);
  const coveredColumnsRef = useRef<Set<number>>(new Set());
  const lastSoundRef = useRef(0);
  const hasCompletedRef = useRef(false);

  const handleSkipIntro = useCallback(() => {
    onRevealStudio(false);
  }, [onRevealStudio]);

  // Salto por teclado (Escape) sin ocultar la pantalla inicial al cargar
  useEffect(() => {
    if (entered) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkipIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [entered, handleSkipIntro]);

  const handleMonthlyPlanClick = () => {
    if (readyToDraw || entered) return;
    setReadyToDraw(true);
    setStampingNow(true);
    playStampThunk(soundMuted);

    setLookOffset({ x: -0.65, y: -0.5 });

    window.setTimeout(() => {
      setStampingNow(false);
    }, 340);

    window.setTimeout(() => {
      setLookOffset({ x: 0.05, y: 0.05 });
    }, 820);
  };

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    const zone = drawingZoneRef.current;
    if (!canvas || !zone || !readyToDraw || entered) return;

    const rect = zone.getBoundingClientRect();
    setZoneSize({ w: Math.max(1, rect.width), h: Math.max(1, rect.height) });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const prevWidth = canvas.width;
    const prevHeight = canvas.height;
    let snapshot: HTMLCanvasElement | null = null;
    if (prevWidth > 0 && prevHeight > 0 && hasInk) {
      snapshot = document.createElement('canvas');
      snapshot.width = prevWidth;
      snapshot.height = prevHeight;
      snapshot.getContext('2d')?.drawImage(canvas, 0, 0);
    }

    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (snapshot) {
        ctx.drawImage(snapshot, 0, 0, rect.width, rect.height);
      }
    }
  }, [readyToDraw, entered, hasInk]);

  useEffect(() => {
    syncCanvasSize();
    window.addEventListener('resize', syncCanvasSize);
    return () => window.removeEventListener('resize', syncCanvasSize);
  }, [syncCanvasSize]);

  const paintBrushSegment = (
    ctx: CanvasRenderingContext2D,
    from: Point,
    to: Point
  ) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;

    const angle = Math.atan2(dy, dx);
    const perpX = -Math.sin(angle);
    const perpY = Math.cos(angle);
    const steps = Math.max(2, Math.ceil(dist / 2));

    ctx.fillStyle = '#FF1A17';
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = from.x + dx * t;
      const cy = from.y + dy * t;

      ctx.beginPath();
      ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
      ctx.fill();

      for (let b = -1; b <= 1; b += 2) {
        const bristle = 7.5 + Math.sin(cx * 0.35 + cy * 0.25 + b) * 3.8;
        ctx.beginPath();
        ctx.arc(
          cx + perpX * bristle * b,
          cy + perpY * bristle * b,
          2,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  };

  const getLocalPoint = (clientX: number, clientY: number): Point => {
    const rect = canvasRef.current?.getBoundingClientRect();
    return {
      x: clientX - (rect?.left ?? 0),
      y: clientY - (rect?.top ?? 0),
    };
  };

  const normalizeVisitorStrokes = (allStrokes: Point[][]): NormalizedStroke[] => {
    const zoneRect = drawingZoneRef.current?.getBoundingClientRect();
    const lineRect = headlineLineRef.current?.getBoundingClientRect();
    const allPts = allStrokes.flat();
    const drawnMinX = allPts.length ? Math.min(...allPts.map((p) => p.x)) : 0;
    const drawnMaxX = allPts.length ? Math.max(...allPts.map((p) => p.x)) : 100;
    const width = Math.max(80, drawnMaxX - drawnMinX);
    const minY = lineRect ? lineRect.top - (zoneRect?.top ?? 0) : 0;
    const height = Math.max(40, (zoneRect?.height ?? 140) - minY);

    return allStrokes
      .filter((s) => s.length >= 2)
      .map((s) => ({
        points: s.map((pt) => ({
          x: clamp((pt.x - drawnMinX) / width, 0, 1),
          y: clamp((pt.y - minY) / height, 0.08, 0.92),
        })),
      }));
  };

  const computeSplitGeometry = (allStrokes: Point[][]): SplitGeometry => {
    const containerRect = containerRef.current?.getBoundingClientRect();
    const canvasRect = canvasRef.current?.getBoundingClientRect();
    const W = containerRect?.width || 1280;
    const H = containerRect?.height || 720;
    const offsetX = (canvasRect?.left ?? 0) - (containerRect?.left ?? 0);
    const offsetY = (canvasRect?.top ?? 0) - (containerRect?.top ?? 0);

    const pts = allStrokes.flat().map((p) => ({
      x: p.x + offsetX,
      y: p.y + offsetY,
    }));

    const first = pts[0] ?? { x: W * 0.15, y: H * 0.52 };
    const last = pts[pts.length - 1] ?? { x: W * 0.55, y: H * 0.48 };
    const rawDx = last.x - first.x;
    const rawDy = last.y - first.y;
    const normDx = rawDx < 0 ? -rawDx : rawDx;
    const normDy = rawDx < 0 ? -rawDy : rawDy;
    const lineAngle =
      Math.hypot(normDx, normDy) < 12
        ? -0.08
        : clamp(Math.atan2(normDy, Math.max(24, normDx)), -0.36, 0.36);

    const midX = (first.x + last.x) / 2;
    const midY = (first.y + last.y) / 2;
    const slope = Math.tan(lineAngle);

    const yLeft = midY - slope * midX;
    const yRight = midY + slope * (W - midX);
    const yLeftPct = clamp((yLeft / H) * 100, 16, 84);
    const yRightPct = clamp((yRight / H) * 100, 16, 84);

    // Desplazamiento perpendicular + arrastre en la dirección real del trazo
    const alongDir = rawDx >= 0 ? 1 : -1;
    const cosA = Math.cos(lineAngle);
    const sinA = Math.sin(lineAngle);

    return {
      yLeftPct,
      yRightPct,
      shiftUpperX: Math.round(-sinA * 180 - cosA * 32 * alongDir),
      shiftUpperY: Math.round(-cosA * 340),
      shiftLowerX: Math.round(sinA * 180 + cosA * 32 * alongDir),
      shiftLowerY: Math.round(cosA * 340),
      rotateUpper: clamp(-2.2 + lineAngle * 4, -4, 4),
      rotateLower: clamp(2.2 - lineAngle * 4, -4, 4),
    };
  };

  const triggerRevealFromDraw = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    isDrawingRef.current = false;

    const allStrokes = [...completedStrokesRef.current];
    if (currentStrokeRef.current.length >= 2) {
      allStrokes.push([...currentStrokeRef.current]);
    }
    const normalized = normalizeVisitorStrokes(allStrokes);
    const geom = computeSplitGeometry(allStrokes);

    try {
      const snap = canvasRef.current?.toDataURL('image/png') ?? null;
      setInkSnapshotUrl(snap);
    } catch {
      setInkSnapshotUrl(null);
    }

    setSplitGeom(geom);
    setTachonSmiling(true);
    playStampThunk(soundMuted);

    if (prefersReduced) {
      onRevealStudio(true, normalized);
      return;
    }

    const holdForSmile = 220;
    const splitDuration = 600;

    window.setTimeout(() => {
      setSplittingOpen(true);
      window.setTimeout(() => {
        onRevealStudio(true, normalized);
      }, splitDuration);
    }, holdForSmile);
  }, [onRevealStudio, prefersReduced, soundMuted]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!readyToDraw || entered || hasCompletedRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    movedRef.current = false;
    const pt = getLocalPoint(e.clientX, e.clientY);
    lastPointRef.current = pt;
    currentStrokeRef.current = [pt];
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current || entered || hasCompletedRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const zone = drawingZoneRef.current;
    if (!canvas || !ctx || !zone) return;

    const curr = getLocalPoint(e.clientX, e.clientY);
    const prev = lastPointRef.current;
    const dist = Math.hypot(curr.x - prev.x, curr.y - prev.y);

    // Un toque corto (< 5px) espera en silencio sin manchar ni revelar
    if (!movedRef.current && dist < 5) return;
    movedRef.current = true;
    setHasInk(true);

    paintBrushSegment(ctx, prev, curr);
    currentStrokeRef.current.push(curr);

    const allActive = [...completedStrokesRef.current, currentStrokeRef.current];
    setSlitSvgPath(buildSlitPath(allActive));

    const zoneRect = zone.getBoundingClientRect();
    setLookOffset({
      x: (curr.x / Math.max(zoneRect.width, 1)) * 2 - 1,
      y: (curr.y / Math.max(zoneRect.height, 1)) * 2 - 1,
    });

    const now = Date.now();
    if (now - lastSoundRef.current > 180) {
      playMarkerSlash(soundMuted);
      lastSoundRef.current = now;
    }

    const minSeg = Math.floor(Math.min(prev.x, curr.x) / 4);
    const maxSeg = Math.ceil(Math.max(prev.x, curr.x) / 4);
    for (let col = minSeg; col <= maxSeg; col++) {
      coveredColumnsRef.current.add(col);
    }

    const visibleLineWidth =
      headlineLineRef.current?.getBoundingClientRect().width ?? zoneRect.width * 0.72;
    const requiredSpanPx = visibleLineWidth / 3;
    const drawnHorizontalSpanPx = coveredColumnsRef.current.size * 4;
    setSlitProgress(clamp(drawnHorizontalSpanPx / Math.max(requiredSpanPx, 1), 0, 1));

    lastPointRef.current = curr;

    if (drawnHorizontalSpanPx >= requiredSpanPx) {
      triggerRevealFromDraw();
    }
  };

  const finishPointerStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Captura ya liberada
    }

    if (movedRef.current && currentStrokeRef.current.length >= 2) {
      completedStrokesRef.current.push([...currentStrokeRef.current]);
      setSlitSvgPath(buildSlitPath(completedStrokesRef.current));
    }
    currentStrokeRef.current = [];
    lastPointRef.current = null;
  };

  const renderRedCoverContent = (isBackgroundRevealLayer: boolean) => (
    <div className="relative min-h-[100dvh] w-full bg-[#FF1A17] text-[#0B0B0B] flex flex-col justify-between">
      <div className="mx-auto w-full max-w-[1360px] flex-1 flex flex-col justify-between px-6 md:px-12 pt-24 pb-10">
        <div aria-hidden="true" className="h-4" />

        {/* Logo negro oficial a gran escala + tachón crema (#FFF0D4) sobre MALA */}
        <div className="relative z-10 flex flex-col items-center text-center py-8 sm:py-12">
          <MalaFamaLogo
            className="w-[min(86vw,580px)] h-auto block"
            inkColor="#0B0B0B"
            slashColor="#FFF0D4"
            visitorStrokes={
              !isBackgroundRevealLayer && enteredViaDraw ? visitorStrokes : undefined
            }
          />

          <p className="mt-5 text-xl sm:text-3xl font-normal tracking-[-0.02em] text-[#0B0B0B]">
            {SITE_COPY.slogan}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
            <button
              type="button"
              tabIndex={isBackgroundRevealLayer ? -1 : undefined}
              onClick={onScrollToProjects}
              className="whitespace-nowrap shrink-0 text-sm sm:text-base font-normal text-[#0B0B0B] hover:opacity-70 transition-opacity py-2.5 min-h-[44px] inline-flex items-center"
            >
              {SITE_COPY.hero.secondaryCta} ↓
            </button>

            <button
              type="button"
              tabIndex={isBackgroundRevealLayer ? -1 : undefined}
              onClick={onStartProjectContact}
              className="whitespace-nowrap shrink-0 bg-[#0B0B0B] hover:bg-[#1E1E1E] text-[#F6F2EA] text-sm sm:text-base font-normal px-6 py-3 transition-colors min-h-[44px] inline-flex items-center"
            >
              {SITE_COPY.hero.primaryCta} ↗
            </button>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between pt-4">
          <p className="text-xs sm:text-sm font-normal text-[#0B0B0B]/85 max-w-md leading-relaxed">
            {SITE_COPY.tagline}
          </p>
        </div>
      </div>
    </div>
  );

  const renderFacadeLayer = (isSplitTwin: boolean) => (
    <div
      className="relative min-h-[100dvh] w-full flex flex-col justify-between bg-[#0B0B0B]"
      aria-hidden={isSplitTwin ? true : undefined}
    >
      {/* Fondo arquitectónico gris real 01-fachada.png */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none select-none">
        <img
          src={FACHADA_BG}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-right md:object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#0B0B0B]/75 md:via-[#0B0B0B]/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-transparent to-[#0B0B0B]/60" />
      </div>

      {/* Espaciador superior para cabecera fija */}
      <div aria-hidden="true" className="h-24" />

      {/* Zona central sobre la fachada */}
      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 md:px-12 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
        {/* Columna izquierda: Titular + zona de dibujo Pointer Events */}
        <div className="lg:col-span-7 relative">
          {readyToDraw && (
            <div className="pointer-events-none absolute -top-24 left-20 sm:left-36 z-20">
              <CorbataCharacter
                pose={stampingNow ? 'stamping' : 'peeking'}
                className="w-32 sm:w-40 h-auto"
              />
            </div>
          )}

          {/* Zona estrictamente acotada al titular para dibujo sin bloquear scroll fuera */}
          <div
            ref={!isSplitTwin ? drawingZoneRef : undefined}
            className={`relative inline-block max-w-full py-2 pr-4 ${
              readyToDraw && !splittingOpen ? 'mf-marker-cursor' : ''
            }`}
          >
            {/* Rendija real bajo la tinta que deja ver el rojo #FF1A17 antes de partir la fachada */}
            {readyToDraw && slitSvgPath && (
              <svg
                aria-hidden="true"
                viewBox={`0 0 ${zoneSize.w} ${zoneSize.h}`}
                preserveAspectRatio="none"
                className="pointer-events-none absolute -inset-x-4 -inset-y-6 w-[calc(100%+2rem)] h-[calc(100%+3rem)] z-10 overflow-visible"
              >
                {/* Borde oscuro desgarrado alrededor de la rendija */}
                <path
                  d={slitSvgPath}
                  fill="none"
                  stroke="#0B0B0B"
                  strokeWidth={18 + slitProgress * 10}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.9"
                />
                {/* Brillo rojo #FF1A17 asomando desde debajo de la fachada */}
                <path
                  d={slitSvgPath}
                  fill="none"
                  stroke="#FF1A17"
                  strokeWidth={9 + slitProgress * 9}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}

            {/* Único H1 semántico cuando !isSplitTwin; en el gemelo inferior usa <p aria-hidden="true"> */}
            {!isSplitTwin ? (
              <h1 className="relative z-15 text-[clamp(2.85rem,7.2vw,5.4rem)] font-normal tracking-[-0.035em] leading-[1.03] text-[#F6F2EA] select-none pointer-events-none">
                {SITE_COPY.intro.headlineTop}
                <br />
                <span ref={headlineLineRef} className="inline-block whitespace-nowrap">
                  {SITE_COPY.intro.headlineBottom}
                  {!readyToDraw ? (
                    <span>{SITE_COPY.intro.degree}</span>
                  ) : (
                    <motion.span
                      aria-hidden="true"
                      className="inline-block"
                      initial={{ y: 0, x: 0, rotate: 0 }}
                      animate={{ y: [0, 148, 138], x: [0, -18, -12], rotate: [0, 24, 18] }}
                      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {SITE_COPY.intro.degree}
                    </motion.span>
                  )}
                </span>
              </h1>
            ) : (
              <p
                aria-hidden="true"
                className="relative z-15 text-[clamp(2.85rem,7.2vw,5.4rem)] font-normal tracking-[-0.035em] leading-[1.03] text-[#F6F2EA] select-none pointer-events-none"
              >
                {SITE_COPY.intro.headlineTop}
                <br />
                <span className="inline-block whitespace-nowrap">
                  {SITE_COPY.intro.headlineBottom}
                  <span className="inline-block translate-y-[138px] -translate-x-[12px] rotate-[18deg]">
                    {SITE_COPY.intro.degree}
                  </span>
                </span>
              </p>
            )}

            {/* Tinta interactiva o instantánea durante la apertura en dos mitades */}
            {readyToDraw && !splittingOpen && !isSplitTwin && (
              <canvas
                ref={canvasRef}
                data-testid="intro-draw-canvas"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishPointerStroke}
                onPointerCancel={finishPointerStroke}
                aria-label="Zona de dibujo: arrastra con el dedo o cursor sobre el titular para rayar"
                className="absolute -inset-x-4 -inset-y-6 z-20 w-[calc(100%+2rem)] h-[calc(100%+3rem)] touch-none"
              />
            )}

            {splittingOpen && inkSnapshotUrl && (
              <img
                src={inkSnapshotUrl}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-4 -inset-y-6 z-20 w-[calc(100%+2rem)] h-[calc(100%+3rem)]"
              />
            )}
          </div>

          {/* Acciones bajo el titular */}
          <div className="mt-7 flex flex-wrap items-center gap-6 relative z-30">
            {!readyToDraw ? (
              <div className="flex flex-col items-start gap-3">
                <button
                  type="button"
                  tabIndex={isSplitTwin ? -1 : undefined}
                  onClick={handleMonthlyPlanClick}
                  className="inline-flex items-center gap-2 text-base sm:text-lg font-normal text-[#F6F2EA] hover:text-[#FF1A17] transition-colors py-2 min-h-[44px] whitespace-nowrap"
                >
                  <span>{SITE_COPY.intro.primaryAction} →</span>
                </button>

                <button
                  type="button"
                  tabIndex={isSplitTwin ? -1 : undefined}
                  onClick={handleSkipIntro}
                  className="inline-flex items-center text-xs sm:text-sm font-normal text-[#A8A29E] hover:text-[#F6F2EA] transition-colors py-1.5 min-h-[44px]"
                >
                  {SITE_COPY.intro.skipAction}
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-8">
                <RayaloGraffiti className="w-44 sm:w-56 md:w-64 h-auto pointer-events-none" />

                <button
                  type="button"
                  tabIndex={isSplitTwin ? -1 : undefined}
                  onClick={handleSkipIntro}
                  className="inline-flex items-center gap-1.5 text-sm font-normal text-[#A8A29E] hover:text-[#F6F2EA] transition-colors py-2 px-1 min-h-[44px]"
                >
                  {SITE_COPY.intro.shortSkip}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Columna derecha: Tachón rojo apoyado en la cornisa solo tras el primer clic */}
        <div className="lg:col-span-5 relative flex items-end justify-end min-h-[210px] sm:min-h-[260px] pointer-events-none">
          {readyToDraw && (
            <div className="relative w-full max-w-[340px] flex flex-col items-end">
              <TachonCharacter
                pose={tachonSmiling ? 'smiling' : 'offering'}
                lookOffset={lookOffset}
                className="w-56 sm:w-64 h-auto relative z-10 -mb-2"
              />
              <div aria-hidden="true" className="w-full h-px bg-white/25" />
            </div>
          )}
        </div>
      </div>

      <div aria-hidden="true" className="h-10" />
    </div>
  );

  return (
    <section
      id="inicio"
      ref={containerRef}
      aria-label="Inicio MALA FAMA"
      className={`relative min-h-[100dvh] w-full overflow-hidden ${
        entered || splittingOpen ? 'bg-[#FF1A17] text-[#0B0B0B]' : 'bg-[#0B0B0B] text-[#F6F2EA]'
      }`}
    >
      {/* Salto accesible por teclado al enfocar con Tab */}
      {!entered && (
        <button
          type="button"
          onClick={handleSkipIntro}
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:right-4 focus:z-50 focus:bg-[#FF1A17] focus:text-[#0B0B0B] focus:px-4 focus:py-2.5 focus:text-sm"
        >
          Saltar intro
        </button>
      )}

      {!entered ? (
        <div className="relative min-h-[100dvh] w-full">
          {/* Portada roja #FF1A17 ya lista debajo durante el corte para transición sin parpadeo */}
          {splittingOpen && (
            <div aria-hidden="true" className="absolute inset-0 z-0">
              {renderRedCoverContent(true)}
            </div>
          )}

          {!splittingOpen || !splitGeom ? (
            <div className="relative z-10">{renderFacadeLayer(false)}</div>
          ) : (
            <div
              data-testid="facade-split-stage"
              className="relative z-10 min-h-[100dvh] w-full overflow-hidden pointer-events-none"
            >
              {/* Mitad superior de la fachada (imagen + letras juntas) */}
              <motion.div
                initial={{ x: 0, y: 0, rotate: 0 }}
                animate={{
                  x: splitGeom.shiftUpperX,
                  y: splitGeom.shiftUpperY,
                  rotate: splitGeom.rotateUpper,
                }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  clipPath: `polygon(0% 0%, 100% 0%, 100% ${splitGeom.yRightPct}%, 0% ${splitGeom.yLeftPct}%)`,
                }}
                className="absolute inset-0"
              >
                {renderFacadeLayer(false)}
              </motion.div>

              {/* Mitad inferior de la fachada recortada al ángulo real del trazo */}
              <motion.div
                aria-hidden="true"
                initial={{ x: 0, y: 0, rotate: 0 }}
                animate={{
                  x: splitGeom.shiftLowerX,
                  y: splitGeom.shiftLowerY,
                  rotate: splitGeom.rotateLower,
                }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  clipPath: `polygon(0% ${splitGeom.yLeftPct}%, 100% ${splitGeom.yRightPct}%, 100% 100%, 0% 100%)`,
                }}
                className="absolute inset-0"
              >
                {renderFacadeLayer(true)}
              </motion.div>
            </div>
          )}
        </div>
      ) : (
        renderRedCoverContent(false)
      )}
    </section>
  );
};
