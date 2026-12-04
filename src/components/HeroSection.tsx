import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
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

const FACHADA_BG = '/assets/aistudio/01-fachada_192fa8ab.png';

/**
 * <HeroSection />
 * 1. Primera visita: fachada corporativa limpia en B&W. Cero personajes, cero tinta, cero animación automática.
 * 2. Clic en «Ver plan mensual →»: entra la nube gris con el sello, cae el «°» y Tachón mira el hueco,
 *    mira al visitante y ofrece el mango del marcador. Título intacto salvo el «°».
 * 3. Arrastrar -> dibujar -> revelar: Pointer Events en ratón, tacto y lápiz dentro de la zona de dibujo,
 *    conservando el scroll fuera de ella. Acepta un trazo (>= 1/3 del ancho de línea visible) en ambos sentidos;
 *    si es corto, conserva la tinta y permite continuar. Al completar, Tachón sonríe, se abre la fachada
 *    por esa marca y acomoda el trazo sobre MALA dejando FAMA legible.
 * 4. Portada: MALA FAMA centrado con aire negro, «Que hablen.», «Ver proyectos ↓», «Tengo un proyecto ↗»
 *    y «Dirección creativa para marcas, artistas y proyectos independientes.».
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
  const [lookOffset, setLookOffset] = useState<Point>({ x: -0.6, y: -0.45 });
  const [hasInk, setHasInk] = useState(false);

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

  // Secuencia tras hacer clic en «Ver plan mensual →»
  const handleMonthlyPlanClick = () => {
    if (readyToDraw || entered) return;
    setReadyToDraw(true);
    setStampingNow(true);
    playStampThunk(soundMuted);

    // El Tachón primero mira el hueco del ° y luego gira su mirada al visitante
    setLookOffset({ x: -0.65, y: -0.5 });

    window.setTimeout(() => {
      setStampingNow(false);
    }, 340);

    window.setTimeout(() => {
      setLookOffset({ x: 0.05, y: 0.05 });
    }, 820);
  };

  // Configurar canvas HiDPI sobre la zona de dibujo sin interceptar scroll fuera de ella
  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    const zone = drawingZoneRef.current;
    if (!canvas || !zone || !readyToDraw || entered) return;

    const rect = zone.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Guardar imagen actual para no borrar trazos si cambia de tamaño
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

      // Cerdas secas del marcador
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
          x: Math.max(0, Math.min(1, (pt.x - drawnMinX) / width)),
          y: Math.max(0.08, Math.min(0.92, (pt.y - minY) / height)),
        })),
      }));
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

    setTachonSmiling(true);
    playStampThunk(soundMuted);

    const holdForSmile = prefersReduced ? 40 : 320;
    const splitDuration = prefersReduced ? 60 : 380;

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

    // Un toque sin desplazamiento (>4px) mantiene la escena esperando sin manchar tinta
    if (!movedRef.current && dist < 4) return;
    movedRef.current = true;
    setHasInk(true);

    paintBrushSegment(ctx, prev, curr);
    currentStrokeRef.current.push(curr);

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

    // Registrar avance horizontal en columnas de 4px (acepta izquierda->derecha o derecha->izquierda)
    const minSeg = Math.floor(Math.min(prev.x, curr.x) / 4);
    const maxSeg = Math.ceil(Math.max(prev.x, curr.x) / 4);
    for (let col = minSeg; col <= maxSeg; col++) {
      coveredColumnsRef.current.add(col);
    }

    // Umbral dinámico: al menos 1/3 del ancho de una línea visible del titular en pantalla actual
    const visibleLineWidth =
      headlineLineRef.current?.getBoundingClientRect().width ?? zoneRect.width * 0.72;
    const requiredSpanPx = visibleLineWidth / 3;
    const drawnHorizontalSpanPx = coveredColumnsRef.current.size * 4;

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
    }
    currentStrokeRef.current = [];
    lastPointRef.current = null;
  };

  const handleSkipIntro = () => {
    onRevealStudio(false);
  };

  return (
    <section
      id="inicio"
      aria-label="Inicio MALA FAMA"
      className="relative min-h-[100dvh] w-full bg-[#0B0B0B] text-[#F6F2EA] overflow-hidden"
    >
      <AnimatePresence mode="wait">
        {!entered ? (
          <motion.div
            key="fachada-corporativa"
            initial={false}
            animate={
              splittingOpen
                ? {
                    opacity: 0,
                    scale: prefersReduced ? 1 : 1.03,
                  }
                : { opacity: 1, scale: 1 }
            }
            exit={{ opacity: 0, transition: { duration: prefersReduced ? 0.05 : 0.25 } }}
            transition={{ duration: prefersReduced ? 0.05 : 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="relative min-h-[100dvh] w-full flex flex-col justify-between"
          >
            {/* Fondo arquitectónico real 01-fachada.png */}
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none select-none">
              <img
                src={FACHADA_BG}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-right md:object-center opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#0B0B0B]/75 md:via-[#0B0B0B]/45 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-transparent to-[#0B0B0B]/60" />

              {/* Grieta sutil roja cuando el visitante completa el trazo */}
              {splittingOpen && (
                <motion.div
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ duration: prefersReduced ? 0.05 : 0.28 }}
                  className="absolute inset-x-0 top-[46%] h-24 -rotate-3 bg-gradient-to-r from-[#FF1A17] via-[#FF1A17]/85 to-transparent blur-xl"
                />
              )}
            </div>

            {/* Espaciador superior para cabecera fija única */}
            <div aria-hidden="true" className="h-24" />

            {/* Zona central sobre la fachada */}
            <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 md:px-12 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              {/* Columna izquierda: Titular + zona de dibujo Pointer Events */}
              <div className="lg:col-span-7 relative">
                {/* Nube gris corporativa solo aparece tras clic en «Ver plan mensual» */}
                {readyToDraw && (
                  <div className="pointer-events-none absolute -top-24 left-20 sm:left-36 z-20">
                    <CorbataCharacter
                      pose={stampingNow ? 'stamping' : 'peeking'}
                      className="w-32 sm:w-40 h-auto"
                    />
                  </div>
                )}

                {/* Zona dedicada al dibujo (scroll preservado fuera de esta caja) */}
                <div
                  ref={drawingZoneRef}
                  className={`relative inline-block max-w-full py-2 pr-4 ${
                    readyToDraw ? 'mf-marker-cursor' : ''
                  }`}
                >
                  <h1 className="text-[clamp(2.85rem,7.2vw,5.4rem)] font-normal tracking-[-0.035em] leading-[1.03] text-[#F6F2EA] select-none pointer-events-none">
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
                          animate={
                            prefersReduced
                              ? { y: 120, x: -16, rotate: 14, opacity: 0.9 }
                              : { y: [0, 148, 138], x: [0, -18, -12], rotate: [0, 24, 18] }
                          }
                          transition={{ duration: prefersReduced ? 0.05 : 0.65, ease: [0.22, 1, 0.36, 1] }}
                        >
                          {SITE_COPY.intro.degree}
                        </motion.span>
                      )}
                    </span>
                  </h1>

                  {/* Canvas interactivo SOLO dentro de la zona de dibujo una vez activada */}
                  {readyToDraw && (
                    <canvas
                      ref={canvasRef}
                      data-testid="intro-draw-canvas"
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={finishPointerStroke}
                      onPointerCancel={finishPointerStroke}
                      aria-label="Zona de dibujo: arrastra con el dedo o cursor para rayar"
                      className="absolute -inset-x-4 -inset-y-6 z-20 w-[calc(100%+2rem)] h-[calc(100%+3rem)] touch-none"
                    />
                  )}
                </div>

                {/* Acciones bajo el titular */}
                <div className="mt-7 flex flex-wrap items-center gap-6 relative z-30">
                  {!readyToDraw ? (
                    <div className="flex flex-col items-start gap-3">
                      <button
                        type="button"
                        onClick={handleMonthlyPlanClick}
                        className="inline-flex items-center gap-2 text-base sm:text-lg font-normal text-[#F6F2EA] hover:text-[#FF1A17] transition-colors py-2 min-h-[44px] whitespace-nowrap"
                      >
                        <span>{SITE_COPY.intro.primaryAction} →</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSkipIntro}
                        className="inline-flex items-center text-xs sm:text-sm font-normal text-[#A8A29E] hover:text-[#F6F2EA] transition-colors py-1.5 min-h-[44px]"
                      >
                        {SITE_COPY.intro.skipAction}
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-7">
                      <RayaloGraffiti className="w-28 sm:w-32 h-auto pointer-events-none" />

                      <button
                        type="button"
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
                    {/* Cornisa / fachada donde apoya los pies el personaje */}
                    <div
                      aria-hidden="true"
                      className="w-full h-px bg-white/25"
                    />
                  </div>
                )}
              </div>
            </div>

            <div aria-hidden="true" className="h-10" />
          </motion.div>
        ) : (
          /* PORTADA MALA FAMA (matches 03-marca-y-campana.png superior) */
          <motion.div
            key="portada-mala-fama"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReduced ? 0.05 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative min-h-[100dvh] w-full bg-[#0B0B0B] flex flex-col justify-between mx-auto max-w-[1360px] px-6 md:px-12 pt-24 pb-10"
          >
            <div aria-hidden="true" className="h-4" />

            {/* Centro despejado con aire negro alrededor del logotipo */}
            <div className="relative z-10 flex flex-col items-center text-center py-8 sm:py-12">
              <MalaFamaLogo
                className="w-[min(86vw,580px)] h-auto block"
                visitorStrokes={enteredViaDraw ? visitorStrokes : undefined}
              />

              <p className="mt-5 text-xl sm:text-3xl font-normal tracking-[-0.02em] text-[#F6F2EA]">
                {SITE_COPY.slogan}
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-7">
                <button
                  type="button"
                  onClick={onScrollToProjects}
                  className="whitespace-nowrap shrink-0 text-sm sm:text-base font-normal text-[#F6F2EA] hover:text-[#FF1A17] transition-colors py-2.5 min-h-[44px] inline-flex items-center"
                >
                  {SITE_COPY.hero.secondaryCta} ↓
                </button>

                <button
                  type="button"
                  onClick={onStartProjectContact}
                  className="whitespace-nowrap shrink-0 bg-[#FF1A17] hover:bg-[#df1613] text-[#F6F2EA] text-sm sm:text-base font-normal px-6 py-3 transition-colors min-h-[44px] inline-flex items-center"
                >
                  {SITE_COPY.hero.primaryCta} ↗
                </button>
              </div>
            </div>

            {/* Leyenda discreta abajo a la izquierda como en 03-marca-y-campana.png */}
            <div className="relative z-10 flex items-center justify-between pt-4">
              <p className="text-xs sm:text-sm font-normal text-[#A8A29E] max-w-md leading-relaxed">
                {SITE_COPY.tagline}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
