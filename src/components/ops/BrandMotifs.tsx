/**
 * Motivos gráficos permanentes derivados de la pieza original de Arenero Kids:
 * - Destellos dorados de 4 puntas (✦)
 * - Rayos solares dorados (╲ — ╱)
 * - Banderín rojo de torre de castillo de arena
 */

export function GoldenSparkle({
  className = 'size-4',
  animated = false,
}: {
  className?: string
  animated?: boolean
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} ${animated ? 'ak-sparkle-float' : ''}`}
      aria-hidden="true"
    >
      <path
        d="M12 2.2C13 7.6 16.4 11 21.8 12C16.4 13 13 16.4 12 21.8C11 16.4 7.6 13 2.2 12C7.6 11 11 7.6 12 2.2Z"
        fill="#FFE055"
        stroke="#DF991D"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function SunburstRays({
  side = 'left',
  className = 'h-6 w-5',
}: {
  side?: 'left' | 'right'
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 22 28"
      className={`${className} ${side === 'right' ? '-scale-x-100' : ''}`}
      aria-hidden="true"
    >
      <path
        d="M19 5L5 2M18 14H2.5M19 23L5 26"
        stroke="#F2B42D"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function CastleFlag({
  className = 'size-3.5',
  animated = false,
}: {
  className?: string
  animated?: boolean
}) {
  return (
    <svg
      viewBox="0 0 18 18"
      className={`${className} ${animated ? 'ak-flag-wave' : ''}`}
      aria-hidden="true"
    >
      <path d="M4 2.5V16" stroke="#7A431D" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M4.8 3.2L15.2 6.4L4.8 10.2Z"
        fill="#E03131"
        stroke="#B41E1E"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

