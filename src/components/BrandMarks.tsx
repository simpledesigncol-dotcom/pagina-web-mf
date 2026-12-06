import React from 'react';

interface LogoProps {
  className?: string;
  inkColor?: string;
  slashColor?: string;
}

/**
 * Logotipo oficial MALA FAMA:
 * - Conserva siempre su peso 700 original, proporción y el trazado oficial de pincel seco
 *   atravesando MALA sin alterar la forma gráfica aprobada del logo.
 * - Incluye aria-label accesible y oculta nodos internos redundantes para lectores de pantalla.
 */
export const MalaFamaLogo: React.FC<LogoProps> = ({
  className = 'w-24 h-auto',
  inkColor = '#F6F2EA',
  slashColor = '#FF1A17',
}) => {
  return (
    <svg
      viewBox="0 0 440 205"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="MALA FAMA — Agencia creativa en Bogotá"
      className={className}
    >
      <g aria-hidden="true">
        {/* M A L A */}
        <text
          x="220"
          y="90"
          textAnchor="middle"
          fill={inkColor}
          style={{
            fontFamily: '"Inter", -apple-system, sans-serif',
            fontWeight: 700,
            fontSize: '96px',
            letterSpacing: '-0.055em',
          }}
        >
          MALA
        </text>

        {/* F A M A */}
        <text
          x="220"
          y="180"
          textAnchor="middle"
          fill={inkColor}
          style={{
            fontFamily: '"Inter", -apple-system, sans-serif',
            fontWeight: 700,
            fontSize: '96px',
            letterSpacing: '-0.055em',
          }}
        >
          FAMA
        </text>

        {/* Brochazo oficial de MALA FAMA */}
        <g>
          <path
            d="M16 74C108 56 232 41 392 27L426 24L412 37C300 49 162 67 28 91L8 84L16 74Z"
            fill={slashColor}
          />
          <path
            d="M4 80L64 68M12 89L114 73M278 36L432 19M316 44L422 33M92 59L236 43"
            stroke={slashColor}
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <circle cx="431" cy="25" r="2.2" fill={slashColor} />
          <circle cx="418" cy="39" r="1.7" fill={slashColor} />
          <circle cx="15" cy="95" r="2.1" fill={slashColor} />
        </g>
      </g>
    </svg>
  );
};

/**
 * Caligrafía roja "Ráyalo." protagonista sobre la fachada al ofrecer el marcador.
 */
export const RayaloGraffiti: React.FC<{ className?: string }> = ({
  className = 'w-48 sm:w-56 h-auto',
}) => (
  <svg
    viewBox="0 0 280 96"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Ráyalo."
    className={className}
  >
    <g aria-hidden="true">
      <text
        x="14"
        y="56"
        fill="#FF1A17"
        transform="rotate(-4.5 14 56)"
        style={{
          fontFamily: '"Inter", -apple-system, sans-serif',
          fontWeight: 600,
          fontStyle: 'italic',
          fontSize: '54px',
          letterSpacing: '-0.035em',
        }}
      >
        Ráyalo.
      </text>
      <path
        d="M12 75C78 65 160 57 248 56L264 59C192 64 102 72 22 83L12 75Z"
        fill="#FF1A17"
      />
      <path
        d="M8 82L76 74M178 61L268 55"
        stroke="#FF1A17"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </g>
  </svg>
);
