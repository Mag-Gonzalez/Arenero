import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ActiveList, type ActiveListAnimationSets } from '../components/ops/ActiveList'
import { GoldenSparkle } from '../components/ops/BrandMotifs'
import { OpsHeader } from '../components/ops/OpsHeader'
import { PaymentCorrectionModal } from '../components/ops/PaymentCorrectionModal'
import { PaymentModal } from '../components/ops/PaymentModal'
import { QuickEntry } from '../components/ops/QuickEntry'
import { StatusStrip } from '../components/ops/StatusStrip'
import { playAlertSound, primeAudio } from '../features/registry/audio'
import { useRegistry } from '../features/registry/useRegistry'
import type { ChildRecord, NewRecordInput, PayableMethod } from '../features/registry/types'
import {
  formatCurrency,
  getCollected,
  getPending,
  getPendingAmount,
  getTimeState,
  isAdaptationActive,
  isAdaptationDue,
  isCancelled,
} from '../features/registry/utils'
import { useNow } from '../hooks/useNow'

export function PanelPage() {
  const {
    todayRecords,
    todayKey,
    cashAudits,
    addRecord,
    payRecord,
    correctPaymentMethod,
    retire,
    extend,
    confirmAdaptation,
    cancelAdaptation,
    retryNotification,
    updateGuardianEmail,
  } = useRegistry()
  const now = useNow()
  const [desktopPanelOpen, setDesktopPanelOpen] = useState(true)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [focusSignal, setFocusSignal] = useState(0)
  const [toast, setToast] = useState('')
  const [paymentTargetId, setPaymentTargetId] = useState<string | null>(null)
  const [correctionTargetId, setCorrectionTargetId] = useState<string | null>(null)

  // Triggers en memoria para animar únicamente acciones reales (nunca al recargar)
  const [entryIds, setEntryIds] = useState<string[]>([])
  const [paidIds, setPaidIds] = useState<string[]>([])
  const [qrIds, setQrIds] = useState<string[]>([])
  const [retiredIds, setRetiredIds] = useState<string[]>([])

  const alerted = useRef(new Set<string>())
  const adaptationAlerted = useRef(new Set<string>())
  const initialized = useRef(false)
  const timersRef = useRef<number[]>([])

  const triggerTemporary = useCallback(
    (setter: React.Dispatch<React.SetStateAction<string[]>>, id: string, durationMs: number) => {
      setter((current) => (current.includes(id) ? current : [...current, id]))
      const timer = window.setTimeout(() => {
        setter((current) => current.filter((item) => item !== id))
      }, durationMs)
      timersRef.current.push(timer)
    },
    [],
  )

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  useEffect(() => {
    primeAudio()
    const unlock = () => primeAudio()
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!initialized.current) {
      todayRecords.forEach((record) => {
        if (getTimeState(record, now) === 'expired') alerted.current.add(record.id)
        if (isAdaptationDue(record, now)) adaptationAlerted.current.add(record.id)
      })
      initialized.current = true
      return
    }

    todayRecords.forEach((record) => {
      if (getTimeState(record, now) === 'expired' && !alerted.current.has(record.id) && !isAdaptationActive(record) && !isCancelled(record)) {
        alerted.current.add(record.id)
        playAlertSound()
      }
      if (isAdaptationDue(record, now) && !adaptationAlerted.current.has(record.id)) {
        adaptationAlerted.current.add(record.id)
        playAlertSound()
        setToast(`Adaptación finalizada: decide si ${record.name} continúa`)
      }
    })
  }, [todayRecords, now])

  const modalOpen =
    mobileDrawerOpen || Boolean(paymentTargetId) || Boolean(correctionTargetId)

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA'
      if (event.key.toLowerCase() === 'n' && !typing && !modalOpen) {
        event.preventDefault()
        if (window.innerWidth >= 1024) {
          setDesktopPanelOpen(true)
          setFocusSignal((count) => count + 1)
        } else {
          setMobileDrawerOpen(true)
        }
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [modalOpen])

  const animationSets = useMemo<ActiveListAnimationSets>(
    () => ({
      entryIds: new Set(entryIds),
      paidIds: new Set(paidIds),
      qrIds: new Set(qrIds),
      retiredIds: new Set(retiredIds),
    }),
    [entryIds, paidIds, qrIds, retiredIds],
  )

  const activeRecords = todayRecords.filter((record) => !record.endedAt && !record.cancelledAt)
  const retiredCount = todayRecords.filter((record) => record.endedAt || record.cancelledAt).length
  const expired = activeRecords.filter((record) => !isAdaptationActive(record) && getTimeState(record, now) === 'expired')
  const soon = activeRecords.filter((record) => !isAdaptationActive(record) && getTimeState(record, now) === 'soon')
  const pendingCount = todayRecords.filter((record) => !isCancelled(record) && getPendingAmount(record) > 0).length
  const todayAuditsCount = cashAudits.filter((audit) => audit.day === todayKey).length

  const handleExtend = (id: string, minutes: number) => {
    alerted.current.delete(id)
    extend(id, minutes)
    setToast(`Tiempo ampliado +${minutes} min`)
  }

  const handleRetire = (id: string) => {
    const target = todayRecords.find((record) => record.id === id)
    if (!target) return
    if (getPendingAmount(target) > 0) {
      setToast(`Debe pagar antes de salir: ${target.name}`)
      setPaymentTargetId(target.id)
      return
    }
    alerted.current.delete(id)
    retire(id)
    triggerTemporary(setRetiredIds, id, 1200)
    setToast(`Salida registrada: ${target.name}`)
  }

  const handleAdd = (input: NewRecordInput) => {
    const created = addRecord(input)
    triggerTemporary(setEntryIds, created.id, 1100)
    if (input.adaptation) setToast(`Adaptación iniciada: ${created.name}`)
  }

  const handleConfirmAdaptation = (id: string) => {
    const target = todayRecords.find((r) => r.id === id)
    confirmAdaptation(id)
    if (target && getPendingAmount(target) > 0) {
      setToast(`Permanencia confirmada. Registra el pago de ${target.name}`)
      setPaymentTargetId(target.id)
    } else {
      setToast(target ? `Permanencia confirmada: ${target.name}` : 'Permanencia confirmada')
    }
  }

  const handleCancelAdaptation = (id: string) => {
    const target = todayRecords.find((r) => r.id === id)
    cancelAdaptation(id)
    adaptationAlerted.current.delete(id)
    setToast(target ? `Ingreso anulado: ${target.name}` : 'Ingreso anulado')
  }

  const handleRetryNotification = async (id: string) => {
    await retryNotification(id)
    setToast('Reintento de notificación solicitado')
  }

  const handleConfirmPay = (record: ChildRecord, method: PayableMethod) => {
    payRecord(record.id, method)
    setPaymentTargetId(null)
    triggerTemporary(setPaidIds, record.id, 900)
    if (method === 'transfer') triggerTemporary(setQrIds, record.id, 900)
    setToast(
      `Pago confirmado (${method === 'transfer' ? 'Transferencia QR' : 'Efectivo'}): ${record.name}`,
    )
  }

  const handleToggleDesktopPanel = () => {
    setDesktopPanelOpen((open) => {
      const next = !open
      if (next) setFocusSignal((count) => count + 1)
      return next
    })
  }

  const paymentTarget =
    todayRecords.find((record) => record.id === paymentTargetId) ?? null
  const correctionTarget =
    todayRecords.find((record) => record.id === correctionTargetId) ?? null

  return (
    <div className="ops-grid min-h-screen">
      <OpsHeader
        now={now}
        entryPanelOpen={desktopPanelOpen}
        onToggleEntryPanel={handleToggleDesktopPanel}
        onNew={() => setMobileDrawerOpen(true)}
      />

      <main className="ak-page-enter mx-auto max-w-[1920px] px-4 py-3.5 xl:px-6">
        <StatusStrip
          total={todayRecords.filter((r) => !isCancelled(r)).length}
          active={activeRecords.length}
          retired={retiredCount}
          expired={expired.length}
          soon={soon.length}
          pendingCount={pendingCount}
          pendingBalance={formatCurrency(getPending(todayRecords))}
          collected={formatCurrency(getCollected(todayRecords))}
          auditCount={todayAuditsCount}
        />

        <div
          className={`mt-3.5 grid items-start gap-3.5 ${
            desktopPanelOpen
              ? 'lg:grid-cols-[minmax(0,3fr)_minmax(305px,322px)] xl:grid-cols-[minmax(0,3fr)_minmax(318px,324px)] 2xl:grid-cols-[minmax(0,3fr)_minmax(380px,435px)]'
              : 'grid-cols-1'
          }`}
        >
          <div className="min-w-0">
            <ActiveList
              records={todayRecords}
              now={now}
              animationSets={animationSets}
              disabledShortcut={modalOpen}
              onExtend={handleExtend}
              onRetire={handleRetire}
              onPay={(record: ChildRecord) => setPaymentTargetId(record.id)}
              onCorrect={(record: ChildRecord) => setCorrectionTargetId(record.id)}
              onConfirmAdaptation={handleConfirmAdaptation}
              onCancelAdaptation={handleCancelAdaptation}
              onRetryNotification={handleRetryNotification}
              onEditGuardianEmail={updateGuardianEmail}
            />
          </div>

          {desktopPanelOpen && (
            <div className="hidden lg:block">
              <QuickEntry
                variant="panel"
                focusSignal={focusSignal}
                onClose={() => setDesktopPanelOpen(false)}
                onSubmit={handleAdd}
              />
            </div>
          )}
        </div>
      </main>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="nb-fade-in fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border-2 border-[#e8b954] bg-[#fffdf7] px-4 py-2 text-xs font-extrabold text-body shadow-[0_10px_28px_-6px_rgba(92,48,12,0.28)]"
        >
          <GoldenSparkle className="size-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {mobileDrawerOpen && (
        <QuickEntry
          key="panel-mobile-entry"
          variant="drawer"
          onClose={() => setMobileDrawerOpen(false)}
          onSubmit={handleAdd}
        />
      )}

      {paymentTarget && (
        <PaymentModal
          key={`payment-${paymentTarget.id}`}
          record={paymentTarget}
          amount={getPendingAmount(paymentTarget)}
          onClose={() => setPaymentTargetId(null)}
          onConfirm={(method) => handleConfirmPay(paymentTarget, method)}
        />
      )}

      {correctionTarget && correctionTarget.payments?.length > 0 && (
        <PaymentCorrectionModal
          key={`correction-${correctionTarget.id}`}
          record={correctionTarget}
          onClose={() => setCorrectionTargetId(null)}
          onConfirm={(paymentId, method) => {
            correctPaymentMethod(correctionTarget.id, paymentId, method)
            if (method === 'transfer') triggerTemporary(setQrIds, correctionTarget.id, 900)
            setCorrectionTargetId(null)
            setToast(`Método actualizado: ${correctionTarget.name}`)
          }}
        />
      )}
    </div>
  )
}
