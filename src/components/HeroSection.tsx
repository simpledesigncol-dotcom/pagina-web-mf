import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SITE_COPY } from '../data/content';
import { playMarkerSlash, playStampThunk } from '../utils/soundEngine';
import { MalaFamaLogo, RayaloGraffiti } from './BrandMarks';
import { CorbataCharacter } from './CorbataCharacter';
import { TachonCharacter } from './TachonCharacter';

interface HeroSectionProps {
  entered: boolean;
  onEnterHero: () => void;
  soundMuted: boolean;
  lockedNudge?: number;
}

interface Point {
  x: number;
  y: number;
}

const BUCKETS = 15;

/**
 * <HeroSection />
 * 1. INTRO COMO WEB COMPLETA A SANGRE (NO POP-UP / NO CAJA):
 *    Toda la pantalla es la página web corporativa de "Soluciones creativas 360°" sobre
 *    el edificio B&W. No se puede avanzar ni bajar en el sitio hasta rayar la fachada
 *    con el marcador rojo o pulsar "Saltar →".
 * 2. PUM! HERO MALA FAMA:
 *    Al completar el rayón o saltar, rompe hacia MALA FAMA con tachón rojo graffiti,
 *    "Que hablen.", "Dirección creativa · Bogotá", y habilita toda la navegación y scroll.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({
  entered,
  onEnterHero,
  soundMuted,
  lockedNudge = 0,
}) => {
  const scratchZoneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<Point | null>(null);
  const coverageRef = useRef<boolean[]>(new Array(BUCKETS).fill(false));
  const lastSoundTimeRef = useRef(0);

  const [intervened, setIntervened] = useState(false);
  const [isScratching, setIsScratching] = useState(false);
  const [scratchRatio, setScratchRatio] = useState(0);
  const [lookOffset, setLookOffset] = useState<Point>({ x: -0.25, y: 0.05 });

  useEffect(() => {
    if (entered) return;
    setIntervened(false);
    const timer = window.setTimeout(() => setIntervened(true), 650);
    return () => window.clearTimeout(timer);
  }, [entered]);

  useEffect(() => {
    if (lockedNudge > 0 && !entered) {
      setIntervened(true);
    }
  }, [lockedNudge, entered]);

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const zone = scratchZoneRef.current;
    if (!canvas || !zone || entered) return;

    const rect = zone.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }, [entered]);

  useEffect(() => {
    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    return () => window.removeEventListener('resize', setupCanvas);
  }, [setupCanvas]);

  const drawGraffitiBrush = (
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
    const steps = Math.max(2, Math.ceil(dist / 2.1));

    ctx.fillStyle = '#E11B1B';
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = from.x + dx * t;
      const cy = from.y + dy * t;

      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();

      for (let b = -1; b <= 1; b += 2) {
        const offset = 9 + Math.sin(cx * 0.4 + cy * 0.3 + b) * 4.5;
        ctx.beginPath();
        ctx.arc(cx + perpX * offset * b, cy + perpY * offset * b, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  const finishIntro = useCallback(() => {
    playStampThunk(soundMuted);
    onEnterHero();
  }, [onEnterHero, soundMuted]);

  const getLocalPoint = (clientX: number, clientY: number): Point => {
    const rect = canvasRef.current?.getBoundingClientRect();
    return {
      x: clientX - (rect?.left ?? 0),
      y: clientY - (rect?.top ?? 0),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (entered) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    setIntervened(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    setIsScratching(true);
    lastPointRef.current = getLocalPoint(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current || entered) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const zone = scratchZoneRef.current;
    if (!canvas || !ctx || !zone) return;

    const curr = getLocalPoint(e.clientX, e.clientY);
    const prev = lastPointRef.current;
    const dist = Math.hypot(curr.x - prev.x, curr.y - prev.y);
    if (dist < 2) return;

    drawGraffitiBrush(ctx, prev, curr);

    const rect = zone.getBoundingClientRect();
    setLookOffset({
      x: (curr.x / Math.max(rect.width, 1)) * 2 - 1,
      y: (curr.y / Math.max(rect.height, 1)) * 2 - 1,
    });

    const now = Date.now();
    if (now - lastSoundTimeRef.current > 160) {
      playMarkerSlash(soundMuted);
      lastSoundTimeRef.current = now;
    }

    const minX = Math.min(prev.x, curr.x);
    const maxX = Math.max(prev.x, curr.x);
    const startIdx = Math.max(0, Math.floor((minX / Math.max(rect.width, 1)) * (BUCKETS - 1)));
    const endIdx = Math.min(BUCKETS - 1, Math.ceil((maxX / Math.max(rect.width, 1)) * (BUCKETS - 1)));

    for (let i = startIdx; i <= endIdx; i++) {
      coverageRef.current[i] = true;
    }

    const ratio = coverageRef.current.filter(Boolean).length / BUCKETS;
    setScratchRatio(ratio);
    lastPointRef.current = curr;

    if (ratio >= 0.34) {
      isDrawingRef.current = false;
      setIsScratching(false);
      finishIntro();
    }
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    setIsScratching(false);
    lastPointRef.current = null;
  };

  const scrollToCases = () => {
    document.getElementById('jugadas')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToContact = () => {
    document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="inicio"
      aria-label="Inicio MALA FAMA"
      className="relative min-h-[100dvh] w-full bg-[#0A0A0A] text-[#F5F5F5] overflow-hidden"
    >
      <AnimatePresence mode="wait">
        {!entered ? (
          <motion.div
            key="corporate-intro-web"
            ref={scratchZoneRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: 1.04,
              transition: { duration: 0.28, ease: 'easeOut' },
            }}
            className="relative min-h-[100dvh] w-full flex flex-col justify-between mf-marker-cursor select-none"
          >
            {/* Edificio B&W real a sangre integrado en la página (cero cajas ni pop-ups) */}
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
              <img
                src="/assets/building-bw.jpg"
                alt=""
                className="absolute right-0 top-0 bottom-0 w-full md:w-[66%] h-full object-cover object-center opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/85 md:via-[#0A0A0A]/70 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/65" />
            </div>

            {/* Grieta orgánica a sangre en la tela de fondo dejando asomar rojo al fondo (sin recuadro) */}
            {intervened && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[36vh] overflow-hidden"
              >
                <div
                  className="mx-auto w-[260px] h-full bg-gradient-to-t from-[#E11B1B]/75 via-[#E11B1B]/30 to-transparent blur-2xl transition-opacity duration-300"
                  style={{ opacity: 0.55 + scratchRatio * 0.45 }}
                />
              </div>
            )}

            <div aria-hidden="true" className="h-20" />

            {/* Cuerpo principal de la web corporativa intervenida */}
            <div className="relative z-10 mx-auto w-full max-w-[1320px] px-6 md:px-12 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-7 space-y-6 pointer-events-none">
                <div className="relative inline-block">
                  <h1 className="text-[clamp(2.9rem,7vw,5.6rem)] font-medium tracking-[-0.035em] leading-[1.01] text-[#F5F5F5]">
                    Soluciones
                    <br />
                    <span className="relative inline-block">
                      creativas 360
                      <motion.span
                        className="inline-block ml-0.5"
                        animate={
                          intervened
                            ? { y: [0, 150, 145], x: [0, -24, -18], rotate: [0, 22, 16] }
                            : { y: 0, rotate: 0 }
                        }
                        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                      >
                        °
                      </motion.span>
                    </span>
                  </h1>

                  {/* Tachón graffiti rojo sobre "creativas 360°" */}
                  {intervened && (
                    <svg
                      viewBox="0 0 640 80"
                      fill="none"
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-0 w-full h-14 pointer-events-none"
                      preserveAspectRatio="none"
                    >
                      <motion.path
                        d="M8 54C165 44 375 34 624 22"
                        stroke="#E11B1B"
                        strokeWidth="16"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.45, delay: 0.12 }}
                      />
                      <motion.path
                        d="M24 62C185 52 385 43 584 31"
                        stroke="#E11B1B"
                        strokeWidth="5"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 0.85 }}
                        transition={{ duration: 0.4, delay: 0.2 }}
                      />
                    </svg>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-7 pt-2 pointer-events-auto">
                  {intervened ? (
                    <motion.div
                      key={lockedNudge}
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: [1, 1.06, 1] }}
                      transition={{ duration: 0.3 }}
                    >
                      <RayaloGraffiti className="w-32 sm:w-36 h-auto" />
                    </motion.div>
                  ) : (
                    <span className="text-xs sm:text-sm text-[#A3A3A3]">
                      {SITE_COPY.intro.hint}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={finishIntro}
                    className="relative z-20 inline-flex items-center gap-1.5 text-sm sm:text-base font-medium text-[#F5F5F5] hover:text-[#E11B1B] transition-colors py-2 min-h-[44px]"
                  >
                    <span>
                      {isScratching ? 'Entrar ahora →' : `${SITE_COPY.intro.skip} →`}
                    </span>
                  </button>
                </div>
              </div>

              {/* Personajes integrados sobre la escena de la web (sin recuadros) */}
              <div className="lg:col-span-5 relative flex items-end justify-end min-h-[240px] pointer-events-none">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: intervened ? 1 : 0, y: intervened ? 0 : 16 }}
                  transition={{ duration: 0.4, delay: 0.08 }}
                  className="relative w-full max-w-[390px] flex items-end justify-end"
                >
                  <CorbataCharacter
                    pose="peeking"
                    className="w-36 sm:w-44 h-auto -mr-10 mb-20"
                  />
                  <TachonCharacter
                    pose="slashing"
                    lookOffset={lookOffset}
                    className="w-52 sm:w-64 h-auto relative z-10"
                  />
                </motion.div>
              </div>
            </div>

            {/* Pie discreto de la falsa web antes de romperse */}
            <div className="relative z-10 mx-auto w-full max-w-[1320px] px-6 md:px-12 pb-8 flex items-center justify-between text-xs text-[#A3A3A3] pointer-events-none">
              <span>Raya sobre la pantalla para continuar</span>
              {scratchRatio > 0 && (
                <span className="tabular-nums text-[#E11B1B] font-medium">
                  {Math.min(100, Math.round((scratchRatio / 0.34) * 100))}%
                </span>
              )}
            </div>

            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              aria-label="Raya sobre la pantalla para entrar a MALA FAMA"
              className="absolute inset-0 z-10 w-full h-full touch-none"
            />
          </motion.div>
        ) : (
          /* PUM! HERO IMPACTANTE MALA FAMA */
          <motion.div
            key="hero-pum"
            initial={{ opacity: 0, scale: 1.12 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            className="relative min-h-[100dvh] w-full flex flex-col justify-between mx-auto max-w-[1320px] px-5 md:px-10 pt-24 pb-10"
          >
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0.48 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(225,27,27,0.4)_0%,transparent_65%)]"
            />

            <div aria-hidden="true" className="h-4" />

            <div className="relative z-10 flex flex-col items-center text-center">
              <MalaFamaLogo className="w-[min(92vw,680px)] h-auto block" />

              <p className="mt-4 text-xl sm:text-3xl font-normal tracking-[-0.025em] text-[#F5F5F5]">
                {SITE_COPY.slogan}
              </p>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
                <button
                  type="button"
                  onClick={scrollToContact}
                  className="bg-[#E11B1B] hover:bg-[#c81515] text-[#F5F5F5] text-sm sm:text-base font-medium px-7 py-3.5 transition-colors min-h-[48px] inline-flex items-center"
                >
                  {SITE_COPY.hero.primaryCta} ↗
                </button>

                <button
                  type="button"
                  onClick={scrollToCases}
                  className="text-sm sm:text-base font-medium text-[#F5F5F5] hover:text-[#E11B1B] transition-colors px-2 py-3.5 min-h-[48px] inline-flex items-center"
                >
                  {SITE_COPY.hero.secondaryCta} ↓
                </button>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between pt-6">
              <p className="text-xs sm:text-sm text-[#A3A3A3]">
                {SITE_COPY.location}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
