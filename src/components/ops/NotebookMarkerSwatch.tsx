import { TRANSFER_MARK_COLOR } from '../../features/registry/config'
import type { ChildRecord } from '../../features/registry/types'
import {
  getPaymentState,
  hasTransferPayment,
  isPinkService,
  isYellowService,
  PAYMENT_STATE_LABEL,
} from '../../features/registry/utils'

type NotebookMarkerSwatchProps = {
  record: ChildRecord
  animateEntry?: boolean
  animatePay?: boolean
  animateQr?: boolean
}

export function NotebookMarkerSwatch({
  record,
  animateEntry = false,
  animatePay = false,
  animateQr = false,
}: NotebookMarkerSwatchProps) {
  const paymentState = getPaymentState(record)
  const hasQr = hasTransferPayment(record)
  const isYellow = isYellowService(record)
  const isPink = isPinkService(record)

  const fillColor = isYellow ? '#FFDC00' : isPink ? '#FF65B3' : record.color
  const fillOpacity = isYellow ? 0.88 : isPink ? 0.52 : 0.45
  const edgeOpacity = isYellow ? 0.42 : isPink ? 0.34 : 0.25

  const methodHint =
    paymentState === 'pending'
      ? PAYMENT_STATE_LABEL.pending
      : paymentState === 'partial'
        ? hasQr
          ? 'Parcial · QR'
          : 'Parcial'
        : hasQr
          ? 'Pagado · QR'
          : record.payments?.some((p) => p.method === 'cash')
            ? 'Pagado · Efectivo'
            : 'Pagado'

  const checkDrawClass = animateEntry
    ? 'ak-pen-draw-delayed'
    : animatePay
      ? 'ak-pen-draw-now'
      : ''

  const qrDrawClass = animateEntry
    ? 'ak-qr-draw-delayed'
    : animateQr
      ? 'ak-qr-draw-now'
      : ''

  return (
    <div className="flex flex-col items-start">
      <div className="flex items-center gap-1.5">
        {/* Trazo orgánico de marcador amarillo o rosado con punto o chulo encima */}
        <div
          className="relative h-[28px] w-[86px] shrink-0 select-none"
          title={`${record.colorName} (${record.contractedMinutes} min) · ${methodHint}`}
        >
          {/* Resaltado estilo marcador de punta biselada */}
          <svg
            viewBox="0 0 88 28"
            className={`h-full w-full overflow-visible ${animateEntry ? 'ak-marker-draw' : ''}`}
            aria-hidden="true"
          >
            <path
              d="M5.5 6.8 C21 5.1, 46 6.4, 83.2 5.4 L79.8 22.4 C56 23.6, 28 21.8, 2.4 23.1 Z"
              fill={fillColor}
              fillOpacity={fillOpacity}
            />
            <path
              d="M7.5 11.2 C28 9.9, 54 11.1, 80.5 10.2 L78.8 18.8 C54 19.6, 26 18.5, 4.8 19.3 Z"
              fill={fillColor}
              fillOpacity={edgeOpacity}
            />
          </svg>

          {/* Símbolo de pago dibujado a mano sobre el resaltado */}
          <svg
            viewBox="0 0 88 28"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            role="img"
            aria-label={methodHint}
          >
            {paymentState === 'paid' ? (
              <path
                d="M32 14.8 C35.2 17.8, 37.8 20.6, 40.2 22.6 C45.4 15.8, 52.2 8.8, 60.4 3.8"
                fill="none"
                stroke="#23120B"
                strokeWidth="3.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                className={checkDrawClass}
              />
            ) : (
              <g className={animateEntry ? 'ak-dot-enter' : ''}>
                <circle cx="44" cy="14.5" r="4.6" fill="#23120B" />
                {paymentState === 'partial' && (
                  <circle
                    cx="44"
                    cy="14.5"
                    r="7.4"
                    fill="none"
                    stroke="#B85D00"
                    strokeWidth="1.9"
                    strokeDasharray="2.8 2.2"
                  />
                )}
              </g>
            )}
          </svg>
        </div>

        {/* Marca azul manual adicional cuando existe transferencia QR confirmada */}
        <div
          className="flex h-[26px] w-[14px] shrink-0 items-center justify-center"
          title={hasQr ? 'Transferencia QR confirmada' : undefined}
        >
          {hasQr && (
            <svg
              viewBox="0 0 14 26"
              className="h-[24px] w-[12px] overflow-visible"
              role="img"
              aria-label="Transferencia QR confirmada"
            >
              <path
                d="M8.6 2.4 C7.2 8.8, 6.2 16.5, 5.2 23.6"
                fill="none"
                stroke={TRANSFER_MARK_COLOR}
                strokeWidth="4.1"
                strokeLinecap="round"
                pathLength={1}
                className={qrDrawClass}
              />
            </svg>
          )}
        </div>
      </div>

      <span className="pl-1 text-[10.5px] font-bold leading-tight text-muted">
        {methodHint}
      </span>
    </div>
  )
}

