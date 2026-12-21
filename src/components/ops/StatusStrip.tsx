import { ArrowRight, Calculator } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CastleFlag } from './BrandMotifs'

type StatusStripProps = {
  total: number
  active: number
  retired: number
  expired: number
  soon: number
  pendingCount: number
  pendingBalance: string
  collected: string
  auditCount: number
}

export function StatusStrip({
  total,
  active,
  retired,
  expired,
  soon,
  pendingCount,
  pendingBalance,
  collected,
  auditCount,
}: StatusStripProps) {
  return (
    <section
      className="ak-sheet overflow-hidden"
      aria-label="Resumen operativo de la jornada"
    >
      <div className="flex flex-col divide-y divide-[#f0e0bf] lg:flex-row lg:items-stretch lg:justify-between lg:divide-y-0">
        {/* Prioridad operativa: niños activos, alertas de salida, pagos pendientes y conteo del día */}
        <div className="grid grid-cols-2 divide-y divide-[#f0e0bf] sm:grid-cols-4 sm:divide-x sm:divide-y-0 lg:flex lg:items-stretch">
          <div className="flex flex-col justify-center bg-gradient-to-r from-[#fff9eb] to-[#fffdf7] px-4 py-2">
            <span className="text-[10.5px] font-extrabold tracking-wide text-muted uppercase">
              En arena
            </span>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              <span className="font-brand tabular text-[22px] font-semibold leading-none text-body">
                {active}
              </span>
              {expired > 0 && (
                <span className="ak-expired-beacon tabular inline-flex items-center gap-1 rounded-full border border-danger/35 bg-danger-soft px-2 py-0.5 text-[10.5px] font-extrabold text-danger">
                  <CastleFlag className="size-3" animated />
                  {expired} vencido{expired > 1 ? 's' : ''}
                </span>
              )}
              {soon > 0 && (
                <span className="tabular rounded-full border border-[#ebbc4e] bg-warning-soft px-2 py-0.5 text-[10.5px] font-bold text-warning">
                  {soon} por vencer
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-center px-4 py-2">
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold tracking-wide text-muted uppercase">
              <span className="size-2 rounded-full bg-body" aria-hidden="true" />
              Pagos pendientes
            </span>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-brand tabular text-[22px] font-semibold leading-none text-body">
                {pendingCount}
              </span>
              <span className="tabular text-xs font-extrabold text-warning">
                {pendingBalance}
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-center px-4 py-2">
            <span className="text-[10.5px] font-extrabold tracking-wide text-muted uppercase">
              Registrados
            </span>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-brand tabular text-[21px] font-semibold leading-none text-body">
                {total}
              </span>
              <span className="text-[11px] font-semibold text-muted">hoy</span>
            </div>
          </div>

          <div className="flex flex-col justify-center px-4 py-2">
            <span className="text-[10.5px] font-extrabold tracking-wide text-muted uppercase">
              Retirados
            </span>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-brand tabular text-[21px] font-semibold leading-none text-muted">
                {retired}
              </span>
              <span className="text-[11px] font-semibold text-muted/80">salieron</span>
            </div>
          </div>
        </div>

        {/* Indicador discreto de recaudo + acceso directo al arqueo de caja */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 bg-[#fff9ec] px-4 py-2 lg:flex-nowrap lg:border-l lg:border-[#eed9ae]">
          <div
            className="inline-flex items-center gap-1.5 text-xs text-muted"
            title="Total recaudado hoy (efectivo + transferencias QR)"
          >
            <span className="font-semibold">Recaudado</span>
            <span className="tabular font-extrabold text-body">{collected}</span>
          </div>

          <Link
            to="/panel/arqueo"
            className="ak-btn-sand inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold text-body"
          >
            <Calculator className="size-3.5 text-brand" aria-hidden="true" />
            <span>Arqueo de caja</span>
            {auditCount > 0 && (
              <span className="tabular rounded-full bg-[#f5e3be] px-1.5 py-0.2 text-[10.5px] font-extrabold text-body">
                {auditCount}
              </span>
            )}
            <ArrowRight className="size-3 text-muted" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
