import type { ChildRecord, TimeState } from '../../features/registry/types'
import {
  formatCurrency,
  formatRemaining,
  formatTime,
  getAdditionalMinutes,
  getPaymentState,
  getPendingAmount,
  getRemainingMs,
  STATE_LABEL,
} from '../../features/registry/utils'
import { CastleFlag } from './BrandMotifs'
import { ChildNameMark } from './ChildNameMark'
import { PaymentMethodSummary } from './PaymentMethodSummary'
import { PaymentStatusBadge } from './PaymentStatusBadge'
import { RowActions } from './RowActions'

type ChildRowProps = {
  record: ChildRecord
  state: TimeState
  now: number
  isFresh?: boolean
  onExtend: (id: string, minutes: number) => void
  onRetire: (id: string) => void
  onPay: (record: ChildRecord) => void
  onCorrect: (record: ChildRecord) => void
}

const ROW_TONE: Record<TimeState, string> = {
  available: 'bg-[#fffdf7] hover:bg-[#fff7e4]',
  soon: 'bg-[#fff7dc]/80 hover:bg-[#fff1c2]',
  expired: 'bg-[#ffefec]/85 hover:bg-[#ffe3de]',
  retired: 'bg-[#faf1dd]/55 hover:bg-[#f7e9cb]/75',
}

export function ChildRow({
  record,
  state,
  now,
  isFresh = false,
  onExtend,
  onRetire,
  onPay,
  onCorrect,
}: ChildRowProps) {
  const additional = getAdditionalMinutes(record, now)
  const remaining = formatRemaining(getRemainingMs(record, now))
  const pending = getPendingAmount(record)
  const paymentState = getPaymentState(record)

  return (
    <tr
      className={`border-b border-[#f0e2c5] transition-colors last:border-b-0 ${ROW_TONE[state]} ${
        isFresh ? 'ak-row-fresh' : ''
      }`}
    >
      <td className="max-w-[185px] py-2.5 pr-1 pl-2.5 2xl:max-w-[235px] 2xl:pl-3">
        <div className="flex flex-col items-start gap-0.5">
          <ChildNameMark record={record} reserveMarkSpace />
          {record.extensions > 0 && (
            <span className="pl-3.5 text-[10.5px] font-bold text-bucket">
              +{record.extensions} {record.extensions === 1 ? 'ampliación' : 'ampliaciones'}
            </span>
          )}
        </div>
      </td>

      <td className="whitespace-nowrap px-1.5 py-2.5 2xl:px-2.5">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#edd9b2] bg-white/80 px-1.5 py-0.5 text-[11.5px] text-body 2xl:px-2 2xl:text-xs">
          <span
            className="size-2 shrink-0 rounded-full border border-black/15"
            style={{ backgroundColor: record.color }}
            aria-hidden="true"
          />
          <span className="font-brand tabular font-semibold">{record.contractedMinutes} min</span>
        </span>
      </td>

      <td className="tabular whitespace-nowrap px-1.5 py-2.5 text-xs font-semibold text-muted 2xl:px-2.5">
        {formatTime(record.startedAt)}
      </td>

      <td className="tabular whitespace-nowrap px-1.5 py-2.5 text-xs font-semibold text-muted 2xl:px-2.5">
        <span title={record.endedAt ? `Salida real: ${formatTime(record.endedAt)}` : undefined}>
          {formatTime(record.scheduledEndAt)}
        </span>
      </td>

      <td className="whitespace-nowrap px-1.5 py-2.5 2xl:px-2.5">
        {state === 'expired' ? (
          <div className="ak-expired-beacon inline-flex items-center gap-1 rounded-full border border-danger/35 bg-danger-soft px-2 py-0.5">
            <CastleFlag className="size-3" animated />
            <span className="font-brand tabular text-xs font-semibold text-danger">
              {additional > 0 ? `+${additional} min` : '00:00'}
            </span>
            <span className="text-[10px] font-extrabold text-danger">Vencido</span>
          </div>
        ) : state === 'soon' ? (
          <div className="inline-flex items-center gap-1 rounded-full border border-[#e8b43c] bg-warning-soft px-2 py-0.5">
            <span className="font-brand tabular text-xs font-semibold text-warning">
              {remaining}
            </span>
            <span className="text-[10px] font-extrabold text-warning">Por vencer</span>
          </div>
        ) : state === 'retired' ? (
          <div className="flex flex-col leading-tight">
            <span className="text-xs font-bold text-muted">{STATE_LABEL[state]}</span>
            <span className="tabular text-[10.5px] font-semibold text-muted/80">
              {record.endedAt ? `Salió ${formatTime(record.endedAt)}` : '—'}
              {additional > 0 ? ` · +${additional}m` : ''}
            </span>
          </div>
        ) : (
          <div className="flex items-baseline gap-1">
            <span className="font-brand tabular text-[13.5px] font-semibold text-body">
              {remaining}
            </span>
            <span className="text-[10.5px] font-semibold text-muted">rest.</span>
          </div>
        )}
      </td>

      <td className="whitespace-nowrap px-1.5 py-2.5 2xl:px-2.5">
        <div className="flex flex-col leading-tight">
          <span
            className={`tabular text-xs font-extrabold ${
              state === 'retired' ? 'text-muted' : 'text-body'
            }`}
          >
            {formatCurrency(record.amount)}
          </span>
          {pending > 0 && paymentState === 'partial' && (
            <span className="tabular text-[10.5px] font-bold text-warning">
              Debe {formatCurrency(pending)}
            </span>
          )}
        </div>
      </td>

      <td className="whitespace-nowrap px-1.5 py-2.5 2xl:px-2.5">
        <PaymentStatusBadge state={paymentState} />
      </td>

      <td className="whitespace-nowrap px-1.5 py-2.5 2xl:px-2.5">
        <PaymentMethodSummary record={record} />
      </td>

      <td className="whitespace-nowrap py-2.5 pr-2.5 pl-1 text-right 2xl:pr-3.5">
        <RowActions
          record={record}
          onExtend={onExtend}
          onRetire={onRetire}
          onPay={onPay}
          onCorrect={onCorrect}
        />
      </td>
    </tr>
  )
}
