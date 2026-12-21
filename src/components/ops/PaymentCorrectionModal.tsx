import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { PAYMENT_METHOD_LABEL, TRANSFER_MARK_COLOR } from '../../features/registry/config'
import type { ChildRecord, PayableMethod } from '../../features/registry/types'
import { formatCurrency, formatDateTime } from '../../features/registry/utils'
import { GoldenSparkle } from './BrandMotifs'
import { ChildNameMark } from './ChildNameMark'
import { PaymentMethodPicker } from './PaymentMethodPicker'

type PaymentCorrectionModalProps = {
  record: ChildRecord
  onClose: () => void
  onConfirm: (paymentId: string, method: PayableMethod) => void
}

export function PaymentCorrectionModal({
  record,
  onClose,
  onConfirm,
}: PaymentCorrectionModalProps) {
  const payments = record.payments ?? []
  const [paymentId, setPaymentId] = useState(payments[0]?.id ?? '')
  const [method, setMethod] = useState<PayableMethod | ''>('')

  const selected = payments.find((payment) => payment.id === paymentId) ?? payments[0]
  const unchanged = !method || method === selected?.method

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#3d1f14]/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="correction-modal-title"
        className="ak-sheet nb-fade-in w-full max-w-md overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 border-b-2 border-[#eed9ae] bg-gradient-to-r from-[#fff8e6] to-[#fef1d4] px-5 py-3.5">
          <div>
            <p className="inline-flex items-center gap-1 text-[11px] font-extrabold text-brand uppercase">
              <GoldenSparkle className="size-3" />
              Corrección de pago
            </p>
            <h2 id="correction-modal-title" className="font-brand text-lg font-semibold text-body">
              Corregir método registrado
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-8 place-items-center rounded-full border border-[#e3c284] bg-[#fffdf8] text-muted transition-colors hover:bg-[#fff2d4] hover:text-body"
            aria-label="Cerrar corrección"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5">
          <ChildNameMark record={record} />
          <p className="mt-1.5 text-xs font-semibold text-muted">
            Selecciona el pago a corregir. El valor y la hora se mantendrán intactos.
          </p>

          <fieldset className="mt-3.5 space-y-1.5">
            <legend className="text-xs font-extrabold text-body">Pagos registrados</legend>
            {payments.map((payment) => {
              const active = payment.id === selected?.id
              return (
                <label
                  key={payment.id}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 px-3 py-2 text-xs transition-colors ${
                    active
                      ? 'border-brand bg-brand-soft'
                      : 'border-[#e8cea0] bg-[#fffdf8] hover:bg-[#fff6e0]'
                  }`}
                >
                  <input
                    type="radio"
                    name="correction-payment"
                    checked={active}
                    onChange={() => {
                      setPaymentId(payment.id)
                      setMethod('')
                    }}
                    className="sr-only"
                  />
                  <span className="inline-flex items-center gap-1.5 font-extrabold text-body">
                    {payment.method === 'transfer' && (
                      <span
                        className="h-3 w-[3.5px] rounded-full"
                        style={{ backgroundColor: TRANSFER_MARK_COLOR }}
                        aria-hidden="true"
                      />
                    )}
                    {PAYMENT_METHOD_LABEL[payment.method]}
                  </span>
                  <span className="tabular font-semibold text-muted">
                    {formatCurrency(payment.amount)} · {formatDateTime(payment.paidAt)}
                  </span>
                </label>
              )
            })}
          </fieldset>

          <div className="mt-4">
            <p className="text-xs font-extrabold text-body">Nuevo método</p>
            <div className="mt-2">
              <PaymentMethodPicker value={method} onChange={setMethod} name="correction-method" />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-end gap-2 border-t border-[#f0e0bf] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="ak-btn-sand rounded-full px-4 py-2 text-xs font-bold text-muted hover:text-body"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={unchanged || !selected}
              onClick={() => selected && method && onConfirm(selected.id, method)}
              className="ak-btn-primary font-brand rounded-full px-5 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45"
            >
              Confirmar corrección
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
