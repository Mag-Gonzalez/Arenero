import { useState } from 'react'
import { HistoryTable } from '../components/ops/HistoryTable'
import { OpsHeader } from '../components/ops/OpsHeader'
import { PaymentCorrectionModal } from '../components/ops/PaymentCorrectionModal'
import { PaymentModal } from '../components/ops/PaymentModal'
import { QuickEntry } from '../components/ops/QuickEntry'
import { useRegistry } from '../features/registry/useRegistry'
import type { ChildRecord, NewRecordInput } from '../features/registry/types'
import { getPendingAmount } from '../features/registry/utils'
import { useNow } from '../hooks/useNow'

export function HistoryPage() {
  const {
    todayRecords,
    addRecord,
    payRecord,
    correctPaymentMethod,
    retire,
    extend,
    confirmAdaptation,
    cancelAdaptation,
    retryNotification,
    resetDemo,
  } = useRegistry()
  const now = useNow()
  const [entryOpen, setEntryOpen] = useState(false)
  const [paymentTargetId, setPaymentTargetId] = useState<string | null>(null)
  const [correctionTargetId, setCorrectionTargetId] = useState<string | null>(null)

  const paymentTarget = todayRecords.find((record) => record.id === paymentTargetId) ?? null
  const correctionTarget =
    todayRecords.find((record) => record.id === correctionTargetId) ?? null

  const handleRetire = (id: string) => {
    const target = todayRecords.find((record) => record.id === id)
    if (!target) return
    if (getPendingAmount(target) > 0) {
      setPaymentTargetId(target.id)
      return
    }
    retire(id)
  }

  const handleConfirmAdaptation = (id: string) => {
    const target = todayRecords.find((r) => r.id === id)
    confirmAdaptation(id)
    if (target && getPendingAmount(target) > 0) setPaymentTargetId(target.id)
  }

  return (
    <div className="ops-grid min-h-screen">
      <OpsHeader now={now} onNew={() => setEntryOpen(true)} />

      <main className="ak-page-enter mx-auto max-w-[1920px] px-4 py-3.5 xl:px-6">
        <HistoryTable
          records={todayRecords}
          now={now}
          onExtend={extend}
          onRetire={handleRetire}
          onPay={(record: ChildRecord) => setPaymentTargetId(record.id)}
          onCorrect={(record: ChildRecord) => setCorrectionTargetId(record.id)}
          onConfirmAdaptation={handleConfirmAdaptation}
          onCancelAdaptation={cancelAdaptation}
          onRetryNotification={retryNotification}
          onReset={resetDemo}
        />
        <p className="mt-2.5 text-[11px] font-semibold text-muted">
          Vista de consulta - Los niñ@s retirados y anulados se conservan en el historial de la jornada.
        </p>
      </main>

      {entryOpen && (
        <QuickEntry
          key="history-entry"
          variant="drawer"
          onClose={() => setEntryOpen(false)}
          onSubmit={(input: NewRecordInput) => addRecord(input)}
        />
      )}

      {paymentTarget && (
        <PaymentModal
          key={`history-payment-${paymentTarget.id}`}
          record={paymentTarget}
          amount={getPendingAmount(paymentTarget)}
          onClose={() => setPaymentTargetId(null)}
          onConfirm={(method) => {
            payRecord(paymentTarget.id, method)
            setPaymentTargetId(null)
          }}
        />
      )}

      {correctionTarget && correctionTarget.payments?.length > 0 && (
        <PaymentCorrectionModal
          key={`history-correction-${correctionTarget.id}`}
          record={correctionTarget}
          onClose={() => setCorrectionTargetId(null)}
          onConfirm={(paymentId, method) => {
            correctPaymentMethod(correctionTarget.id, paymentId, method)
            setCorrectionTargetId(null)
          }}
        />
      )}
    </div>
  )
}
