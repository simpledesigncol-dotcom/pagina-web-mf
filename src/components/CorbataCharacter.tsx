import React from 'react';
import { motion } from 'framer-motion';

export type CorbataPose = 'floating' | 'stamping' | 'peeking';

interface CorbataCharacterProps {
  pose?: CorbataPose;
  className?: string;
  alt?: string;
}

/**
 * <CorbataCharacter />
 * Personaje sello gris burócrata idéntico a los mockups oscuros:
 * forma flotante gris (#A3A3A3 / #8C8C8C), rizo arriba, corbata negra,
 * ojos pesados blancos y sello negro con base de goma roja (#E11B1B).
 */
export const CorbataCharacter: React.FC<CorbataCharacterProps> = ({
  pose = 'floating',
  className = 'w-44 h-auto',
  alt = 'Personaje sello gris de MALA FAMA',
}) => {
  const isStamping = pose === 'stamping';
  const isPeeking = pose === 'peeking';

  return (
    <motion.svg
      viewBox="0 0 280 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={alt}
      className={`select-none ${className}`}
      initial={false}
      animate={
        isStamping
          ? { y: [0, 10, -2, 0] }
          : { y: [0, -7, 0] }
      }
      transition={{
        duration: isStamping ? 0.5 : 3.1,
        repeat: isStamping ? 0 : Infinity,
        ease: 'easeInOut',
      }}
    >
      {/* Rizo superior estilo antena */}
      <path
        d="M126 64C122 36 146 14 166 26C178 34 164 50 150 42C136 34 138 14 164 12"
        stroke="#9CA3AF"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Cuerpo gris suave con volumen editorial */}
      <path
        d="M36 118C30 92 60 66 112 64C162 62 198 84 196 116C194 146 164 158 124 158C88 158 42 146 36 118Z"
        fill="#9CA3AF"
      />

      {/* Ojos pesados */}
      <path
        d="M74 102C75 119 92 125 108 119C115 116 117 107 116 100L74 102Z"
        fill="#F5F5F5"
      />
      <circle cx="96" cy="107" r="6" fill="#0A0A0A" />

      <path
        d="M120 100C121 117 139 123 155 117C162 114 164 105 162 98L120 100Z"
        fill="#F5F5F5"
      />
      <circle cx="141" cy="105" r="6" fill="#0A0A0A" />

      <path
        d="M70 101L117 99M119 98L165 96"
        stroke="#0A0A0A"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Corbata negra */}
      <polygon points="111,124 121,124 118,131 114,131" fill="#0A0A0A" />
      <polygon points="114,131 118,131 124,158 116,168 108,158" fill="#0A0A0A" />

      {/* Brazo y sello con base roja #E11B1B */}
      {isStamping ? (
        <g>
          <path
            d="M188 118C208 116 218 124 224 134"
            stroke="#9CA3AF"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <circle cx="226" cy="128" r="10" fill="#181818" />
          <path d="M220 136H232L236 150H216Z" fill="#181818" />
          <rect x="200" y="150" width="52" height="10" rx="2" fill="#181818" />
          <rect x="202" y="160" width="48" height="6" rx="1" fill="#E11B1B" />
          {/* Líneas de golpe */}
          <path
            d="M258 142L272 136M260 154L274 154M256 165L268 172"
            stroke="#E11B1B"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g transform={isPeeking ? 'translate(-8, 10)' : 'translate(0, 0)'}>
          <path
            d="M184 118C204 112 214 96 220 84"
            stroke="#9CA3AF"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <g transform="rotate(14 224 84)">
            <circle cx="224" cy="64" r="10" fill="#181818" />
            <path d="M218 72H230L234 86H214Z" fill="#181818" />
            <rect x="198" y="86" width="52" height="10" rx="2" fill="#181818" />
            <rect x="200" y="96" width="48" height="6" rx="1" fill="#E11B1B" />
          </g>
          <path
            d="M254 68L268 62M256 80L270 81"
            stroke="#E11B1B"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      )}
    </motion.svg>
  );
};
