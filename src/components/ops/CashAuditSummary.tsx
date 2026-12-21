import { useState } from 'react'
import { Calendar, Check, Clock3, Pencil, RotateCcw, X } from 'lucide-react'
import { DEFAULT_CASH_BASE, TRANSFER_MARK_COLOR } from '../../features/registry/config'
import type { CashAuditSnapshot } from '../../features/registry/types'
import { formatClock, formatCurrency, formatDateLabel } from '../../features/registry/utils'
import { GoldenSparkle, SunburstRays } from './BrandMotifs'

type CashAuditSummaryProps = {
  now: number
  snapshot: CashAuditSnapshot
  onUpdateBase: (amount: number) => void
  onResetBase: () => void
}

export function CashAuditSummary({
  now,
  snapshot,
  onUpdateBase,
  onResetBase,
}: CashAuditSummaryProps) {
  const [editingBase, setEditingBase] = useState(false)
  const [baseDraft, setBaseDraft] = useState(String(snapshot.cashBase))

  const startEditBase = () => {
    setBaseDraft(String(snapshot.cashBase))
    setEditingBase(true)
  }

  const saveBase = () => {
    const parsed = Number(baseDraft)
    if (!Number.isFinite(parsed) || parsed < 0) return
    onUpdateBase(parsed)
    setEditingBase(false)
  }

  return (
    <section className="ak-sheet overflow-hidden" aria-label="Estado económico de la jornada">
      {/* Cabecera con fecha y hora exacta del corte */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b-2 border-[#eed9ae] bg-gradient-to-r from-[#fff8e6] to-[#fef1d4] px-4 py-3">
        <div className="flex items-center gap-3">
          <img
            src="/images/arenero-castle.png"
            alt=""
            className="hidden h-11 w-auto shrink-0 select-none object-contain drop-shadow-[0_3px_6px_rgba(125,68,16,0.18)] sm:block"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <GoldenSparkle className="size-4" />
              <h1 className="font-brand text-lg font-semibold leading-tight text-body">
                Arqueo de caja
              </h1>
            </div>
            <p className="mt-0.5 text-xs font-semibold text-muted">
              Corte económico en vivo para entrega de turno
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-[#e6c580] bg-[#fffdf7] px-3 py-1 text-xs shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
          <span className="inline-flex items-center gap-1 font-bold text-body">
            <Calendar className="size-3.5 text-brand" aria-hidden="true" />
            <span className="tabular">{formatDateLabel(now)}</span>
          </span>
          <span className="h-3.5 w-px bg-[#ead2a1]" aria-hidden="true" />
          <span className="font-brand tabular inline-flex items-center gap-1 font-semibold text-muted">
            <Clock3 className="size-3.5 text-gold" aria-hidden="true" />
            {formatClock(new Date(now))}
          </span>
        </div>
      </div>

      {/* Conteo de servicios vs pagos QR */}
      <div className="border-b-2 border-[#f0e0bf] px-4 py-3.5">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-2xl border-2 border-[#eedab2] bg-[#fffaf0] px-3 py-2.5">
            <p className="text-[10.5px] font-extrabold tracking-wide text-muted uppercase">
              Niños registrados
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span
                data-testid="audit-total-children"
                className="font-brand tabular text-2xl font-bold leading-none text-body"
              >
                {snapshot.totalChildren}
              </span>
              <span className="text-[11px] font-semibold text-muted">jornada</span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border-2 border-[#e3c620] bg-[#fffbe0] px-3 py-2.5">
            <span
              className="absolute inset-x-0 top-0 h-1.5"
              style={{ backgroundColor: '#FFDC00' }}
              aria-hidden="true"
            />
            <p className="text-[10.5px] font-extrabold tracking-wide text-body uppercase">
              Amarillos · 20 min
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span
                data-testid="audit-yellow-count"
                className="font-brand tabular text-2xl font-bold leading-none text-body"
              >
                {snapshot.yellowCount}
              </span>
              <span className="text-[11px] font-semibold text-muted">servicios</span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border-2 border-[#ea7cb4] bg-[#fff1f8] px-3 py-2.5">
            <span
              className="absolute inset-x-0 top-0 h-1.5"
              style={{ backgroundColor: '#FF65B3' }}
              aria-hidden="true"
            />
            <p className="text-[10.5px] font-extrabold tracking-wide text-body uppercase">
              Rosados · 40 min
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span
                data-testid="audit-pink-count"
                className="font-brand tabular text-2xl font-bold leading-none text-body"
              >
                {snapshot.pinkCount}
              </span>
              <span className="text-[11px] font-semibold text-muted">servicios</span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border-2 border-[#eedab2] bg-[#fffdf8] px-3 py-2.5">
            <span
              className="absolute inset-y-2.5 left-2 w-[4px] rounded-full"
              style={{ backgroundColor: TRANSFER_MARK_COLOR }}
              aria-hidden="true"
            />
            <p className="pl-2.5 text-[10.5px] font-extrabold tracking-wide text-body uppercase">
              Pagos por QR
            </p>
            <div className="mt-1 flex items-baseline gap-1.5 pl-2.5">
              <span
                data-testid="audit-qr-count"
                className="font-brand tabular text-2xl font-bold leading-none text-body"
              >
                {snapshot.qrPaymentsCount}
              </span>
              <span className="text-[11px] font-semibold text-muted">pagos</span>
            </div>
          </div>
        </div>

        <p className="mt-2 text-[11px] font-semibold text-muted">
          Incluye niños activos y retirados del día. Los servicios amarillos y rosados son
          independientes del método con el que se pagaron (un servicio puede tener pago en QR o
          adicionales).
        </p>
      </div>

      {/* Desglose financiero: Ventas vs. Efectivo físico en caja */}
      <div className="grid gap-3.5 p-4 md:grid-cols-2">
        {/* Columna 1: Ingresos de la jornada */}
        <div className="flex flex-col justify-between rounded-2xl border-2 border-[#eed9ae] bg-[#fffaf0] p-3.5">
          <div>
            <p className="text-[11px] font-extrabold tracking-wide text-muted uppercase">
              Ingresos de la jornada
            </p>

            <dl className="mt-2.5 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="font-bold text-muted">Efectivo recibido</dt>
                <dd
                  data-testid="audit-cash-total"
                  className="font-brand tabular text-[15px] font-semibold text-body"
                >
                  {formatCurrency(snapshot.cashTotal)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-1.5 font-bold text-muted">
                  <span
                    className="h-3 w-[3.5px] rounded-full"
                    style={{ backgroundColor: TRANSFER_MARK_COLOR }}
                    aria-hidden="true"
                  />
                  Transferencias QR
                </dt>
                <dd
                  data-testid="audit-qr-total"
                  className="font-brand tabular text-[15px] font-semibold text-body"
                >
                  {formatCurrency(snapshot.transferTotal)}
                </dd>
              </div>

              {snapshot.unspecifiedTotal > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="font-bold text-warning">Sin método (legado)</dt>
                  <dd className="tabular font-bold text-warning">
                    {formatCurrency(snapshot.unspecifiedTotal)}
                  </dd>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 border-t border-[#eedcb6] pt-2">
                <dt className="inline-flex items-center gap-1.5 font-extrabold text-body">
                  <SunburstRays side="left" className="h-4 w-3" />
                  Total recaudado
                </dt>
                <dd
                  data-testid="audit-collected-total"
                  className="font-brand tabular text-lg font-bold text-brand"
                >
                  {formatCurrency(snapshot.collectedTotal)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#ebd3a1] bg-[#fff5dc] px-3 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-body">
              <span className="size-2 rounded-full bg-body" aria-hidden="true" />
              Pendiente por cobrar
            </span>
            <span
              data-testid="audit-pending-total"
              className="font-brand tabular text-sm font-semibold text-warning"
            >
              {formatCurrency(snapshot.pendingTotal)}
            </span>
          </div>
        </div>

        {/* Columna 2: Dinero físico que debe haber en caja */}
        <div className="flex flex-col justify-between rounded-2xl border-2 border-[#e6be6c] bg-gradient-to-b from-[#fffdf7] to-[#fff5dc] p-3.5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-extrabold tracking-wide text-body uppercase">
                Dinero físico en caja
              </p>
              {!editingBase && (
                <button
                  type="button"
                  onClick={startEditBase}
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold text-muted transition-colors hover:bg-[#fae8c0] hover:text-body"
                >
                  <Pencil className="size-3" aria-hidden="true" />
                  <span>Editar base</span>
                </button>
              )}
            </div>

            {editingBase ? (
              <div className="nb-fade-in mt-2 rounded-xl border-2 border-[#e4be70] bg-white p-2.5">
                <label htmlFor="cash-base-input" className="text-[11px] font-bold text-muted">
                  Base de caja para hoy (no suma como venta)
                </label>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <div className="flex flex-1 items-center overflow-hidden rounded-lg border-2 border-[#e7ca91] bg-[#fffdf8] focus-within:border-brand">
                    <span className="border-r border-[#f1e1c0] px-2 py-1 text-xs font-extrabold text-muted">
                      $
                    </span>
                    <input
                      id="cash-base-input"
                      type="number"
                      min="0"
                      step="1000"
                      value={baseDraft}
                      onChange={(event) => setBaseDraft(event.target.value)}
                      className="font-brand tabular w-full bg-transparent px-2 py-1 text-sm font-semibold text-body outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={saveBase}
                    className="ak-btn-cocoa inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold"
                  >
                    <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                    Guardar
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingBase(false)}
                    className="grid size-7 place-items-center rounded-full border border-[#e3c284] text-muted hover:text-body"
                    aria-label="Cancelar edición de base"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
                {snapshot.cashBase !== DEFAULT_CASH_BASE && (
                  <button
                    type="button"
                    onClick={() => {
                      onResetBase()
                      setEditingBase(false)
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-muted hover:text-body"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    Restaurar base predeterminada ({formatCurrency(DEFAULT_CASH_BASE)})
                  </button>
                )}
              </div>
            ) : (
              <dl className="mt-2.5 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 font-bold text-muted">
                    <span>Base de caja</span>
                    <span className="rounded-full bg-[#f5e3be] px-1.5 py-0.2 text-[10px] font-extrabold text-body">
                      No es venta
                    </span>
                  </dt>
                  <dd
                    data-testid="audit-cash-base"
                    className="font-brand tabular text-[15px] font-semibold text-body"
                  >
                    {formatCurrency(snapshot.cashBase)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="font-bold text-muted">+ Efectivo recibido</dt>
                  <dd className="font-brand tabular text-[15px] font-semibold text-body">
                    {formatCurrency(snapshot.cashTotal)}
                  </dd>
                </div>
              </dl>
            )}
          </div>

          <div className="mt-3">
            <div className="ak-gold-ribbon flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-white">
              <div>
                <p className="text-[10.5px] font-extrabold tracking-wide text-[#fff3d1] uppercase">
                  Debe haber en caja
                </p>
                <p className="text-[10.5px] font-semibold text-[#ffe8b3]">
                  Base + efectivo (sin QR ni pendientes)
                </p>
              </div>
              <span
                data-testid="audit-expected-cash"
                className="font-brand tabular text-2xl font-bold leading-none"
              >
                {formatCurrency(snapshot.expectedCashInBox)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

