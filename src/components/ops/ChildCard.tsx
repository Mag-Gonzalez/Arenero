import { useState } from 'react'
import { Bell, BellOff, Clock3, MailWarning, Pencil, Send } from 'lucide-react'
import type { ChildRecord, TimeState } from '../../features/registry/types'
import {
  formatCurrency,
  formatRemaining,
  formatTime,
  getAdditionalMinutes,
  getPaymentState,
  getPendingAmount,
  getRemainingMs,
  isAdaptationActive,
  isAdaptationDue,
  isCancelled,
  STATE_LABEL,
} from '../../features/registry/utils'
import { CastleFlag } from './BrandMotifs'
import { GuardianEmailEditor } from './GuardianEmailEditor'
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
  onConfirmAdaptation?: (id: string) => void
  onCancelAdaptation?: (id: string) => void
  onRetryNotification?: (id: string) => void
  onEditGuardianEmail?: (id: string, email: string, consent: boolean) => void
}

const CARD_TONE: Record<TimeState, string> = {
  available:
    'border-[#edd7ab] bg-[#fffdf8] shadow-[0_2px_0_rgba(220,178,94,0.22)] hover:border-[#dfb86c] hover:bg-[#fffaf0]',
  soon: 'border-[#e6b33d] bg-[#fff7dc] shadow-[0_2px_0_rgba(230,179,61,0.28)] hover:bg-[#fff2c8]',
  expired:
    'border-danger/45 bg-[#fff0ed] shadow-[0_2px_0_rgba(217,45,32,0.18)] hover:bg-[#ffe5e0]',
  retired:
    'border-[#e8d7b3] bg-[#fffaf0] shadow-[0_1px_0_rgba(220,178,94,0.16)]',
}

