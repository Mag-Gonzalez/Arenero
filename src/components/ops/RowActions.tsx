import { useState } from 'react'
import { Check, Lock, LogOut, Pencil, Plus, RotateCcw, X } from 'lucide-react'
import type { ChildRecord } from '../../features/registry/types'
import { getPendingAmount, isAdaptationActive } from '../../features/registry/utils'
import { ExtensionMenu } from './ExtensionMenu'

type RowActionsProps = {
  record: ChildRecord
  onExtend: (id: string, minutes: number) => void
  onRetire: (id: string) => void
  onPay: (record: ChildRecord) => void
  onCorrect: (record: ChildRecord) => void
  onConfirmAdaptation?: (id: string) => void
  onCancelAdaptation?: (id: string) => void
  onRetryNotification?: (id: string) => void
}

export function RowActions({
  record,
  onExtend,
  onRetire,
  onPay,
  onCorrect,
  onConfirmAdaptation,
  onCancelAdaptation,
  onRetryNotification,
}: RowActionsProps) {
  const [extensionOpen, setExtensionOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const retired = Boolean(record.endedAt)
  const cancelled = Boolean(record.cancelledAt)
  const adapting = isAdaptationActive(record)
  const pending = getPendingAmount(record)
  const hasPayments = (record.payments?.length ?? 0) > 0
  const canRetire = !retired && !cancelled && !adapting && pending === 0

  if (cancelled) {
    return <span className="text-[11px] font-semibold text-muted">Anulado</span>
  }

  return (
    <div className="relative flex flex-nowrap items-center justify-end gap-1">
      {adapting && onConfirmAdaptation && (
        <button
          type="button"
          onClick={() => onConfirmAdaptation(record.id)}
          className="ak-btn-primary inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold 2xl:px-2.5"
          aria-label={`Confirmar permanencia de ${record.name}`}
          title="Confirmar permanencia"
        >
          <Check className="size-3" strokeWidth={2.75} aria-hidden="true" />
          Confirmar
        </button>
      )}

      {adapting && onCancelAdaptation && (
        <button
          type="button"
          onClick={() => onCancelAdaptation(record.id)}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-danger/35 bg-danger-soft px-2 py-1 text-[11px] font-bold text-danger transition-colors hover:bg-[#ffd9d4]"
          aria-label={`Anular ingreso de ${record.name}`}
          title="Anular ingreso (adaptación)"
        >
          <X className="size-3" aria-hidden="true" />
          Anular
        </button>
      )}

      {pending > 0 && !cancelled && (
        <button
          type="button"
          onClick={() => onPay(record)}
          className="ak-btn-primary inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold 2xl:px-2.5"
          aria-label={`Registrar pago de ${record.name}`}
        >
          Pagar
        </button>
      )}

      {!retired && !adapting && !cancelled && (
        <>
          <button
            type="button"
            onClick={() => {
              setExtensionOpen((value) => !value)
              setConfirming(false)
            }}
            aria-expanded={extensionOpen}
            className="ak-btn-sand inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-1 text-[11px] font-bold 2xl:px-2.5"
            aria-label={`Ampliar tiempo de ${record.name}`}
            title="Ampliar tiempo"
          >
            <Plus className="size-3 text-body" strokeWidth={2.75} aria-hidden="true" />
            <span>Tiempo</span>
          </button>

          {confirming && canRetire ? (
            <span className="nb-fade-in inline-flex shrink-0 items-center gap-1 rounded-full border border-danger/35 bg-danger-soft p-0.5">
              <button
                type="button"
                onClick={() => {
                  onRetire(record.id)
                  setConfirming(false)
                  setExtensionOpen(false)
                }}
                className="inline-flex items-center gap-0.5 rounded-full bg-danger px-2 py-0.5 text-[11px] font-bold text-white transition-transform active:scale-95"
                aria-label={`Confirmar salida de ${record.name}`}
              >
                <Check className="size-3" strokeWidth={2.75} aria-hidden="true" />
                Salir
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="grid size-5 place-items-center rounded-full bg-white text-muted hover:text-body"
                aria-label="Cancelar salida"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </span>
          ) : (
            <button
              type="button"
              disabled={!canRetire}
              onClick={() => {
                if (!canRetire) return
                setConfirming(true)
                setExtensionOpen(false)
              }}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold 2xl:px-2.5 ${
                canRetire
                  ? 'ak-btn-sand text-muted hover:text-body'
                  : 'cursor-not-allowed border border-[#e6d5b3] bg-[#f8f0df] text-muted/55'
              }`}
              aria-label={
                canRetire
                  ? `Registrar salida de ${record.name}`
                  : `Debe pagar antes de retirar a ${record.name}`
              }
              title={
                canRetire
                  ? 'Retirar del parque'
                  : 'Un niñ@ no puede salir sin pagar. Registra el pago primero.'
              }
            >
              {canRetire ? (
                <LogOut className="hidden size-3 2xl:inline" aria-hidden="true" />
              ) : (
                <Lock className="size-3" aria-hidden="true" />
              )}
              <span>Retirar</span>
            </button>
          )}
        </>
      )}

      {!cancelled && record.notificationState === 'failed' && onRetryNotification && (
        <button
          type="button"
          onClick={() => void onRetryNotification(record.id)}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-danger/30 bg-white px-2 py-1 text-[11px] font-bold text-danger hover:bg-danger-soft"
          aria-label={`Reintentar notificación de ${record.name}`}
          title="Reintentar envío de correo"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reintentar
        </button>
      )}

      {hasPayments && !cancelled && (
        <button
          type="button"
          onClick={() => onCorrect(record)}
          className="grid size-6.5 shrink-0 place-items-center rounded-full border border-transparent text-muted transition-colors hover:border-[#e6cb94] hover:bg-[#fff2d4] hover:text-body"
          aria-label={`Corregir método de pago de ${record.name}`}
          title="Corregir método de pago"
        >
          <Pencil className="size-3.5" aria-hidden="true" />
        </button>
      )}

      {retired && pending === 0 && !hasPayments && (
        <span className="text-[11px] font-semibold text-muted">Cerrado</span>
      )}

      {extensionOpen && (
        <ExtensionMenu
          onClose={() => setExtensionOpen(false)}
          onSelect={(minutes) => {
            onExtend(record.id, minutes)
            setExtensionOpen(false)
            setConfirming(false)
          }}
        />
      )}
    </div>
  )
}
