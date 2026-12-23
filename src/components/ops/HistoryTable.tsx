import { useMemo, useState } from 'react'
import { RotateCcw, Search, X } from 'lucide-react'
import { TRANSFER_MARK_COLOR } from '../../features/registry/config'
import type { ChildRecord } from '../../features/registry/types'
import {
  formatCurrency,
  formatTime,
  getAdditionalMinutes,
  getCashTotal,
  getCollected,
  getPaymentState,
  getPayments,
  getPending,
  getPendingAmount,
  getTimeState,
  getTransferTotal,
  STATE_LABEL,
} from '../../features/registry/utils'
import { GoldenSparkle, SunburstRays } from './BrandMotifs'
import { ChildNameMark } from './ChildNameMark'
import { PaymentMethodSummary } from './PaymentMethodSummary'
import { PaymentStatusBadge } from './PaymentStatusBadge'
import { RowActions } from './RowActions'

type HistoryFilter = 'all' | 'cash' | 'transfer' | 'pending' | 'retired'

const HISTORY_FILTERS: { id: HistoryFilter; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'cash', label: 'Efectivo' },
  { id: 'transfer', label: 'Transferencia QR' },
  { id: 'pending', label: 'Pendientes' },
  { id: 'retired', label: 'Retirados' },
]

type HistoryTableProps = {
  records: ChildRecord[]
  now: number
  onExtend: (id: string, minutes: number) => void
  onRetire: (id: string) => void
  onPay: (record: ChildRecord) => void
  onCorrect: (record: ChildRecord) => void
  onConfirmAdaptation?: (id: string) => void
  onCancelAdaptation?: (id: string) => void
  onRetryNotification?: (id: string) => void
  onReset: () => void
}