function NotificationBadge({ record, onEdit }: { record: ChildRecord; onEdit?: () => void }) {
  const state = record.notificationState
  let label = 'No configurada'
  let title = 'Notificación por correo no configurada'
  let color = 'border-[#eadfca] bg-[#fbf7ef] text-muted/80'
  let IconComponent = <BellOff className="size-2.5" aria-hidden="true" />

  if (!record.guardianEmail || !record.emailConsent) {
    label = 'No configurada'
  } else if (state === 'scheduled') {
    label = 'Programada'
    title = 'Correo programado (5 min antes de la salida)'
    color = 'border-[#d7e7f8] bg-[#eef6ff] text-[#35689b]'
    IconComponent = <Bell className="size-2.5" aria-hidden="true" />
  } else if (state === 'sent') {
    label = 'Enviada'
    title = 'Correo enviado'
    color = 'border-[#cde7d5] bg-[#effaf2] text-[#2f7a4f]'
    IconComponent = <Send className="size-2.5" aria-hidden="true" />
  } else if (state === 'failed') {
    label = 'Fallida'
    title = 'Fallo el envío del correo'
    color = 'border-danger/25 bg-danger-soft text-danger'
    IconComponent = <MailWarning className="size-2.5" aria-hidden="true" />
  }

  return (
    <span className="inline-flex items-center gap-1">
      <span className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-bold ${color}`} title={title}>
        {IconComponent}
        {label}
      </span>
      {onEdit && !isCancelled(record) && (
        <button
          type="button"
          onClick={onEdit}
          className="grid size-4 place-items-center rounded-full text-muted/70 transition-colors hover:bg-[#fff2d4] hover:text-body"
          aria-label={`Corregir correo del acudiente de ${record.name}`}
          title="Corregir correo"
        >
          <Pencil className="size-2.5" aria-hidden="true" />
        </button>
      )}
    </span>
  )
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
  onConfirmAdaptation,
  onCancelAdaptation,
  onRetryNotification,
  onEditGuardianEmail,
}: ChildCardProps) {
  const cancelled = isCancelled(record)
  const adapting = isAdaptationActive(record)
  const adaptationDue = isAdaptationDue(record, now)
  const [editingEmail, setEditingEmail] = useState(false)
  const retired = state === 'retired' || cancelled
  const additional = getAdditionalMinutes(record, now)
  const remaining = retired ? '--' : formatRemaining(getRemainingMs(record, now))
  const pending = getPendingAmount(record)
  const paymentState = getPaymentState(record)

  const adaptationRemaining = adapting && record.adaptation
    ? formatRemaining(Math.max(0, new Date(record.adaptation.endsAt).getTime() - now))
    : null

  const tone = cancelled
    ? 'border-[#d9d2c5] bg-[#faf7f1] shadow-[0_1px_0_rgba(120,110,95,0.12)]'
    : adapting
      ? adaptationDue
        ? 'border-[#d94b6a] bg-[#fff1f4] shadow-[0_0_0_2px_rgba(217,75,106,0.12),0_6px_18px_rgba(217,75,106,0.12)]'
        : 'border-[#7bc8b4] bg-[#f2fcf9] shadow-[0_2px_0_rgba(67,170,145,0.16)]'
      : CARD_TONE[state]

  return (
    <>
    <article
      data-testid="notebook-card"
      data-record-id={record.id}
      data-state={cancelled ? 'cancelled' : adapting ? 'adapting' : state}
      className={`relative overflow-hidden rounded-2xl border-2 px-3 py-2 transition-[background-color,border-color,box-shadow] duration-500 ${tone} ${animations.animateEntry ? 'ak-card-enter' : ''}`}
    >
      {/* Resaltado completo tipo marcador (tinta detrás del contenido) */}
      {retired && !cancelled && (
        <RetiredMarkerOverlay record={record} animate={Boolean(animations.animateRetire)} />
      )}

      {/* Contenido por encima de la tinta */}
      <div className="relative z-10 grid grid-cols-1 gap-2 md:grid-cols-[24px_minmax(130px,1.25fr)_118px_68px_minmax(108px,0.85fr)_78px_196px] md:items-center md:gap-2.5 2xl:grid-cols-[24px_minmax(160px,1.3fr)_124px_76px_minmax(120px,0.9fr)_88px_212px]">
        {/* 1. Numero consecutivo */}
        <div className="hidden items-center justify-center md:flex">
          <span className="font-brand tabular text-xs font-semibold text-muted/85">
            {entryNumber}
          </span>
        </div>

        {/* 2. Nombre del niñ@ y tiempo contratado */}
        <div className={`min-w-0 ${animations.animateEntry ? 'ak-name-enter' : ''}`}>
          <div className="flex items-center gap-1.5">
            <span className="font-brand tabular inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#f5e5c4] text-[11px] font-semibold text-muted md:hidden">
              {entryNumber}
            </span>
            <p className="truncate text-[14.5px] font-extrabold leading-tight text-body">
              {record.name}
            </p>
            {adapting && (
              <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${adaptationDue ? 'bg-danger-soft text-danger border border-danger/25' : 'bg-[#e8f8f2] text-[#2f8a72] border border-[#bfe7d8]'}`}>
                <Clock3 className="size-2.5" aria-hidden="true" />
                {adaptationDue ? 'Decisión pendiente' : 'En adaptación'}
              </span>
            )}
            {cancelled && (
              <span className="inline-flex shrink-0 items-center rounded-full border border-[#d8d0bf] bg-[#f1ede4] px-1.5 py-0.5 text-[10px] font-extrabold text-[#6f685d]">
                Anulado
              </span>
            )}
          </div>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-muted">
            <span className="tabular">{record.contractedMinutes} min</span>
            <span className="opacity-50" aria-hidden="true">·</span>
            <span className="tabular">Ing. {formatTime(record.startedAt)}</span>
            {record.extensions > 0 && (
              <span className="rounded-full bg-[#f4e4c2] px-1.5 py-0.2 text-[10px] font-extrabold text-body">
                +{record.extensions} amp.
              </span>
            )}
            {adapting && !adaptationDue && (
              <span className="tabular rounded-full bg-[#e8f8f2] px-1.5 py-0.2 text-[10px] font-extrabold text-[#2f8a72]">
                Adaptación {adaptationRemaining}
              </span>
            )}
            {adaptationDue && (
              <span className="rounded-full bg-danger-soft px-1.5 py-0.2 text-[10px] font-extrabold text-danger">
                Confirmar o anular
              </span>
            )}
          </p>
          <div className="mt-1">
            <NotificationBadge record={record} onEdit={() => setEditingEmail(true)} />
          </div>
        </div>

        {/* 3. Resaltado amarillo/rosado con punto/chulo encima + marca azul QR */}
        <div className="flex items-center justify-between gap-2 md:block">
          <NotebookMarkerSwatch
            record={record}
            animateEntry={animations.animateEntry}
            animatePay={animations.animatePay}
            animateQr={animations.animateQr}
          />

          {/* En movil mostramos la hora programada justo a la derecha del resaltado */}
          <div className="text-right md:hidden">
            <span className="block text-[10px] font-bold text-muted uppercase">Salida</span>
            <span className="font-brand tabular text-base font-semibold text-body">
              {formatTime(record.scheduledEndAt)}
            </span>
          </div>
        </div>

        {/* 4. Hora programada de salida (desktop) */}
        <div className="hidden md:block">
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
            {cancelled ? (
              <div className="flex flex-col leading-tight">
                <span className="inline-flex w-fit items-center rounded-full border border-[#d8d0bf] bg-[#efebe2] px-2 py-0.5 text-[10.5px] font-extrabold text-[#6f685d]">
                  Anulado
                </span>
                <span className="tabular mt-0.5 text-[10.5px] font-bold text-[#7a7367]">
                  {record.cancelledAt ? formatTime(record.cancelledAt) : '-'}
                </span>
              </div>
            ) : adapting ? (
              <div className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${adaptationDue ? 'border border-danger/35 bg-danger-soft' : 'border border-[#9fdccc] bg-[#ecfaf6]'}`}>
                <Clock3 className={`size-3 ${adaptationDue ? 'text-danger' : 'text-[#2f8a72]'}`} aria-hidden="true" />
                <span className={`font-brand tabular text-xs font-semibold ${adaptationDue ? 'text-danger' : 'text-[#2f8a72]'}`}>
                  {adaptationDue ? '00:00' : adaptationRemaining}
                </span>
                <span className={`text-[10px] font-extrabold ${adaptationDue ? 'text-danger' : 'text-[#2f8a72]'}`}>
                  {adaptationDue ? 'Venció adaptación' : 'Adaptación'}
                </span>
              </div>
            ) : state === 'expired' ? (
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
                  {record.endedAt ? `Salio ${formatTime(record.endedAt)}` : '-'}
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
          <span className="tabular text-xs font-extrabold text-body">
            {formatCurrency(record.amount)}
          </span>
          {pending > 0 && paymentState === 'partial' && (
            <span className="tabular block text-[10.5px] font-bold text-warning">
              Debe {formatCurrency(pending)}
            </span>
          )}
        </div>

        {/* 7. Acciones */}
        <div className="relative z-20 flex justify-end border-t border-[#e8d9bb]/70 pt-2 md:border-t-0 md:pt-0">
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
        </div>
      </div>
    </article>
    {editingEmail && onEditGuardianEmail && (
      <GuardianEmailEditor
        record={record}
        onClose={() => setEditingEmail(false)}
        onSave={(email, consent) => onEditGuardianEmail(record.id, email, consent)}
      />
    )}
    </>
  )
}
