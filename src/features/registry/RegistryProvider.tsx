import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ADAPTATION_COUNTS_TOWARD_CONTRACT,
  ADAPTATION_MINUTES,
  DEFAULT_CASH_BASE,
  DEFAULT_TARIFFS,
  EXTENSION_20_MIN_PRICE,
  PLAY_OPTIONS,
} from './config'
import { RegistryContext, type RegistryContextValue } from './registryStore'
import {
  cancelDepartureNotification,
  fetchNotificationStatuses,
  retryDepartureNotification,
  scheduleDepartureNotification,
} from '../notifications/api'
import {
  createDemoRecords,
  loadCashAudits,
  loadCashBase,
  loadRecords,
  loadTariffs,
  saveCashAudits,
  saveCashBase,
  saveRecords,
  saveTariffs,
} from './storage'
import type {
  CashAudit,
  ChildRecord,
  NewCashAuditInput,
  NewRecordInput,
  Payment,
  PayableMethod,
  PlayOption,
  TariffConfig,
} from './types'
import {
  computeCashAuditSnapshot,
  evaluateCashDifference,
  getAdditionalMinutes,
  getPaidAmount,
  getPayments,
  getPendingAmount,
  isAdaptationActive,
  isCancelled,
  toDayKey,
} from './utils'

