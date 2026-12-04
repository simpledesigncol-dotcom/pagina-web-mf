import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type CorbataPose = 'peeking' | 'stamping';

interface CorbataCharacterProps {
  pose?: CorbataPose;
  className?: string;
  alt?: string;
}

/**
 * <CorbataCharacter />
 * Fidelidad a corbata-sellando.png y 02-escenas.png arriba-izquierda:
 * Interviene EXCLUSIVAMENTE en la escena corporativa al hacer clic en «Ver plan mensual».
 * Forma flotante gris, rizo superior, ojos pesados con párpados animables, corbata negra
 * y sello negro con goma roja que golpea para soltar el símbolo «°».
 */
export const CorbataCharacter: React.FC<CorbataCharacterProps> = ({
  pose = 'peeking',
  className = 'w-44 h-auto',
  alt = 'Nube corporativa con sello',
}) => {
  const prefersReduced = useReducedMotion();
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    let id: number;
    const loop = () => {
      id = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => {
          setBlinking(false);
          loop();
        }, 120);
      }, 3100 + Math.random() * 2000);
    };
    loop();
    return () => window.clearTimeout(id);
  }, [prefersReduced]);

  const isStamping = pose === 'stamping';

  return (
    <motion.svg
      viewBox="0 0 280 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={alt}
      className={`select-none ${className}`}
      initial={prefersReduced ? false : { opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: isStamping ? [0, 8, 0] : [0, -5, 0] }}
      transition={
        prefersReduced
          ? { duration: 0.01 }
          : {
              duration: isStamping ? 0.35 : 3.2,
              repeat: isStamping ? 0 : Infinity,
              ease: 'easeInOut',
            }
      }
    >
      {/* Rizo superior estilo humo */}
      <path
        d="M126 64C122 36 146 14 166 26C178 34 164 50 150 42C136 34 138 14 164 12"
        stroke="#8C8C8C"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Cuerpo nube gris orgánico */}
      <path
        d="M34 120C28 94 58 66 112 64C164 62 200 84 198 116C196 146 164 159 124 158C86 157 40 146 34 120Z"
        fill="#8C8C8C"
      />

      {/* Ojos pesados blanco cálido + párpados */}
      <path
        d="M72 102C73 119 90 125 106 119C113 116 115 107 114 100L72 102Z"
        fill="#F6F2EA"
      />
      <circle cx="94" cy="107" r="6" fill="#0B0B0B" />
      <motion.rect
        x="70"
        y="97"
        width="46"
        height="27"
        fill="#8C8C8C"
        initial={false}
        animate={{ scaleY: blinking ? 1 : 0 }}
        transition={{ duration: 0.08 }}
        style={{ originY: 0 }}
      />

      <path
        d="M120 100C121 117 139 123 155 117C162 114 164 105 162 98L120 100Z"
        fill="#F6F2EA"
      />
      <circle cx="141" cy="105" r="6" fill="#0B0B0B" />
      <motion.rect
        x="118"
        y="95"
        width="46"
        height="27"
        fill="#8C8C8C"
        initial={false}
        animate={{ scaleY: blinking ? 1 : 0 }}
        transition={{ duration: 0.08 }}
        style={{ originY: 0 }}
      />

      {/* Cejas planas inclinadas */}
      <path
        d="M68 101L115 99M118 98L165 96"
        stroke="#0B0B0B"
        strokeWidth="3.8"
        strokeLinecap="round"
      />

      {/* Corbata negra */}
      <polygon points="110,124 120,124 117,131 113,131" fill="#0B0B0B" />
      <polygon points="113,131 117,131 123,157 115,167 107,157" fill="#0B0B0B" />

      {/* Brazo y sello con base roja #FF1A17 */}
      <motion.g
        initial={false}
        animate={isStamping ? { y: [0, 22, 6] } : { y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      >
        <path
          d="M188 118C208 114 218 110 226 102"
          stroke="#8C8C8C"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <g transform="rotate(14 226 94)">
          <circle cx="226" cy="72" r="10" fill="#181818" />
          <path d="M220 80H232L236 94H216Z" fill="#181818" />
          <rect x="200" y="94" width="52" height="10" rx="2" fill="#181818" />
          <rect x="202" y="104" width="48" height="6" rx="1" fill="#FF1A17" />
        </g>
        {isStamping && (
          <path
            d="M256 84L270 78M258 96L272 97M254 108L266 115"
            stroke="#FF1A17"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}
      </motion.g>
    </motion.svg>
  );
};
