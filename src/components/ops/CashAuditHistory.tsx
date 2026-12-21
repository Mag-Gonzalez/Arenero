import { useMemo, useState } from 'react'
import { ArrowRight, Check, MessageSquareText } from 'lucide-react'
import { TRANSFER_MARK_COLOR } from '../../features/registry/config'
import type { CashAudit } from '../../features/registry/types'
import {
  AUDIT_STATUS_LABEL,
  formatAuditDateTime,
  formatCurrency,
  formatDayKeyLabel,
} from '../../features/registry/utils'
import { CastleFlag, GoldenSparkle } from './BrandMotifs'

type AuditScope = 'all' | 'today' | 'previous'

type CashAuditHistoryProps = {
  audits: CashAudit[]
  todayKey: string
  freshAuditId?: string | null
}

const formatSignedDiff = (difference: number) => {
  if (difference === 0) return formatCurrency(0)
  const sign = difference > 0 ? '+' : '-'
  return `${sign}${formatCurrency(Math.abs(difference))}`
}

export function CashAuditHistory({
  audits,
  todayKey,
  freshAuditId = null,
}: CashAuditHistoryProps) {
  const [scope, setScope] = useState<AuditScope>('all')
  const [selectedDay, setSelectedDay] = useState<string>('all')

  const uniqueDays = useMemo(
    () => Array.from(new Set(audits.map((item) => item.day))).sort((a, b) => b.localeCompare(a)),
    [audits],
  )

  const counts = useMemo(
    () => ({
      all: audits.length,
      today: audits.filter((item) => item.day === todayKey).length,
      previous: audits.filter((item) => item.day !== todayKey).length,
    }),
    [audits, todayKey],
  )

  const visible = useMemo(
    () =>
      audits.filter((audit) => {
        if (scope === 'today' && audit.day !== todayKey) return false
        if (scope === 'previous' && audit.day === todayKey) return false
        if (selectedDay !== 'all' && audit.day !== selectedDay) return false
        return true
      }),
    [audits, scope, selectedDay, todayKey],
  )

  return (
    <section className="ak-sheet overflow-hidden" aria-label="Historial de arqueos">
      <div className="flex flex-col gap-2.5 border-b-2 border-[#eed9ae] bg-gradient-to-r from-[#fff8e6] to-[#fef1d4] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-1.5">
            <GoldenSparkle className="size-4" />
            <h2 className="font-brand text-base font-semibold text-body">
              Historial de arqueos y cambios de turno
            </h2>
          </div>
          <p className="mt-0.5 text-xs font-semibold text-muted">
            Cada arqueo conserva los valores exactos del momento en que fue confirmado.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1" role="group" aria-label="Filtro de arqueos">
            {(
              [
                { id: 'all', label: 'Todos', count: counts.all },
                { id: 'today', label: 'Hoy', count: counts.today },
                { id: 'previous', label: 'Anteriores', count: counts.previous },
              ] as const
            ).map((item) => {
              const active = scope === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setScope(item.id)
                    setSelectedDay('all')
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                    active
                      ? 'ak-btn-cocoa text-white'
                      : 'text-muted hover:bg-[#fae8c0] hover:text-body'
                  }`}
                  aria-pressed={active}
                >
                  <span>{item.label}</span>
                  <span className="tabular text-[11px] opacity-85">{item.count}</span>
                </button>
              )
            })}
          </div>

          {uniqueDays.length > 1 && (
            <select
              value={selectedDay}
              onChange={(event) => setSelectedDay(event.target.value)}
              aria-label="Filtrar por fecha"
              className="rounded-full border-2 border-[#e6c88c] bg-[#fffdf8] px-3 py-1 text-xs font-bold text-body outline-none focus:border-brand"
            >
              <option value="all">Todas las fechas</option>
              {uniqueDays.map((day) => (
                <option key={day} value={day}>
                  {formatDayKeyLabel(day)}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {visible.length > 0 ? (
        <div className="divide-y divide-[#f0e2c5]">
          {visible.map((audit) => {
            const isFresh = audit.id === freshAuditId
            return (
              <article
                key={audit.id}
                data-testid="audit-history-item"
                className={`p-4 transition-colors hover:bg-[#fffaf0] ${
                  isFresh ? 'ak-row-fresh' : 'bg-[#fffdf7]'
                }`}
              >
                {/* Encabezado del arqueo */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-brand tabular rounded-full border border-[#e7ca91] bg-[#fff7e4] px-2.5 py-0.5 font-semibold text-body">
                      {formatAuditDateTime(audit.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-bold text-body">
                      <span className="text-muted">Entrega:</span>
                      <span>{audit.deliveredBy}</span>
                      <ArrowRight className="size-3.5 text-brand" aria-hidden="true" />
                      <span className="text-muted">Recibe:</span>
                      <span>{audit.receivedBy}</span>
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${
                      audit.status === 'balanced'
                        ? 'border-success/35 bg-success-soft text-success'
                        : audit.status === 'shortage'
                          ? 'border-danger/35 bg-danger-soft text-danger'
                          : 'border-[#e8b43c] bg-warning-soft text-warning'
                    }`}
                  >
                    {audit.status === 'balanced' && (
                      <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                    )}
                    {audit.status === 'shortage' && <CastleFlag className="size-3" />}
                    {audit.status === 'surplus' && <GoldenSparkle className="size-3.5" />}
                    <span>{AUDIT_STATUS_LABEL[audit.status]}</span>
                    <span className="font-brand tabular">
                      {formatSignedDiff(audit.difference)}
                    </span>
                  </span>
                </div>

                {/* Detalle congelado del corte */}
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4 xl:grid-cols-9">
                  <div className="rounded-xl border border-[#f0e0bf] bg-[#fffaf0] px-2.5 py-1.5">
                    <span className="block text-[10px] font-bold text-muted uppercase">Niños</span>
                    <span className="font-brand tabular text-sm font-semibold text-body">
                      {audit.totalChildren}
                    </span>
                  </div>

                  <div className="rounded-xl border border-[#eed76b] bg-[#fffce6] px-2.5 py-1.5">
                    <span className="block text-[10px] font-bold text-body uppercase">
                      20 min
                    </span>
                    <span className="font-brand tabular text-sm font-semibold text-body">
                      {audit.yellowCount}
                    </span>
                  </div>

                  <div className="rounded-xl border border-[#f2a8ce] bg-[#fff2f8] px-2.5 py-1.5">
                    <span className="block text-[10px] font-bold text-body uppercase">
                      40 min
                    </span>
                    <span className="font-brand tabular text-sm font-semibold text-body">
                      {audit.pinkCount}
                    </span>
                  </div>

                  <div className="rounded-xl border border-[#f0e0bf] bg-[#fffdf8] px-2.5 py-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-body uppercase">
                      <span
                        className="h-2.5 w-[3px] rounded-full"
                        style={{ backgroundColor: TRANSFER_MARK_COLOR }}
                        aria-hidden="true"
                      />
                      Pagos QR
                    </span>
                    <span className="font-brand tabular block text-sm font-semibold text-body">
                      {audit.qrPaymentsCount}
                    </span>
                  </div>

                  <div className="rounded-xl border border-[#f0e0bf] bg-[#fffdf8] px-2.5 py-1.5">
                    <span className="block text-[10px] font-bold text-muted uppercase">
                      Efectivo
                    </span>
                    <span className="tabular font-extrabold text-body">
                      {formatCurrency(audit.cashTotal)}
                    </span>
                  </div>

                  <div className="rounded-xl border border-[#f0e0bf] bg-[#fffdf8] px-2.5 py-1.5">
                    <span className="block text-[10px] font-bold text-muted uppercase">QR</span>
                    <span className="tabular font-extrabold text-body">
                      {formatCurrency(audit.transferTotal)}
                    </span>
                  </div>

                  <div className="rounded-xl border border-[#f0e0bf] bg-[#fffdf8] px-2.5 py-1.5">
                    <span className="block text-[10px] font-bold text-muted uppercase">
                      Recaudado
                    </span>
                    <span className="tabular font-extrabold text-brand">
                      {formatCurrency(audit.collectedTotal)}
                    </span>
                  </div>

                  <div className="rounded-xl border border-[#f0e0bf] bg-[#fffdf8] px-2.5 py-1.5">
                    <span className="block text-[10px] font-bold text-muted uppercase">
                      Base / Esp.
                    </span>
                    <span className="tabular font-extrabold text-body">
                      {formatCurrency(audit.expectedCashInBox)}
                    </span>
                    <span className="tabular block text-[10px] font-semibold text-muted">
                      Base {formatCurrency(audit.cashBase)}
                    </span>
                  </div>

                  <div className="rounded-xl border border-[#e6c47a] bg-[#fff6dd] px-2.5 py-1.5">
                    <span className="block text-[10px] font-bold text-body uppercase">
                      Contado
                    </span>
                    <span className="font-brand tabular text-sm font-bold text-body">
                      {formatCurrency(audit.countedCash)}
                    </span>
                    {audit.pendingTotal > 0 && (
                      <span className="tabular block text-[10px] font-semibold text-warning">
                        Pend. {formatCurrency(audit.pendingTotal)}
                      </span>
                    )}
                  </div>
                </div>

                {audit.notes && (
                  <p className="mt-2.5 inline-flex items-start gap-1.5 rounded-xl border border-[#efe0bf] bg-[#fff9ec] px-3 py-1.5 text-xs font-semibold text-muted">
                    <MessageSquareText
                      className="mt-0.5 size-3.5 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span>{audit.notes}</span>
                  </p>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
          <img
            src="/images/arenero-castle.png"
            alt=""
            className="h-28 w-auto select-none object-contain drop-shadow-[0_6px_12px_rgba(128,74,20,0.16)]"
          />
          <p className="font-brand text-base font-semibold text-body">
            Aún no hay arqueos registrados
          </p>
          <p className="max-w-sm text-xs font-semibold text-muted">
            Cuando confirmes un arqueo de caja al cambiar de turno, quedará guardado aquí con sus
            totales exactos.
          </p>
        </div>
      )}
    </section>
  )
}

