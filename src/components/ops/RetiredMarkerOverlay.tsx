import type { ChildRecord } from '../../features/registry/types'
import { isPinkService, isYellowService } from '../../features/registry/utils'

type RetiredMarkerOverlayProps = {
  record: ChildRecord
  animate?: boolean
}

/**
 * Resaltado completo tipo marcador físico para niños retirados.
 * Cubre toda la card con tinta amarilla (20 min) o rosada (40 min).
 * La tinta queda detrás del contenido para mantener legibilidad.
 */
export function RetiredMarkerOverlay({
  record,
  animate = false,
}: RetiredMarkerOverlayProps) {
  const isYellow = isYellowService(record)
  const isPink = isPinkService(record)

  // Salvaguarda: nunca usar azul para el resaltado de salida (azul = solo QR)
  const rawColor = record.color.toUpperCase()
  const ink = isYellow
    ? '#FFDC00'
    : isPink
      ? '#FF65B3'
      : rawColor === '#2563EB' || rawColor === '#145CE6'
        ? '#FFDC00'
        : record.color

  // Amarillo es naturalmente más luminoso; rosado necesita un poco más de cuerpo.
  const baseOpacity = isYellow ? 0.42 : isPink ? 0.34 : 0.34
  const midOpacity = isYellow ? 0.22 : isPink ? 0.18 : 0.18
  const edgeOpacity = isYellow ? 0.30 : isPink ? 0.24 : 0.24
  const streakOpacity = isYellow ? 0.16 : isPink ? 0.13 : 0.13

  return (
    <div
      data-testid="retired-marker-stroke"
      data-marker-color={ink}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit] ${
        animate ? 'ak-retire-highlight-reveal' : ''
      }`}
    >
      {/* Cuerpo de tinta: trazos orgánicos superpuestos que cubren toda la card */}
      <svg
        viewBox="0 0 1000 220"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full mix-blend-multiply"
      >
        {/* Pasada principal (bordes irregulares arriba/abajo, como punta biselada) */}
        <path
          d="M-6 14 C70 8, 170 20, 290 11 C430 2, 560 19, 700 10 C820 3, 930 18, 1006 9 L1008 208 C930 214, 810 201, 690 210 C560 219, 420 202, 280 211 C170 218, 70 204,-8 212 Z"
          fill={ink}
          fillOpacity={baseOpacity}
        />
        {/* Segunda pasada (ligeramente desplazada, simula repaso del resaltador) */}
        <path
          d="M-4 24 C90 30, 210 18, 340 27 C470 35, 610 18, 740 28 C860 36, 950 22, 1006 28 L1004 198 C940 192, 820 206, 690 196 C560 186, 430 205, 300 194 C170 184, 80 200,-6 192 Z"
          fill={ink}
          fillOpacity={midOpacity}
        />
        {/* Franja superior con más carga de tinta */}
        <path
          d="M-2 10 C120 5, 260 17, 420 9 C590 1, 760 18, 900 10 C950 7, 985 12, 1005 8 L1006 52 C950 58, 860 46, 740 54 C600 63, 440 46, 300 56 C170 65, 70 50,-4 58 Z"
          fill={ink}
          fillOpacity={edgeOpacity}
        />
        {/* Franja inferior con variación de presión */}
        <path
          d="M-4 168 C110 176, 250 162, 390 172 C540 183, 700 162, 840 172 C920 177, 970 168, 1006 174 L1004 214 C940 218, 820 206, 680 214 C540 222, 390 206, 250 214 C130 220, 60 208,-6 216 Z"
          fill={ink}
          fillOpacity={streakOpacity}
        />
        {/* Vetas internas (variación de intensidad de tinta) */}
        <path
          d="M18 74 C160 68, 320 80, 500 72 C660 65, 820 78, 985 70 L984 92 C820 98, 660 86, 500 94 C330 101, 170 88, 16 96 Z"
          fill={ink}
          fillOpacity={streakOpacity}
        />
        <path
          d="M10 128 C180 122, 360 136, 540 126 C700 118, 860 132, 992 124 L990 146 C850 152, 700 140, 530 148 C350 156, 180 142, 8 150 Z"
          fill={ink}
          fillOpacity={isYellow ? 0.1 : 0.08}
        />
      </svg>

      {/* Textura sutil de fibra/tinta para que no se vea como fondo plano */}
      <div className="ak-highlighter-texture absolute inset-0" />
    </div>
  )
}

