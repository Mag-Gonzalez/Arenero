import { useEffect, useMemo, useState } from 'react'
import { GoldenSparkle } from '../components/ops/BrandMotifs'
import { CashAuditForm } from '../components/ops/CashAuditForm'
import { CashAuditHistory } from '../components/ops/CashAuditHistory'
import { CashAuditSummary } from '../components/ops/CashAuditSummary'
import { OpsHeader } from '../components/ops/OpsHeader'
import { QuickEntry } from '../components/ops/QuickEntry'
import type { NewCashAuditInput, NewRecordInput } from '../features/registry/types'
import { useRegistry } from '../features/registry/useRegistry'
import { AUDIT_STATUS_LABEL, computeCashAuditSnapshot } from '../features/registry/utils'
import { useNow } from '../hooks/useNow'

export function CashAuditPage() {
  const {
    todayRecords,
    todayKey,
    cashBase,
    cashAudits,
    addRecord,
    updateCashBase,
    resetCashBase,
    addCashAudit,
  } = useRegistry()
  const now = useNow()
  const [entryOpen, setEntryOpen] = useState(false)
  const [freshAuditId, setFreshAuditId] = useState<string | null>(null)
  const [toast, setToast] = useState('')

  const snapshot = useMemo(
    () => computeCashAuditSnapshot(todayRecords, cashBase),
    [todayRecords, cashBase],
  )

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!freshAuditId) return
    const timer = window.setTimeout(() => setFreshAuditId(null), 1400)
    return () => window.clearTimeout(timer)
  }, [freshAuditId])

  const handleConfirmAudit = (input: NewCashAuditInput) => {
    const created = addCashAudit(input)
    setFreshAuditId(created.id)
    setToast(
      `Arqueo guardado (${AUDIT_STATUS_LABEL[created.status]}) · Entrega ${created.deliveredBy} a ${created.receivedBy}`,
    )
  }

  return (
    <div className="ops-grid min-h-screen">
      <OpsHeader now={now} onNew={() => setEntryOpen(true)} />

      <main className="ak-page-enter mx-auto max-w-[1920px] space-y-4 px-4 py-3.5 xl:px-6">
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(340px,1fr)] xl:grid-cols-[minmax(0,1.55fr)_minmax(380px,460px)]">
          <CashAuditSummary
            now={now}
            snapshot={snapshot}
            onUpdateBase={(amount) => {
              updateCashBase(amount)
              setToast('Base de caja actualizada para la jornada')
            }}
            onResetBase={() => {
              resetCashBase()
              setToast('Base de caja restaurada a $200.000')
            }}
          />

          <CashAuditForm snapshot={snapshot} onConfirm={handleConfirmAudit} />
        </div>

        <CashAuditHistory
          audits={cashAudits}
          todayKey={todayKey}
          freshAuditId={freshAuditId}
        />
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

      {entryOpen && (
        <QuickEntry
          key="audit-entry"
          variant="drawer"
          onClose={() => setEntryOpen(false)}
          onSubmit={(input: NewRecordInput) => {
            addRecord(input)
            setToast(`Ingreso registrado: ${input.name}`)
          }}
        />
      )}
    </div>
  )
}

