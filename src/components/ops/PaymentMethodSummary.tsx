import { PAYMENT_METHOD_LABEL, TRANSFER_MARK_COLOR } from '../../features/registry/config'
import type { ChildRecord } from '../../features/registry/types'
import { formatCurrency, formatDateTime } from '../../features/registry/utils'

type PaymentMethodSummaryProps = {
  record: ChildRecord
  detailed?: boolean
}

export function PaymentMethodSummary({ record, detailed = false }: PaymentMethodSummaryProps) {
  if (!record.payments?.length) {
    return <span className="text-xs font-semibold text-muted/60">—</span>
  }

  return (
    <div className="flex flex-col gap-0.5">
      {record.payments.map((payment) => {
        const label = PAYMENT_METHOD_LABEL[payment.method]
        const detail = `${label} · ${formatCurrency(payment.amount)} · ${formatDateTime(payment.paidAt)}`
        const isQr = payment.method === 'transfer'
        const isUnspecified = payment.method === 'unspecified'

        return (
          <span
            key={payment.id}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              isUnspecified ? 'text-warning' : 'text-body'
            }`}
            title={detail}
          >
            {isQr && (
              <span
                className="h-3 w-[3.5px] shrink-0 rounded-full"
                style={{ backgroundColor: TRANSFER_MARK_COLOR }}
                aria-hidden="true"
              />
            )}
            <span className="truncate">{detailed ? detail : label}</span>
          </span>
        )
      })}
    </div>
  )
}
