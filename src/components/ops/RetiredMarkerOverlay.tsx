import type { ChildRecord } from '../../features/registry/types'
import { isPinkService, isYellowService } from '../../features/registry/utils'

type RetiredMarkerOverlayProps = {
  record: ChildRecord
  animate?: boolean
}

/**
 * Trazo horizontal orgánico de marcador físico para niños retirados.
 * Usa exclusivamente el color del tiempo contratado (amarillo 20 min o rosado 40 min).
 * Nunca utiliza azul (reservado exclusivamente para transferencia QR).
 */
export function RetiredMarkerOverlay({
  record,
  animate = false,
}: RetiredMarkerOverlayProps) {
  const isYellow = isYellowService(record)
  const isPink = isPinkService(record)

  // Salvaguarda: nunca usar azul para el trazo de salida
  const rawColor = record.color.toUpperCase()
  const strokeColor = isYellow
    ? '#FFDC00'
    : isPink
      ? '#FF65B3'
      : rawColor === '#2563EB' || rawColor === '#145CE6'
        ? '#FFDC00'
        : record.color

  const primaryOpacity = isYellow ? 0.42 : isPink ? 0.3 : 0.32
  const innerOpacity = isYellow ? 0.24 : isPink ? 0.18 : 0.18

  return (
    <div
      data-testid="retired-marker-stroke"
      data-marker-color={strokeColor}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 right-1.5 left-1.5 z-10 flex items-center overflow-hidden ${
        animate ? 'ak-retire-sweep' : ''
      }`}
    >
      <svg
        viewBox="0 0 1000 44"
        preserveAspectRatio="none"
        className="h-[24px] w-full mix-blend-multiply"
      >
        <path
          d="M4 13.5 C160 8.5, 340 14.5, 520 11 C710 7.5, 865 13.8, 996 10.5 L990 33.5 C830 36.8, 645 31.2, 460 34.5 C270 37.8, 125 32.4, 1.5 34.8 Z"
          fill={strokeColor}
          fillOpacity={primaryOpacity}
        />
        <path
          d="M14 18.5 C210 16, 430 19.5, 650 17 C810 15.2, 915 18.5, 988 17 L985 27.5 C790 29.5, 560 26.2, 330 28.5 C180 29.8, 82 27.5, 10 28.8 Z"
          fill={strokeColor}
          fillOpacity={innerOpacity}
        />
      </svg>
    </div>
  )
}

