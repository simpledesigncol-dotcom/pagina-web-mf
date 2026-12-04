import React from 'react';

export interface NormalizedStroke {
  points: Array<{ x: number; y: number }>;
}

interface LogoProps {
  className?: string;
  inkColor?: string;
  slashColor?: string;
  visitorStrokes?: NormalizedStroke[];
}

function buildSvgPathFromNormalized(strokes: NormalizedStroke[]): string[] {
  // Mapeamos los trazos normalizados (0..1) exactamente sobre el área de "MALA" (y entre 26 y 92),
  // dejando "FAMA" (y: 112..182) limpia y legible.
  return strokes
    .filter((s) => s.points.length >= 2)
    .map((s) => {
      const mapped = s.points.map((pt) => {
        const x = 18 + pt.x * 404;
        const y = 32 + pt.y * 54;
        return `${x.toFixed(1)} ${y.toFixed(1)}`;
      });
      return `M ${mapped[0]} L ${mapped.slice(1).join(' L ')}`;
    });
}

/**
 * Logotipo oficial MALA FAMA:
 * Conserva su peso original (700) y proporción.
 * - Si recibe `visitorStrokes` (trazo manual del visitante al revelar desde la intro),
 *   acomoda ese trazo real sobre MALA y deja FAMA legible.
 * - Al saltar intro, en vista estática o en cabecera/pie, usa el brochazo rojo oficial.
 */
export const MalaFamaLogo: React.FC<LogoProps> = ({
  className = 'w-24 h-auto',
  inkColor = '#F6F2EA',
  slashColor = '#FF1A17',
  visitorStrokes,
}) => {
  const customPaths =
    visitorStrokes && visitorStrokes.length > 0
      ? buildSvgPathFromNormalized(visitorStrokes)
      : [];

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

      {customPaths.length > 0 ? (
        <g>
          {customPaths.map((d, idx) => (
            <path
              key={idx}
              d={d}
              stroke={slashColor}
              strokeWidth="18"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.96"
            />
          ))}
        </g>
      ) : (
        <g>
          {/* Brochazo oficial rojo (#FF1A17) atravesando MALA */}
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
      )}
    </svg>
  );
};

/**
 * Caligrafía roja "Ráyalo." sobre la fachada al ofrecer el marcador.
 */
export const RayaloGraffiti: React.FC<{ className?: string }> = ({
  className = 'w-28 h-auto',
}) => (
  <svg
    viewBox="0 0 210 74"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Ráyalo."
    className={className}
  >
    <text
      x="12"
      y="44"
      fill="#FF1A17"
      transform="rotate(-4 12 44)"
      style={{
        fontFamily: '"Inter", -apple-system, sans-serif',
        fontWeight: 500,
        fontStyle: 'italic',
        fontSize: '36px',
        letterSpacing: '-0.03em',
      }}
    >
      Ráyalo.
    </text>
    <path
      d="M14 58C64 52 122 46 176 45"
      stroke="#FF1A17"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
  </svg>
);
