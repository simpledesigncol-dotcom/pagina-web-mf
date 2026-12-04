import React from 'react';

interface LogoProps {
  className?: string;
  inkColor?: string;
  slashColor?: string;
}

/**
 * Logotipo oficial MALA FAMA:
 * Sans-serif geométrica fuerte en blanco (#F5F5F5) atravesada por un brochazo
 * graffiti rojo intenso (#E11B1B) con cerdas secas y salpicadura fiel al mockup.
 */
export const MalaFamaLogo: React.FC<LogoProps> = ({
  className = 'w-24 h-auto',
  inkColor = '#F5F5F5',
  slashColor = '#E11B1B',
}) => {
  return (
    <svg
      viewBox="0 0 440 205"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="MALA FAMA"
      className={className}
    >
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

      {/* Brochazo graffiti rojo grueso y texturizado atravesando MALA */}
      <path
        d="M16 74C108 56 232 41 392 27L426 24L412 37C300 49 162 67 28 91L8 84L16 74Z"
        fill={slashColor}
      />
      {/* Cerdas secas en puntas e irregularidad de pincel */}
      <path
        d="M4 80L64 68M12 89L114 73M278 36L432 19M316 44L422 33M92 59L236 43"
        stroke={slashColor}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <circle cx="431" cy="25" r="2.2" fill={slashColor} />
      <circle cx="418" cy="39" r="1.7" fill={slashColor} />
      <circle cx="15" cy="95" r="2.1" fill={slashColor} />
    </svg>
  );
};

/**
 * Caligrafía graffiti roja "Ráyalo." idéntica a la lámina de referencia.
 */
export const RayaloGraffiti: React.FC<{ className?: string }> = ({
  className = 'w-32 h-auto',
}) => (
  <svg
    viewBox="0 0 220 82"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Ráyalo."
    className={className}
  >
    {/* Letra graffiti Ráyalo. hecha a pincel rojo */}
    <text
      x="16"
      y="48"
      fill="#E11B1B"
      transform="rotate(-7 16 48)"
      style={{
        fontFamily: '"Inter", -apple-system, sans-serif',
        fontWeight: 700,
        fontStyle: 'italic',
        fontSize: '40px',
        letterSpacing: '-0.03em',
      }}
    >
      Ráyalo.
    </text>
    {/* Trazo seco subrayado */}
    <path
      d="M14 66C66 56 128 48 188 47"
      stroke="#E11B1B"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
    <path
      d="M28 71C78 62 122 57 170 54"
      stroke="#E11B1B"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeOpacity="0.7"
    />
  </svg>
);
