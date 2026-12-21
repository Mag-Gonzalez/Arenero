import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import type { ChildRecord, PayableMethod } from '../../features/registry/types'
import { formatCurrency } from '../../features/registry/utils'
import { GoldenSparkle } from './BrandMotifs'
import { ChildNameMark } from './ChildNameMark'
import { PaymentMethodPicker } from './PaymentMethodPicker'

type PaymentModalProps = {
  record: ChildRecord
  amount: number
  onClose: () => void
  onConfirm: (method: PayableMethod) => void
}

export function PaymentModal({ record, amount, onClose, onConfirm }: PaymentModalProps) {
  const [method, setMethod] = useState<PayableMethod | ''>('')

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
        aria-labelledby="payment-modal-title"
        className="ak-sheet nb-fade-in w-full max-w-md overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 border-b-2 border-[#eed9ae] bg-gradient-to-r from-[#fff8e6] to-[#fef1d4] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <img
              src="/images/arenero-bucket.png"
              alt=""
              className="h-9 w-auto shrink-0 select-none object-contain"
            />
            <div>
              <p className="inline-flex items-center gap-1 text-[11px] font-extrabold text-brand uppercase">
                <GoldenSparkle className="size-3" />
                Cobro del registro
              </p>
              <h2 id="payment-modal-title" className="font-brand text-lg font-semibold text-body">
                Registrar pago
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-8 place-items-center rounded-full border border-[#e3c284] bg-[#fffdf8] text-muted transition-colors hover:bg-[#fff2d4] hover:text-body"
            aria-label="Cerrar registro de pago"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between gap-4 rounded-2xl border-2 border-[#eed9ae] bg-[#fff8e8] px-4 py-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-muted">Niño</p>
              <div className="mt-1">
                <ChildNameMark record={record} />
              </div>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[11px] font-bold text-muted">Saldo por cobrar</p>
              <p className="font-brand tabular mt-0.5 text-xl font-bold text-body">
                {formatCurrency(amount)}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-xs font-extrabold text-body">Método de pago</p>
            <p className="mt-0.5 text-[11px] font-semibold text-muted">
              Efectivo o transferencia QR verificada manualmente.
            </p>
            <div className="mt-2.5">
              <PaymentMethodPicker
                value={method}
                onChange={setMethod}
                name="payment-modal-method"
              />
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
              disabled={!method}
              onClick={() => method && onConfirm(method)}
              className="ak-btn-primary font-brand rounded-full px-5 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45"
            >
              Confirmar pago
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
