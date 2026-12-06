import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type TachonPose = 'offering' | 'smiling' | 'circling';

interface TachonCharacterProps {
  pose?: TachonPose;
  className?: string;
  lookOffset?: { x: number; y: number };
  active?: boolean;
  alt?: string;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * <TachonCharacter />
 * Fidelidad al boceto 04-tachon.webp en capas coordinadas animables:
 * - Cuerpo pincelada roja (#FF1A17) con cola seca a la izquierda
 * - Ojos blanco cálido (#F6F2EA), párpados con parpadeo orgánico y pupilas dirigibles
 * - Boca asimétrica (cambia a sonrisa amplia al completar el trazo o elegir motivo)
 * - Piernas y tenis clásicos blanco/negro apoyados sobre la superficie
 * - Brazos y manos en agarre del marcador negro gigante con punta biselada roja
 */
export const TachonCharacter: React.FC<TachonCharacterProps> = ({
  pose = 'offering',
  className = 'w-64 h-auto',
  lookOffset = { x: 0, y: 0 },
  active = false,
  alt = 'El Tachón sosteniendo su marcador rojo',
}) => {
  const prefersReduced = useReducedMotion();
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    let timeoutId: number;
    const scheduleBlink = () => {
      const wait = 2600 + Math.random() * 2400;
      timeoutId = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => {
          setBlinking(false);
          scheduleBlink();
        }, 130);
      }, wait);
    };
    scheduleBlink();
    return () => window.clearTimeout(timeoutId);
  }, [prefersReduced]);

  const px = clamp(lookOffset.x, -1, 1) * 5;
  const py = clamp(lookOffset.y, -1, 1) * 3.5;

  if (pose === 'circling') {
    // Vista de Contacto: cuerpo rojo asomado apuntando al motivo con pupilas y marcador reactivos
    return (
      <motion.svg
        viewBox="0 0 240 165"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={alt}
        className={`select-none ${className}`}
        initial={prefersReduced ? false : { opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Silueta pincelada roja inclinada hacia la izquierda */}
        <motion.g
          transform="rotate(-8 155 72)"
          animate={
            prefersReduced
              ? undefined
              : active
                ? { y: -3, rotate: -10 }
                : { y: 0, rotate: -8 }
          }
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          style={{ originX: '155px', originY: '72px' }}
        >
          <path
            d="M84 48L228 32L224 98L86 108C74 109 68 95 72 80L84 48Z"
            fill="#FF1A17"
          />
          <path
            d="M214 40H236M210 58H238M212 78H234M208 92H230"
            stroke="#FF1A17"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Ojos blancos mirando al motivo izquierdo */}
          <path d="M114 57C115 73 132 78 145 73C151 70 153 62 152 55L114 57Z" fill="#F6F2EA" />
          <motion.circle
            animate={{ cx: 126 + px * 0.85, cy: 63 + py * 0.85 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            r="6.2"
            fill="#0B0B0B"
          />
          <path d="M155 55C156 71 173 76 186 71C192 68 194 60 193 53L155 55Z" fill="#F6F2EA" />
          <motion.circle
            animate={{ cx: 167 + px * 0.85, cy: 61 + py * 0.85 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            r="6.2"
            fill="#0B0B0B"
          />
          <path d="M108 56L196 50" stroke="#0B0B0B" strokeWidth="4" strokeLinecap="round" />
          {active ? (
            <path
              d="M135 84C149 97 169 94 180 81C168 86 150 87 135 84Z"
              fill="#0B0B0B"
              stroke="#0B0B0B"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          ) : (
            <path d="M138 86C150 93 166 91 176 83" stroke="#0B0B0B" strokeWidth="3.4" strokeLinecap="round" />
          )}
        </motion.g>

        {/* Marcador negro apuntando hacia el óvalo rojo */}
        <motion.g
          transform="rotate(42 64 88)"
          animate={
            prefersReduced
              ? undefined
              : active
                ? { x: -9, y: py * 0.7, rotate: 36 }
                : { x: [0, -4, 0], rotate: 42 }
          }
          transition={
            active
              ? { type: 'spring', stiffness: 280, damping: 18 }
              : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{ originX: '64px', originY: '88px' }}
        >
          <rect x="46" y="42" width="24" height="72" rx="6" fill="#181818" stroke="#F6F2EA" strokeWidth="1.5" />
          <line x1="46" y1="100" x2="70" y2="100" stroke="#F6F2EA" strokeWidth="1.5" />
          <polygon points="50,114 66,114 62,128 54,128" fill="#FF1A17" />
        </motion.g>

        {/* Zapatillas blancas mínimas sobre línea inferior */}
        <path d="M108 156C112 141 138 141 142 156H108Z" stroke="#F6F2EA" strokeWidth="2.2" fill="#0B0B0B" />
        <path d="M114 152H136" stroke="#F6F2EA" strokeWidth="2" />
        <path d="M170 156C174 141 200 141 204 156H170Z" stroke="#F6F2EA" strokeWidth="2.2" fill="#0B0B0B" />
        <path d="M176 152H198" stroke="#F6F2EA" strokeWidth="2" />
      </motion.svg>
    );
  }

  const isSmiling = pose === 'smiling';

  return (
    <motion.svg
      viewBox="0 0 340 270"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={alt}
      className={`select-none ${className}`}
      initial={prefersReduced ? false : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* CAPA 1: Piernas y tenis apoyados en el borde de la fachada */}
      <g>
        {/* Pierna izquierda extendida */}
        <path
          d="M126 168L92 224"
          stroke="#111111"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Tenis izquierdo */}
        <path
          d="M66 232C70 212 96 208 110 220L113 236H64Z"
          fill="#111111"
          stroke="#F6F2EA"
          strokeWidth="2.2"
        />
        <path
          d="M67 232C71 221 82 219 90 225L88 235H66Z"
          fill="#F6F2EA"
        />
        <path d="M63 238H114" stroke="#F6F2EA" strokeWidth="3.5" strokeLinecap="round" />

        {/* Pierna derecha flexionada */}
        <path
          d="M176 166L194 194L174 224"
          stroke="#111111"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Tenis derecho */}
        <path
          d="M164 232C168 212 194 208 212 220L215 236H162Z"
          fill="#111111"
          stroke="#F6F2EA"
          strokeWidth="2.2"
        />
        <path
          d="M192 232C195 221 205 220 211 226L213 235H192Z"
          fill="#F6F2EA"
        />
        <path d="M161 238H216" stroke="#F6F2EA" strokeWidth="3.5" strokeLinecap="round" />
      </g>

      {/* CAPA 2: Cuerpo brochazo rojo (#FF1A17) con cola seca */}
      <motion.g
        transform="rotate(-12 155 128)"
        animate={prefersReduced ? undefined : isSmiling ? { y: [0, -5, 0] } : { y: [0, -2.5, 0] }}
        transition={{ duration: isSmiling ? 0.5 : 2.8, repeat: isSmiling ? 1 : Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M52 104L226 75C236 74 242 84 238 98L222 152C217 166 205 174 188 174L60 169L74 155L32 152L58 139L22 132L52 120L26 111L64 104Z"
          fill="#FF1A17"
        />
        {/* Cerdas secas del pincel */}
        <path
          d="M8 122L48 117M14 134L54 131M10 146L46 144M24 158L62 155M30 107L64 104"
          stroke="#FF1A17"
          strokeWidth="3.6"
          strokeLinecap="round"
        />

        {/* CAPA 3: Ojos, pupilas móviles y párpados animados */}
        <g>
          {/* Ojo izquierdo */}
          <path
            d="M126 105C126 125 147 132 162 126C170 123 173 113 171 103L126 105Z"
            fill="#F6F2EA"
          />
          <motion.circle
            animate={{ cx: 152 + px, cy: 112 + py }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            r="7.5"
            fill="#0B0B0B"
          />
          {/* Párpado izquierdo */}
          <motion.rect
            x="124"
            y="99"
            width="50"
            height="32"
            rx="4"
            fill="#FF1A17"
            initial={false}
            animate={{ scaleY: blinking ? 1 : 0 }}
            transition={{ duration: 0.08 }}
            style={{ originY: 0 }}
          />

          {/* Ojo derecho */}
          <path
            d="M174 102C175 122 195 129 211 123C219 120 221 110 219 100L174 102Z"
            fill="#F6F2EA"
          />
          <motion.circle
            animate={{ cx: 197 + px, cy: 109 + py }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            r="7.5"
            fill="#0B0B0B"
          />
          {/* Párpado derecho */}
          <motion.rect
            x="172"
            y="96"
            width="50"
            height="32"
            rx="4"
            fill="#FF1A17"
            initial={false}
            animate={{ scaleY: blinking ? 1 : 0 }}
            transition={{ duration: 0.08 }}
            style={{ originY: 0 }}
          />

          {/* Ceja superior recta inclinada fiel a 04-tachon.webp */}
          <path
            d="M120 104L224 96"
            stroke="#0B0B0B"
            strokeWidth="4.8"
            strokeLinecap="round"
          />
        </g>

        {/* CAPA 4: Boca — sonrisa asimétrica o sonrisa amplia al completar */}
        {isSmiling ? (
          <motion.path
            d="M148 139C164 156 192 152 204 134C190 141 168 142 148 139Z"
            fill="#0B0B0B"
            stroke="#0B0B0B"
            strokeWidth="2.5"
            strokeLinejoin="round"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.2 }}
          />
        ) : (
          <path
            d="M153 141C168 150 189 147 199 135"
            stroke="#0B0B0B"
            strokeWidth="4"
            strokeLinecap="round"
          />
        )}
      </motion.g>

      {/* CAPA 5: Brazos, agarre de dedos y marcador gigante ofreciendo el mango */}
      <motion.g
        animate={
          prefersReduced
            ? undefined
            : pose === 'offering'
              ? { rotate: [0, -3.5, 0], x: [0, -4, 0] }
              : { rotate: 0, x: 0 }
        }
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '235px', originY: '130px' }}
      >
        {/* Brazo trasero hacia agarre superior del marcador */}
        <path
          d="M214 114C228 112 240 105 248 96"
          stroke="#111111"
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Cuerpo del marcador gigante negro con punta roja */}
        <g transform="rotate(-22 254 140)">
          <rect
            x="232"
            y="44"
            width="42"
            height="148"
            rx="12"
            fill="#141414"
            stroke="#F6F2EA"
            strokeWidth="1.6"
          />
          <rect x="235" y="176" width="36" height="14" rx="2" fill="#1E1E1E" />
          <line x1="232" y1="172" x2="274" y2="172" stroke="#F6F2EA" strokeWidth="1.6" />
          {/* Punta biselada roja */}
          <polygon points="241,192 265,192 261,218 245,212" fill="#FF1A17" />
        </g>

        {/* Brazo delantero + dedos agarrando el marcador */}
        <path
          d="M196 142C214 144 228 140 242 134"
          stroke="#111111"
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Dedos superiores abrazando el mango */}
        <g fill="#111111" stroke="#F6F2EA" strokeWidth="1.6">
          <rect x="249" y="84" width="16" height="8" rx="4" />
          <rect x="252" y="93" width="16" height="8" rx="4" />
          <rect x="254" y="102" width="14" height="8" rx="4" />
          {/* Dedos inferiores */}
          <rect x="234" y="124" width="17" height="8.5" rx="4" />
          <rect x="237" y="133" width="17" height="8.5" rx="4" />
          <rect x="240" y="142" width="15" height="8" rx="4" />
        </g>
      </motion.g>
    </motion.svg>
  );
};
