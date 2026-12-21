import type { CSSProperties } from 'react'
import { TRANSFER_MARK_COLOR } from '../../features/registry/config'
import type { ChildRecord } from '../../features/registry/types'
import { hasTransferPayment } from '../../features/registry/utils'

type ChildNameMarkProps = {
  record: ChildRecord
  showQrMark?: boolean
  reserveMarkSpace?: boolean
  size?: 'sm' | 'md'
}

export function ChildNameMark({
  record,
  showQrMark = true,
  reserveMarkSpace = false,
  size = 'md',
}: ChildNameMarkProps) {
  const retired = Boolean(record.endedAt)
  const hasQr = showQrMark && hasTransferPayment(record)
  const normalizedColor = record.color.toUpperCase()
  const isYellow = record.optionId === 'amarillo' || normalizedColor === '#FFDC00'
  const isPink = record.optionId === 'rosado' || normalizedColor === '#FF65B3'

  const markerClass = isYellow
    ? 'nb-marker-yellow'
    : isPink
      ? 'nb-marker-pink'
      : ''

  const customStyle: CSSProperties | undefined =
    !isYellow && !isPink
      ? {
          backgroundColor: `${record.color}${retired ? '1a' : '30'}`,
          boxShadow: `inset 0 -1.5px 0 ${record.color}${retired ? '55' : '99'}`,
        }
      : undefined

  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      {(hasQr || reserveMarkSpace) && (
        <span
          className={`h-4 w-[3.5px] shrink-0 rounded-full transition-opacity ${
            hasQr ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ backgroundColor: hasQr ? TRANSFER_MARK_COLOR : 'transparent' }}
          title={hasQr ? 'Transferencia QR confirmada' : undefined}
          aria-label={hasQr ? 'Transferencia QR confirmada' : undefined}
          aria-hidden={!hasQr}
        />
      )}
      <span
        className={`nb-marker truncate font-bold ${
          size === 'sm' ? 'text-[13px]' : 'text-[14px]'
        } ${markerClass} ${
          retired
            ? 'nb-marker-retired text-[#8b6a56] line-through decoration-[1.75px] decoration-[#8b6a56]/85'
            : 'text-body'
        }`}
        style={customStyle}
        title={`${record.name} · ${record.colorName} (${record.contractedMinutes} min)${
          hasQr ? ' · Transferencia QR' : ''
        }${retired ? ' · Retirado' : ''}`}
      >
        {record.name}
      </span>
    </span>
  )
}
