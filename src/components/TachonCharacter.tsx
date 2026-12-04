import React from 'react';
import { motion } from 'framer-motion';

export type TachonPose = 'slashing' | 'offering' | 'lifting_corner' | 'observing';

interface TachonCharacterProps {
  pose?: TachonPose;
  className?: string;
  lookOffset?: { x: number; y: number };
  alt?: string;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * <TachonCharacter />
 * Personaje marcador rojo (#E11B1B) estilizado exactamente como en los mockups:
 * cuerpo de pincelada roja texturizada con puntas secas, ojos blancos/crema con pupila móvil,
 * brazos negros, tenis con puntera blanca y marcador negro grueso con punta roja.
 */
export const TachonCharacter: React.FC<TachonCharacterProps> = ({
  pose = 'slashing',
  className = 'w-56 h-auto',
  lookOffset = { x: 0, y: 0 },
  alt = 'Personaje marcador rojo de MALA FAMA',
}) => {
  const px = clamp(lookOffset.x, -1, 1) * 4.5;
  const py = clamp(lookOffset.y, -1, 1) * 3.5;

  const isLifting = pose === 'lifting_corner';
  const isSlashing = pose === 'slashing';

  return (
    <motion.svg
      viewBox="0 0 300 250"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={alt}
      className={`select-none ${className}`}
      initial={false}
      animate={
        isSlashing
          ? { x: [0, 3, 0], y: [0, -3, 0] }
          : isLifting
            ? { y: [0, -4, 0] }
            : { y: [0, -4, 0] }
      }
      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Piernas y tenis clásicos blanco/negro */}
      <g>
        <path
          d={isLifting ? 'M108 162L86 210' : 'M116 158L104 214'}
          stroke="#111111"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d={isLifting ? 'M60 214C66 198 86 196 98 206L100 220H60Z' : 'M78 218C84 202 104 200 116 210L118 224H78Z'}
          fill="#111111"
          stroke="#F5F5F5"
          strokeWidth="2"
        />
        <path
          d={isLifting ? 'M64 215C68 206 78 205 84 209L82 218H64Z' : 'M82 219C86 210 96 209 102 213L100 222H82Z'}
          fill="#F5F5F5"
        />

        <path
          d={isLifting ? 'M162 158L182 208' : 'M174 156L194 214'}
          stroke="#111111"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d={isLifting ? 'M176 214C182 198 202 196 216 206L218 220H176Z' : 'M186 218C192 202 212 200 226 210L228 224H186Z'}
          fill="#111111"
          stroke="#F5F5F5"
          strokeWidth="2"
        />
        <path
          d={isLifting ? 'M200 215C203 207 211 206 215 211L216 218H200Z' : 'M210 219C213 211 221 210 225 215L226 222H210Z'}
          fill="#F5F5F5"
        />
      </g>

      {/* Cuerpo brochazo rojo #E11B1B con cola seca */}
      <g transform={isLifting ? 'rotate(-10 140 120)' : 'rotate(-14 140 120)'}>
        <path
          d="M44 96L212 72C225 70 232 82 228 96L214 146C210 159 198 166 184 166L50 162L62 147L26 144L48 131L18 125L44 114L22 106L54 99Z"
          fill="#E11B1B"
        />
        <path
          d="M6 113L42 110M12 124L48 122M8 136L40 134M18 148L52 146M24 100L56 97"
          stroke="#E11B1B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Ojos limpios expresivos */}
        <path
          d="M112 102C112 119 130 126 144 121C152 118 154 109 153 101L112 102Z"
          fill="#F5F5F5"
        />
        <circle cx={136 + px} cy={109 + py} r="6.8" fill="#0A0A0A" />

        <path
          d="M155 100C156 117 174 124 189 118C197 115 199 106 197 97L155 100Z"
          fill="#F5F5F5"
        />
        <circle cx={176 + px} cy={107 + py} r="6.8" fill="#0A0A0A" />

        <path
          d="M107 101L202 95"
          stroke="#0A0A0A"
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        {/* Sonrisa asimétrica */}
        <path
          d="M142 135C156 143 174 140 184 130"
          stroke="#0A0A0A"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      </g>

      {/* Brazos y marcador gigante según pose */}
      {isLifting ? (
        <g>
          {/* Empujando el marcador hacia la esquina inferior derecha */}
          <path
            d="M178 124C196 130 208 138 214 148"
            stroke="#111111"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <g transform="rotate(-32 222 152)">
            <rect x="200" y="72" width="38" height="136" rx="10" fill="#181818" stroke="#F5F5F5" strokeWidth="1.5" />
            <line x1="200" y1="184" x2="238" y2="184" stroke="#E11B1B" strokeWidth="4" />
            <polygon points="209,208 229,208 224,228 214,228" fill="#E11B1B" />
          </g>
          <path
            d="M168 148C184 156 198 162 208 160"
            stroke="#111111"
            strokeWidth="10"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g>
          {/* Sosteniendo el marcador inclinado listo para tachar */}
          <path
            d="M84 136C66 134 56 124 44 114"
            stroke="#111111"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <g transform="rotate(24 226 118)">
            <rect x="208" y="42" width="38" height="142" rx="10" fill="#181818" stroke="#F5F5F5" strokeWidth="1.5" />
            <line x1="208" y1="158" x2="246" y2="158" stroke="#E11B1B" strokeWidth="4" />
            <polygon points="217,184 237,184 232,204 222,204" fill="#E11B1B" />
          </g>
          <path
            d="M188 126C202 126 212 120 218 112"
            stroke="#111111"
            strokeWidth="10"
            strokeLinecap="round"
          />
        </g>
      )}
    </motion.svg>
  );
};
