import { Check } from 'lucide-react'
import type { PaymentState } from '../../features/registry/types'
import { PAYMENT_STATE_LABEL } from '../../features/registry/utils'

export function PaymentStatusBadge({ state }: { state: PaymentState }) {
  if (state === 'paid') {
    return (
      <span
        className="inline-flex items-center gap-1.5 text-xs font-bold text-body"
        title="Pago realizado"
      >
        <span
          className="ak-check-pop grid size-[18px] shrink-0 place-items-center rounded-full border border-success/30 bg-success-soft text-success"
          aria-hidden="true"
        >
          <Check className="size-3" strokeWidth={3} />
        </span>
        <span>{PAYMENT_STATE_LABEL[state]}</span>
      </span>
    )
  }

  if (state === 'partial') {
    return (
      <span
        className="inline-flex items-center gap-1.5 text-xs font-bold text-warning"
        title="Pago parcial con saldo pendiente"
      >
        <span
          className="size-2.5 shrink-0 rounded-full bg-body ring-2 ring-[#f3be3e]"
          aria-hidden="true"
        />
        <span>{PAYMENT_STATE_LABEL[state]}</span>
      </span>
    )
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-bold text-body"
      title="Pago pendiente"
    >
      <span className="size-2.5 shrink-0 rounded-full bg-body" aria-hidden="true" />
      <span>{PAYMENT_STATE_LABEL[state]}</span>
    </span>
  )
}