export function HistoryTable({
  records,
  now,
  onExtend,
  onRetire,
  onPay,
  onCorrect,
  onConfirmAdaptation,
  onCancelAdaptation,
  onRetryNotification,
  onReset,
}: HistoryTableProps) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<HistoryFilter>('all')

  const retired = records.filter((record) => record.endedAt || record.cancelledAt).length
  const active = records.length - retired
  const extraMinutes = records.reduce(
    (total, record) => total + getAdditionalMinutes(record, now),
    0,
  )

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('es')
    return records.filter((record) => {
      if (normalized && !record.name.toLocaleLowerCase('es').includes(normalized)) {
        return false
      }
      if (filter === 'cash') {
        return getPayments(record).some((payment) => payment.method === 'cash')
      }
      if (filter === 'transfer') {
        return getPayments(record).some((payment) => payment.method === 'transfer')
      }
      if (filter === 'pending') {
        return getPendingAmount(record) > 0
      }
      if (filter === 'retired') {
        return Boolean(record.endedAt || record.cancelledAt)
      }
      return true
    })
  }, [records, query, filter])

  return (
    <section className="ak-sheet overflow-hidden">
      <div className="flex flex-col gap-3 border-b-2 border-[#eed9ae] bg-gradient-to-r from-[#fff8e6] to-[#fef1d4] px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/images/arenero-castle.png"
            alt=""
            className="hidden h-12 w-auto shrink-0 select-none object-contain drop-shadow-[0_3px_6px_rgba(125,68,16,0.18)] sm:block"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <GoldenSparkle className="size-4" />
              <h1 className="font-brand text-lg font-semibold tracking-tight text-body">
                Historial de la jornada
              </h1>
            </div>
            <p className="mt-0.5 text-xs font-semibold text-muted">
              Ingresos, salidas, ampliaciones y balance separado por método de pago.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex flex-wrap items-center gap-1"
            role="group"
            aria-label="Filtros del historial"
          >
            {HISTORY_FILTERS.map((item) => {
              const selected = filter === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                    selected
                      ? 'ak-btn-cocoa text-white'
                      : 'text-muted hover:bg-[#fae8c0] hover:text-body'
                  }`}
                  aria-pressed={selected}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          <label className="flex items-center gap-1.5 rounded-full border-2 border-[#e6c88c] bg-[#fffdf8] px-3 py-1 focus-within:border-brand focus-within:bg-white">
            <Search className="size-3.5 text-muted" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar niñ@..."
              className="w-36 bg-transparent text-xs font-semibold text-body outline-none placeholder:text-muted/70"
              aria-label="Buscar en historial"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-muted hover:text-body"
                aria-label="Limpiar busqueda"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </label>

          <button
            type="button"
            onClick={() => {
              if (window.confirm('¿Reiniciar los datos de demostración de la jornada?')) onReset()
            }}
            className="ak-btn-sand inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-muted hover:text-body"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Reiniciar demo</span>
          </button>
        </div>
      </div>

      {/* Balance cálido de la jornada */}
      <div className="flex flex-col divide-y divide-[#f0e0bf] border-b-2 border-[#eed9ae] bg-[#fffaf0] xl:flex-row xl:items-center xl:justify-between xl:divide-y-0">
        <div className="grid grid-cols-2 divide-y divide-[#f0e0bf] sm:grid-cols-5 sm:divide-x sm:divide-y-0">
          <div className="px-4 py-2.5">
            <p className="text-[11px] font-bold text-muted uppercase">Registrados</p>
            <p className="font-brand tabular mt-0.5 text-lg font-semibold text-body">
              {records.length}
            </p>
          </div>
          <div className="px-4 py-2.5">
            <p className="text-[11px] font-bold text-muted uppercase">En arena</p>
            <p className="font-brand tabular mt-0.5 text-lg font-semibold text-body">{active}</p>
          </div>
          <div className="px-4 py-2.5">
            <p className="text-[11px] font-bold text-muted uppercase">Retirados</p>
            <p className="font-brand tabular mt-0.5 text-lg font-semibold text-muted">{retired}</p>
          </div>
          <div className="px-4 py-2.5">
            <p className="text-[11px] font-bold text-muted uppercase">Tiempo extra</p>
            <p className="font-brand tabular mt-0.5 text-lg font-semibold text-body">
              +{extraMinutes} min
            </p>
          </div>
          <div className="px-4 py-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-muted uppercase">
              <span className="size-2 rounded-full bg-body" aria-hidden="true" />
              Por cobrar
            </p>
            <p className="font-brand tabular mt-0.5 text-lg font-semibold text-warning">
              {formatCurrency(getPending(records))}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 bg-gradient-to-r from-[#fff8e7] to-[#feefd0] px-4 py-2.5 xl:border-l xl:border-[#edd7aa]">
          <div className="flex items-center gap-1.5">
            <SunburstRays side="left" className="hidden h-5 w-4 sm:block" />
            <div className="ak-gold-ribbon flex items-center gap-2 rounded-full px-3.5 py-1 text-white">
              <span className="text-[11px] font-bold text-[#fff3d1] uppercase">Recibido</span>
              <span className="font-brand tabular text-base font-bold">
                {formatCurrency(getCollected(records))}
              </span>
            </div>
            <SunburstRays side="right" className="hidden h-5 w-4 sm:block" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e6cb93] bg-[#fffdf7] px-2.5 py-1 text-xs font-semibold text-muted">
            <span>Efectivo</span>
            <span className="tabular font-extrabold text-body">
              {formatCurrency(getCashTotal(records))}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e6cb93] bg-[#fffdf7] px-2.5 py-1 text-xs font-semibold text-muted">
            <span
              className="h-3 w-[3.5px] rounded-full"
              style={{ backgroundColor: TRANSFER_MARK_COLOR }}
              aria-hidden="true"
            />
            <span>Transferencia QR</span>
            <span className="tabular font-extrabold text-body">
              {formatCurrency(getTransferTotal(records))}
            </span>
          </span>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#ecd7ad] bg-[#fff9ec] text-[11px] font-extrabold tracking-wide text-muted uppercase">
                <th className="py-2 pr-2 pl-6">Nombre</th>
                <th className="px-2.5 py-2">Tiempo</th>
                <th className="px-2.5 py-2">Ingreso</th>
                <th className="px-2.5 py-2">Salida prog.</th>
                <th className="px-2.5 py-2">Salida real</th>
                <th className="px-2.5 py-2">Extra</th>
                <th className="px-2.5 py-2">Valor</th>
                <th className="px-2.5 py-2">Pago</th>
                <th className="px-2.5 py-2">Detalle de método</th>
                <th className="py-2 pr-4 pl-2 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((record) => {
                const state = getTimeState(record, now)
                const pending = getPendingAmount(record)
                const extra = getAdditionalMinutes(record, now)
                const paymentState = getPaymentState(record)

                return (
                  <tr
                    key={record.id}
                    className={`border-b border-[#f0e2c5] transition-colors last:border-b-0 ${
                      record.endedAt
                        ? 'bg-[#faf1dd]/55 hover:bg-[#f7e9cb]/75'
                        : 'bg-[#fffdf7] hover:bg-[#fff7e4]'
                    }`}
                  >
                    <td className="py-2.5 pr-2 pl-3.5">
                      <div className="flex flex-col items-start gap-0.5">
                        <ChildNameMark record={record} reserveMarkSpace />
                        <span className="pl-3.5 text-[10.5px] font-semibold text-muted">
                          {record.cancelledAt ? 'Anulado' : record.adaptation?.status === 'pending' ? 'En adaptación' : STATE_LABEL[state]}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#edd9b2] bg-white/80 px-2 py-0.5 text-xs text-body">
                        <span
                          className="size-2 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: record.color }}
                          aria-hidden="true"
                        />
                        <span className="font-brand tabular font-semibold">
                          {record.contractedMinutes} min
                        </span>
                      </span>
                    </td>
                    <td className="tabular whitespace-nowrap px-2.5 py-2.5 text-xs font-semibold text-muted">
                      {formatTime(record.startedAt)}
                    </td>
                    <td className="tabular whitespace-nowrap px-2.5 py-2.5 text-xs font-semibold text-muted">
                      {formatTime(record.scheduledEndAt)}
                    </td>
                    <td className="tabular whitespace-nowrap px-2.5 py-2.5 text-xs font-semibold text-muted">
                      {record.endedAt ? formatTime(record.endedAt) : '—'}
                    </td>
                    <td
                      className={`tabular whitespace-nowrap px-2.5 py-2.5 text-xs ${
                        extra > 0 ? 'font-extrabold text-danger' : 'font-semibold text-muted/65'
                      }`}
                    >
                      {extra > 0 ? `+${extra} min` : '—'}
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-2.5">
                      <span className="tabular text-xs font-extrabold text-body">
                        {formatCurrency(record.amount)}
                      </span>
                      {pending > 0 && paymentState === 'partial' && (
                        <span className="tabular block text-[10.5px] font-bold text-warning">
                          Debe {formatCurrency(pending)}
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-2.5">
                      <PaymentStatusBadge state={paymentState} />
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-2.5">
                      <PaymentMethodSummary record={record} detailed />
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-4 pl-2 text-right">
                      <RowActions
                        record={record}
                        onExtend={onExtend}
                        onRetire={onRetire}
                        onPay={onPay}
                        onCorrect={onCorrect}
                        onConfirmAdaptation={onConfirmAdaptation}
                        onCancelAdaptation={onCancelAdaptation}
                        onRetryNotification={onRetryNotification}
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
          <img
            src="/images/arenero-castle.png"
            alt=""
            className="h-32 w-auto select-none object-contain drop-shadow-[0_6px_14px_rgba(125,68,16,0.16)]"
          />
          <p className="font-brand text-base font-semibold text-body">
            Sin registros coincidentes
          </p>
          <p className="text-xs font-semibold text-muted">
            Cambia el filtro o registra nuevos ingresos desde el cuaderno.
          </p>
        </div>
      )}
    </section>
  )
}
