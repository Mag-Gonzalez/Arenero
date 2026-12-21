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
import { NotebookMarkerSwatch } from './NotebookMarkerSwatch'
import { RetiredMarkerOverlay } from './RetiredMarkerOverlay'
import { RowActions } from './RowActions'

export type CardAnimationFlags = {
  animateEntry?: boolean
  animatePay?: boolean
  animateQr?: boolean
  animateRetire?: boolean
}

type ChildCardProps = {
  record: ChildRecord
  entryNumber: number
  state: TimeState
  now: number
  animations?: CardAnimationFlags
  onExtend: (id: string, minutes: number) => void
  onRetire: (id: string) => void
  onPay: (record: ChildRecord) => void
  onCorrect: (record: ChildRecord) => void
}

const CARD_TONE: Record<TimeState, string> = {
  available:
    'border-[#edd7ab] bg-[#fffdf8] shadow-[0_2px_0_rgba(220,178,94,0.22)] hover:border-[#dfb86c] hover:bg-[#fffaf0]',
  soon: 'border-[#e6b33d] bg-[#fff7dc] shadow-[0_2px_0_rgba(230,179,61,0.28)] hover:bg-[#fff2c8]',
  expired:
    'border-danger/45 bg-[#fff0ed] shadow-[0_2px_0_rgba(217,45,32,0.18)] hover:bg-[#ffe5e0]',
  retired: 'border-[#d6d3c7] bg-[#eeece4] shadow-none',
}

