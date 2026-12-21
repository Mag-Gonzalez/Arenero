import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DEFAULT_CASH_BASE, DEFAULT_TARIFFS, PLAY_OPTIONS } from './config'
import { RegistryContext, type RegistryContextValue } from './registryStore'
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
  toDayKey,
} from './utils'

const createId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `reg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

const isPayableMethod = (value: unknown): value is PayableMethod =>
  value === 'cash' || value === 'transfer'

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

  const addRecord = useCallback(
    (input: NewRecordInput) => {
      const option =
        playOptions.find((item) => item.id === input.optionId) ?? playOptions[0]
      const now = new Date()
      const amount =
        Number.isFinite(input.amount) && input.amount >= 0 ? input.amount : option.price
      const method = input.paymentMethod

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

      const record: ChildRecord = {
        id: createId(),
        name: input.name.trim(),
        optionId: option.id,
        color: option.color,
        colorName: option.colorName,
        startedAt: now.toISOString(),
        scheduledEndAt: new Date(now.getTime() + option.minutes * 60_000).toISOString(),
        endedAt: null,
        contractedMinutes: option.minutes,
        amount,
        paymentStatus: payments.length ? 'paid' : 'pending',
        payments,
        overtimeMinutes: 0,
        extensions: 0,
        day: toDayKey(now),
      }

      setRecords((current) => [record, ...current])
      return record
    },
    [playOptions],
  )

  const payRecord = useCallback((id: string, method: PayableMethod) => {
    setRecords((current) =>
      current.map((record) => {
        if (record.id !== id) return record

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
    setRecords((current) =>
      current.map((record) =>
        record.id === id && !record.endedAt && getPendingAmount(record) === 0
          ? { ...record, endedAt: new Date().toISOString() }
          : record,
      ),
    )
  }, [])

  const extend = useCallback(
    (id: string, minutes: number) => {
      setRecords((current) =>
        current.map((record) => {
          if (record.id !== id || record.endedAt) return record

          const now = Date.now()
          const accrued = getAdditionalMinutes(record, now)
          const oldEnd = new Date(record.scheduledEndAt).getTime()
          const nextStart = Math.max(now, oldEnd)
          const nextAmount = record.amount + minutes * extensionPricePerMinute

          return {
            ...record,
            overtimeMinutes: accrued,
            scheduledEndAt: new Date(nextStart + minutes * 60_000).toISOString(),
            contractedMinutes: record.contractedMinutes + minutes,
            amount: nextAmount,
            paymentStatus: getPaidAmount(record) >= nextAmount ? 'paid' : 'pending',
            extensions: record.extensions + 1,
          }
        }),
      )
    },
    [extensionPricePerMinute],
  )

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