const createId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `reg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

const isPayableMethod = (value: unknown): value is PayableMethod =>
  value === 'cash' || value === 'transfer'

const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

const canScheduleNotification = (record: ChildRecord) => {
  if (!record.guardianEmail || !record.emailConsent) return false
  if (record.cancelledAt || record.endedAt) return false
  if (record.adaptation && record.adaptation.status !== 'confirmed') return false
  return true
}

export function RegistryProvider({ children }: { children: ReactNode }) {
  const [todayKey] = useState(() => toDayKey(new Date()))
  const [records, setRecords] = useState<ChildRecord[]>(() => loadRecords())
  const [tariffs, setTariffs] = useState<TariffConfig>(() => loadTariffs())
  const [cashBase, setCashBase] = useState<number>(() => loadCashBase(todayKey))
  const [cashAudits, setCashAudits] = useState<CashAudit[]>(() => loadCashAudits())

  useEffect(() => {
    saveRecords(records)
  }, [records])

  useEffect(() => {
    saveTariffs(tariffs)
  }, [tariffs])

  useEffect(() => {
    saveCashBase(todayKey, cashBase)
  }, [todayKey, cashBase])

  useEffect(() => {
    saveCashAudits(cashAudits)
  }, [cashAudits])

  const playOptions = useMemo<PlayOption[]>(
    () =>
      PLAY_OPTIONS.map((item) => ({
        ...item,
        price: tariffs.optionPrices[item.id] ?? item.price,
      })),
    [tariffs],
  )

  const extensionPricePerMinute = tariffs.extensionPricePerMinute

  const todayRecords = useMemo(
    () => records.filter((record) => record.day === todayKey),
    [records, todayKey],
  )

  const syncNotification = useCallback(async (record: ChildRecord) => {
    if (!canScheduleNotification(record)) return
    await scheduleDepartureNotification({
      recordId: record.id,
      childName: record.name,
      guardianEmail: record.guardianEmail!,
      scheduledEndAt: record.scheduledEndAt,
    })
  }, [])

  const cancelNotification = useCallback(async (recordId: string, reason: string) => {
    await cancelDepartureNotification(recordId, reason)
  }, [])

  const addRecord = useCallback(
    (input: NewRecordInput) => {
      const option =
        playOptions.find((item) => item.id === input.optionId) ?? playOptions[0]
      const now = new Date()
      const amount =
        Number.isFinite(input.amount) && input.amount >= 0 ? input.amount : option.price
      const method = input.paymentMethod
      const email = (input.guardianEmail || '').trim().toLowerCase()
      const guardianEmail = email && isValidEmail(email) ? email : null
      const emailConsent = Boolean(guardianEmail && input.emailConsent)

      const payments: Payment[] =
        input.paymentStatus === 'paid' && isPayableMethod(method)
          ? [
              {
                id: createId(),
                amount,
                method,
                paidAt: now.toISOString(),
              },
            ]
          : []

      const adaptation = input.adaptation
        ? {
            startedAt: now.toISOString(),
            endsAt: new Date(now.getTime() + ADAPTATION_MINUTES * 60_000).toISOString(),
            status: 'pending' as const,
            resolvedAt: null,
            countsTowardContract: ADAPTATION_COUNTS_TOWARD_CONTRACT,
          }
        : null

      // scheduledEndAt is always based on chosen contracted minutes from start.
      // The adaptation rule is centralized (ADAPTATION_COUNTS_TOWARD_CONTRACT) and applied on confirm when needed.
      const scheduledEndAt = new Date(now.getTime() + option.minutes * 60_000).toISOString()

      const record: ChildRecord = {
        id: createId(),
        name: input.name.trim(),
        optionId: option.id,
        color: option.color,
        colorName: option.colorName,
        startedAt: now.toISOString(),
        scheduledEndAt,
        endedAt: null,
        contractedMinutes: option.minutes,
        amount,
        paymentStatus: payments.length ? 'paid' : 'pending',
        payments,
        overtimeMinutes: 0,
        extensions: 0,
        day: toDayKey(now),
        guardianEmail,
        emailConsent,
        adaptation,
        cancelledAt: null,
        notificationState: guardianEmail && emailConsent && !adaptation ? 'scheduled' : 'none',
      }

      setRecords((current) => [record, ...current])
      if (canScheduleNotification(record)) void syncNotification(record)
      return record
    },
    [playOptions, syncNotification],
  )

  const payRecord = useCallback((id: string, method: PayableMethod) => {
    setRecords((current) =>
      current.map((record) => {
        if (record.id !== id) return record
        if (isCancelled(record)) return record

        const pending = getPendingAmount(record)
        if (pending <= 0) return record

        const payment: Payment = {
          id: createId(),
          amount: pending,
          method,
          paidAt: new Date().toISOString(),
        }

        return {
          ...record,
          payments: [...getPayments(record), payment],
          paymentStatus: 'paid',
        }
      }),
    )
  }, [])

  const correctPaymentMethod = useCallback(
    (recordId: string, paymentId: string, method: PayableMethod) => {
      setRecords((current) =>
        current.map((record) =>
          record.id === recordId
            ? {
                ...record,
                payments: getPayments(record).map((payment) =>
                  payment.id === paymentId ? { ...payment, method } : payment,
                ),
              }
            : record,
        ),
      )
    },
    [],
  )

  const retire = useCallback((id: string) => {
    let toCancel: string | null = null
    setRecords((current) =>
      current.map((record) => {
        if (record.id !== id || record.endedAt || record.cancelledAt) return record
        if (getPendingAmount(record) !== 0) return record
        if (record.adaptation && record.adaptation.status !== 'confirmed') return record
        toCancel = record.id
        return { ...record, endedAt: new Date().toISOString() }
      }),
    )
    if (toCancel) void cancelNotification(toCancel, 'retired')
  }, [cancelNotification])

  const extend = useCallback(
    (id: string, minutes: number) => {
      let updated: ChildRecord | null = null
      setRecords((current) =>
        current.map((record) => {
          if (record.id !== id || record.endedAt || record.cancelledAt) return record
          if (record.adaptation && record.adaptation.status !== 'confirmed') return record

          const now = Date.now()
          const accrued = getAdditionalMinutes(record, now)
          const oldEnd = new Date(record.scheduledEndAt).getTime()
          const nextStart = Math.max(now, oldEnd)
          const nextAmount = record.amount + (minutes === 20 ? EXTENSION_20_MIN_PRICE : minutes * extensionPricePerMinute)
          const next: ChildRecord = {
            ...record,
            overtimeMinutes: accrued,
            scheduledEndAt: new Date(nextStart + minutes * 60_000).toISOString(),
            contractedMinutes: record.contractedMinutes + minutes,
            amount: nextAmount,
            paymentStatus: getPaidAmount(record) >= nextAmount ? 'paid' : 'pending',
            extensions: record.extensions + 1,
            notificationState: record.guardianEmail && record.emailConsent ? 'scheduled' : record.notificationState,
          }
          updated = next
          return next
        }),
      )
      if (updated) void syncNotification(updated)
    },
    [extensionPricePerMinute, syncNotification],
  )

  const updateGuardianEmail = useCallback(
    (id: string, email: string, consent: boolean) => {
      const normalized = email.trim().toLowerCase()
      const valid = normalized && isValidEmail(normalized) ? normalized : null
      let updated: ChildRecord | null = null
      setRecords((current) =>
        current.map((record) => {
          if (record.id !== id || record.cancelledAt || record.endedAt) return record
          const next: ChildRecord = {
            ...record,
            guardianEmail: valid,
            emailConsent: Boolean(valid && consent),
            notificationState: valid && consent && !isAdaptationActive(record) ? 'scheduled' : 'none',
          }
          updated = next
          return next
        }),
      )
      if (updated) {
        const next = updated as ChildRecord
        if (canScheduleNotification(next)) void syncNotification(next)
        else void cancelNotification(id, 'email-removed')
      }
    },
    [syncNotification, cancelNotification],
  )

  const confirmAdaptation = useCallback((id: string) => {
    let updated: ChildRecord | null = null
    setRecords((current) =>
      current.map((record) => {
        if (record.id !== id || !record.adaptation || record.cancelledAt || record.endedAt) return record
        if (record.adaptation.status !== 'pending') return record
        const now = new Date()
        const scheduledEndAt = record.adaptation.countsTowardContract
          ? record.scheduledEndAt
          : new Date(now.getTime() + record.contractedMinutes * 60_000).toISOString()
        const next: ChildRecord = {
          ...record,
          scheduledEndAt,
          adaptation: { ...record.adaptation, status: 'confirmed', resolvedAt: now.toISOString() },
          notificationState: record.guardianEmail && record.emailConsent ? 'scheduled' : record.notificationState,
        }
        updated = next
        return next
      }),
    )
    if (updated) void syncNotification(updated)
  }, [syncNotification])

  const cancelAdaptation = useCallback((id: string) => {
    let toCancel: string | null = null
    setRecords((current) =>
      current.map((record) => {
        if (record.id !== id || !record.adaptation || record.cancelledAt || record.endedAt) return record
        if (record.adaptation.status !== 'pending') return record
        toCancel = record.id
        return {
          ...record,
          cancelledAt: new Date().toISOString(),
          adaptation: { ...record.adaptation, status: 'cancelled', resolvedAt: new Date().toISOString() },
          notificationState: 'none',
        }
      }),
    )
    if (toCancel) void cancelNotification(toCancel, 'cancelled')
  }, [cancelNotification])

  const retryNotification = useCallback(async (id: string) => {
    const record = records.find((r) => r.id === id)
    if (!record) return
    const res = await retryDepartureNotification(id)
    if (!res) {
      // fallback: reschedule
      await syncNotification(record)
    }
  }, [records, syncNotification])

  // Poll notification statuses from backend (source of truth) without blocking UI.
  useEffect(() => {
    let alive = true
    const tick = async () => {
      const ids = records.filter((r) => r.guardianEmail && r.emailConsent).map((r) => r.id)
      if (ids.length === 0) return
      const items = await fetchNotificationStatuses(ids)
      if (!alive || items.length === 0) return
      setRecords((current) => {
        let changed = false
        const next = current.map((r) => {
          const item = items.find((i) => i.recordId === r.id)
          if (!item) return r
          if (r.notificationState === item.status) return r
          // don't override local "none" when no email consent
          if (!r.guardianEmail || !r.emailConsent) return r
          changed = true
          return { ...r, notificationState: item.status }
        })
        return changed ? next : current
      })
    }
    void tick()
    const t = window.setInterval(tick, 15000)
    return () => { alive = false; window.clearInterval(t) }
  }, [records])

  const updateTariffs = useCallback((next: TariffConfig) => {
    setTariffs(next)
  }, [])

  const resetTariffs = useCallback(() => {
    setTariffs({
      optionPrices: { ...DEFAULT_TARIFFS.optionPrices },
      extensionPricePerMinute: DEFAULT_TARIFFS.extensionPricePerMinute,
    })
  }, [])

  const updateCashBase = useCallback((amount: number) => {
    if (!Number.isFinite(amount) || amount < 0) return
    setCashBase(Math.round(amount))
  }, [])

  const resetCashBase = useCallback(() => {
    setCashBase(DEFAULT_CASH_BASE)
  }, [])

  const addCashAudit = useCallback(
    (input: NewCashAuditInput): CashAudit => {
      const now = new Date()
      const snapshot = computeCashAuditSnapshot(todayRecords, cashBase)
      const countedCash = Math.max(0, Math.round(input.countedCash))
      const { difference, status } = evaluateCashDifference(
        countedCash,
        snapshot.expectedCashInBox,
      )

      const audit: CashAudit = {
        ...snapshot,
        id: createId(),
        day: toDayKey(now),
        createdAt: now.toISOString(),
        countedCash,
        difference,
        status,
        deliveredBy: input.deliveredBy.trim(),
        receivedBy: input.receivedBy.trim(),
        notes: (input.notes ?? '').trim(),
      }

      setCashAudits((current) => [audit, ...current])
      return audit
    },
    [todayRecords, cashBase],
  )

  const resetDemo = useCallback(() => {
    setRecords(createDemoRecords(new Date(), playOptions))
  }, [playOptions])

  const value = useMemo<RegistryContextValue>(
    () => ({
      records,
      todayRecords,
      todayKey,
      playOptions,
      extensionPricePerMinute,
      cashBase,
      cashAudits,
      addRecord,
      payRecord,
      correctPaymentMethod,
      retire,
      extend,
      confirmAdaptation,
      cancelAdaptation,
      updateGuardianEmail,
      retryNotification,
      updateTariffs,
      resetTariffs,
      updateCashBase,
      resetCashBase,
      addCashAudit,
      resetDemo,
    }),
    [
      records,
      todayRecords,
      todayKey,
      playOptions,
      extensionPricePerMinute,
      cashBase,
      cashAudits,
      addRecord,
      payRecord,
      correctPaymentMethod,
      retire,
      extend,
      confirmAdaptation,
      cancelAdaptation,
      updateGuardianEmail,
      retryNotification,
      updateTariffs,
      resetTariffs,
      updateCashBase,
      resetCashBase,
      addCashAudit,
      resetDemo,
    ],
  )

  return <RegistryContext.Provider value={value}>{children}</RegistryContext.Provider>
}