export function ChildCard({
  record,
  entryNumber,
  state,
  now,
  animations = {},
  onExtend,
  onRetire,
  onPay,
  onCorrect,
}: ChildCardProps) {
  const retired = state === 'retired'
  const additional = getAdditionalMinutes(record, now)
  const remaining = retired ? '—' : formatRemaining(getRemainingMs(record, now))
  const pending = getPendingAmount(record)
  const paymentState = getPaymentState(record)

  return (
    <article
      data-testid="notebook-card"
      data-record-id={record.id}
      data-state={state}
      className={`relative rounded-2xl border-2 px-3 py-2 transition-[background-color,border-color,opacity,box-shadow] duration-700 ${
        CARD_TONE[state]
      } ${animations.animateEntry ? 'ak-card-enter' : ''}`}
    >
      {/* Trazo horizontal orgánico de marcador amarillo o rosado al registrar salida */}
      {retired && (
        <RetiredMarkerOverlay record={record} animate={Boolean(animations.animateRetire)} />
      )}

      {/* Distribución horizontal compacta: # → Nombre → Resaltado + Pago + QR → Hora salida → Temporizador → Valor → Acciones */}
      <div className="relative grid grid-cols-1 gap-2 md:grid-cols-[24px_minmax(130px,1.25fr)_118px_68px_minmax(108px,0.85fr)_78px_196px] md:items-center md:gap-2.5 2xl:grid-cols-[24px_minmax(160px,1.3fr)_124px_76px_minmax(120px,0.9fr)_88px_212px]">
        {/* 1. Número consecutivo */}
        <div className={`hidden items-center justify-center md:flex ${retired ? 'opacity-75' : ''}`}>
          <span className="font-brand tabular text-xs font-semibold text-muted/85">
            {entryNumber}
          </span>
        </div>

        {/* 2. Nombre del niño y tiempo contratado */}
        <div
          className={`min-w-0 ${animations.animateEntry ? 'ak-name-enter' : ''} ${
            retired ? 'opacity-85' : ''
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span className="font-brand tabular inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#f5e5c4] text-[11px] font-semibold text-muted md:hidden">
              {entryNumber}
            </span>
            <p className="truncate text-[14.5px] font-extrabold leading-tight text-body">
              {record.name}
            </p>
          </div>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-muted">
            <span className="tabular">{record.contractedMinutes} min</span>
            <span className="opacity-50" aria-hidden="true">
              ·
            </span>
            <span className="tabular">Ing. {formatTime(record.startedAt)}</span>
            {record.extensions > 0 && (
              <span className="rounded-full bg-[#f4e4c2] px-1.5 py-0.2 text-[10px] font-extrabold text-body">
                +{record.extensions} amp.
              </span>
            )}
          </p>
        </div>

        {/* 3. Resaltado orgánico amarillo/rosado con punto/chulo encima + marca azul QR */}
        <div className={`flex items-center justify-between gap-2 md:block ${retired ? 'opacity-85' : ''}`}>
          <NotebookMarkerSwatch
            record={record}
            animateEntry={animations.animateEntry}
            animatePay={animations.animatePay}
            animateQr={animations.animateQr}
          />

          {/* En móvil mostramos la hora programada justo a la derecha del resaltado */}
          <div className="text-right md:hidden">
            <span className="block text-[10px] font-bold text-muted uppercase">Salida</span>
            <span className="font-brand tabular text-base font-semibold text-body">
              {formatTime(record.scheduledEndAt)}
            </span>
          </div>
        </div>

        {/* 4. Hora programada de salida (desktop) */}
        <div className={`hidden md:block ${retired ? 'opacity-85' : ''}`}>
          <span className="block text-[9.5px] font-extrabold tracking-wide text-muted uppercase">
            Salida
          </span>
          <span
            className="font-brand tabular text-[15px] font-semibold leading-tight text-body"
            title={
              record.endedAt ? `Salida real: ${formatTime(record.endedAt)}` : 'Hora programada'
            }
          >
            {formatTime(record.scheduledEndAt)}
          </span>
        </div>

        {/* 5. Temporizador o estado Retirado con hora real */}
        <div className="flex items-center justify-between gap-2 md:block">
          <div>
            {state === 'expired' ? (
              <div className="ak-expired-beacon inline-flex items-center gap-1 rounded-full border border-danger/35 bg-danger-soft px-2 py-0.5">
                <CastleFlag className="size-3" animated />
                <span className="font-brand tabular text-xs font-semibold text-danger">
                  {additional > 0 ? `+${additional} min` : '00:00'}
                </span>
                <span className="text-[10px] font-extrabold text-danger">Vencido</span>
              </div>
            ) : state === 'soon' ? (
              <div className="inline-flex items-center gap-1 rounded-full border border-[#e6b33d] bg-[#fff2c2] px-2 py-0.5">
                <span className="font-brand tabular text-xs font-semibold text-warning">
                  {remaining}
                </span>
                <span className="text-[10px] font-extrabold text-warning">Por vencer</span>
              </div>
            ) : retired ? (
              <div className="flex flex-col leading-tight">
                <span className="inline-flex w-fit items-center rounded-full border border-[#c8c4b6] bg-[#e3e0d6] px-2 py-0.5 text-[10.5px] font-extrabold text-[#575248]">
                  {STATE_LABEL.retired}
                </span>
                <span className="tabular mt-0.5 text-[10.5px] font-bold text-[#6c665a]">
                  {record.endedAt ? `Salió ${formatTime(record.endedAt)}` : '—'}
                  {additional > 0 ? ` · +${additional}m` : ''}
                </span>
              </div>
            ) : (
              <div className="flex items-baseline gap-1">
                <span className="font-brand tabular text-[15px] font-semibold text-body">
                  {remaining}
                </span>
                <span className="text-[10.5px] font-semibold text-muted">rest.</span>
              </div>
            )}
          </div>

          <div className="text-right md:hidden">
            <span className="tabular text-xs font-extrabold text-body">
              {formatCurrency(record.amount)}
            </span>
            {pending > 0 && paymentState === 'partial' && (
              <span className="tabular block text-[10.5px] font-bold text-warning">
                Debe {formatCurrency(pending)}
              </span>
            )}
          </div>
        </div>

        {/* 6. Valor (desktop) */}
        <div className="hidden md:block">
          <span
            className={`tabular text-xs font-extrabold ${
              retired ? 'text-[#5b554a]' : 'text-body'
            }`}
          >
            {formatCurrency(record.amount)}
          </span>
          {pending > 0 && paymentState === 'partial' && (
            <span className="tabular block text-[10.5px] font-bold text-warning">
              Debe {formatCurrency(pending)}
            </span>
          )}
        </div>

        {/* 7. Acciones (encima del trazo de salida para permitir cobros posteriores al retiro) */}
        <div className="relative z-20 flex justify-end border-t border-[#e8d9bb]/70 pt-2 md:border-t-0 md:pt-0">
          <RowActions
            record={record}
            onExtend={onExtend}
            onRetire={onRetire}
            onPay={onPay}
            onCorrect={onCorrect}
          />
        </div>
      </div>
    </article>
  )
}
