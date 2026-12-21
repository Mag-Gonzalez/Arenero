import { Banknote, QrCode } from 'lucide-react'
import { PAYMENT_METHOD_LABEL, TRANSFER_MARK_COLOR } from '../../features/registry/config'
import type { PayableMethod } from '../../features/registry/types'

type PaymentMethodPickerProps = {
  value: PayableMethod | ''
  onChange: (method: PayableMethod) => void
  name?: string
  compact?: boolean
}

const OPTIONS = [
  { id: 'cash' as const, icon: Banknote },
  { id: 'transfer' as const, icon: QrCode },
]

export function PaymentMethodPicker({
  value,
  onChange,
  name = 'payment-method',
  compact = false,
}: PaymentMethodPickerProps) {
  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-2 gap-2">
        {OPTIONS.map(({ id, icon: Icon }) => {
          const selected = value === id
          const isQr = id === 'transfer'

          return (
            <label
              key={id}
              className={`relative flex cursor-pointer items-center gap-2 rounded-xl border-2 transition-all ${
                compact ? 'px-2.5 py-2 text-xs' : 'px-3 py-2.5 text-sm'
              } ${
                selected
                  ? 'ak-choice-pop border-brand bg-[#fff5e2] font-extrabold text-body shadow-[0_2px_0_rgba(242,107,29,0.28)]'
                  : 'border-[#e8cea0] bg-[#fffdf8] font-bold text-muted hover:border-[#dab266] hover:bg-[#fff6e0] hover:text-body'
              }`}
            >
              <input
                type="radio"
                name={name}
                value={id}
                checked={selected}
                onChange={() => onChange(id)}
                className="sr-only"
              />
              {isQr && (
                <span
                  className="h-4 w-[3.5px] shrink-0 rounded-full"
                  style={{ backgroundColor: TRANSFER_MARK_COLOR }}
                  aria-hidden="true"
                />
              )}
              <Icon
                className={`shrink-0 ${compact ? 'size-3.5' : 'size-4'} text-body`}
                aria-hidden="true"
              />
              <span className="truncate">{PAYMENT_METHOD_LABEL[id]}</span>
            </label>
          )
        })}
      </div>
      {value === 'transfer' && (
        <p className="nb-fade-in flex items-center gap-1.5 text-[11px] font-semibold text-muted">
          <span
            className="h-2.5 w-[3px] shrink-0 rounded-full"
            style={{ backgroundColor: TRANSFER_MARK_COLOR }}
            aria-hidden="true"
          />
          Verificación manual del comprobante. Se marcará en azul en el cuaderno.
        </p>
      )}
    </div>
  )
}
