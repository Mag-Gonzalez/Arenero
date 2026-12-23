import {
  DEFAULT_CASH_BASE,
  PAYMENT_METHOD_LABEL,
  SOON_THRESHOLD_MINUTES,
} from './config'
import type {
  CashAuditSnapshot,
  CashAuditStatus,
  ChildRecord,
  Payment,
  PaymentMethod,
  PaymentState,
  TimeState,
} from './types'

const pad = (value: number) => String(value).padStart(2, '0')

export const toDayKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const formatTime = (iso: string) => {
  const date = new Date(iso)
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export const formatClock = (date: Date | number) => {
  const value = typeof date === 'number' ? new Date(date) : date
  return `${pad(value.getHours())}:${pad(value.getMinutes())}:${pad(value.getSeconds())}`
}

export const formatDateLabel = (date: Date | number) => {
  const value = typeof date === 'number' ? new Date(date) : date
  return new Intl.DateTimeFormat('es-CO', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
    .format(value)
    .replace('.', '')
    .toUpperCase()
}

export const formatDateTime = (iso: string | null) => {
  if (!iso) return 'Sin fecha registrada'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Sin fecha registrada'
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value)

export const formatRemaining = (ms: number) => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return hours > 0
    ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`
}

export const isCancelled = (record: ChildRecord) => Boolean(record.cancelledAt)

export const isAdaptationActive = (record: ChildRecord) =>
  Boolean(record.adaptation && record.adaptation.status === 'pending' && !record.cancelledAt && !record.endedAt)

export const isAdaptationDue = (record: ChildRecord, nowMs: number) =>
  isAdaptationActive(record) && new Date(record.adaptation!.endsAt).getTime() <= nowMs

export const isSaleConfirmed = (record: ChildRecord) => {
  if (isCancelled(record)) return false
  if (record.adaptation && record.adaptation.status !== 'confirmed') return false
  return true
}

export const getTimeState = (record: ChildRecord, nowMs: number): TimeState => {
  if (record.endedAt || record.cancelledAt) return 'retired'

  const diff = new Date(record.scheduledEndAt).getTime() - nowMs
  if (diff <= 0) return 'expired'
  if (diff <= SOON_THRESHOLD_MINUTES * 60_000) return 'soon'
  return 'available'
}

export const getRemainingMs = (record: ChildRecord, nowMs: number) =>
  record.endedAt ? 0 : Math.max(0, new Date(record.scheduledEndAt).getTime() - nowMs)

export const getAdditionalMinutes = (record: ChildRecord, nowMs: number) => {
  const finish = record.endedAt ? new Date(record.endedAt).getTime() : nowMs
  const scheduled = new Date(record.scheduledEndAt).getTime()
  return record.overtimeMinutes + Math.max(0, Math.floor((finish - scheduled) / 60_000))
}

export const getPayments = (record: ChildRecord): Payment[] =>
  Array.isArray(record.payments) ? record.payments : []

export const getPaidAmount = (record: ChildRecord) =>
  getPayments(record).reduce((total, payment) => total + (Number(payment.amount) || 0), 0)

export const getPendingAmount = (record: ChildRecord) =>
  Math.max(0, Math.round((Number(record.amount) || 0) - getPaidAmount(record)))

export const getPaymentState = (record: ChildRecord): PaymentState => {
  const paid = getPaidAmount(record)
  if (paid <= 0) return 'pending'
  if (getPendingAmount(record) > 0) return 'partial'
  return 'paid'
}

export const getCollected = (records: ChildRecord[]) =>
  records.filter(isSaleConfirmed).reduce((total, record) => total + getPaidAmount(record), 0)

export const getByMethod = (records: ChildRecord[], method: PaymentMethod) =>
  records.filter(isSaleConfirmed).reduce(
    (total, record) =>
      total +
      getPayments(record)
        .filter((payment) => payment.method === method)
        .reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0),
    0,
  )

export const getCashTotal = (records: ChildRecord[]) => getByMethod(records, 'cash')

export const getTransferTotal = (records: ChildRecord[]) => getByMethod(records, 'transfer')

export const getPending = (records: ChildRecord[]) =>
  records.filter(isSaleConfirmed).reduce((total, record) => total + getPendingAmount(record), 0)

export const getPaymentMethods = (record: ChildRecord): PaymentMethod[] =>
  getPayments(record).map((payment) => payment.method)

export const hasTransferPayment = (record: ChildRecord): boolean =>
  getPayments(record).some((payment) => payment.method === 'transfer')

export const describePaymentMethods = (record: ChildRecord) => {
  const methods = getPayments(record)
  if (methods.length === 0) return '—'
  return methods.map((payment) => PAYMENT_METHOD_LABEL[payment.method]).join(' · ')
}

export const PAYMENT_STATE_LABEL: Record<PaymentState, string> = {
  paid: 'Pagado',
  partial: 'Parcial',
  pending: 'Pendiente',
}

export const STATE_LABEL: Record<TimeState, string> = {
  available: 'En juego',
  soon: 'Por vencer',
  expired: 'Vencido',
  retired: 'Retirado',
}

export const isYellowService = (record: ChildRecord): boolean =>
  record.optionId === 'amarillo' || record.color.toUpperCase() === '#FFDC00'

export const isPinkService = (record: ChildRecord): boolean =>
  record.optionId === 'rosado' || record.color.toUpperCase() === '#FF65B3'

export const getQrPaymentsCount = (records: ChildRecord[]): number =>
  records.filter(isSaleConfirmed).reduce(
    (total, record) =>
      total + getPayments(record).filter((payment) => payment.method === 'transfer').length,
    0,
  )

export const computeCashAuditSnapshot = (
  records: ChildRecord[],
  cashBase: number,
): CashAuditSnapshot => {
  const cashTotal = getCashTotal(records)
  const transferTotal = getTransferTotal(records)
  const unspecifiedTotal = getByMethod(records, 'unspecified')
  const safeBase =
    Number.isFinite(cashBase) && cashBase >= 0 ? Math.round(cashBase) : DEFAULT_CASH_BASE

  return {
    totalChildren: records.filter(isSaleConfirmed).length,
    yellowCount: records.filter((r) => isSaleConfirmed(r) && isYellowService(r)).length,
    pinkCount: records.filter((r) => isSaleConfirmed(r) && isPinkService(r)).length,
    qrPaymentsCount: getQrPaymentsCount(records),
    cashTotal,
    transferTotal,
    unspecifiedTotal,
    collectedTotal: cashTotal + transferTotal,
    pendingTotal: getPending(records),
    cashBase: safeBase,
    expectedCashInBox: safeBase + cashTotal,
  }
}

export const evaluateCashDifference = (
  countedCash: number,
  expectedCashInBox: number,
): { difference: number; status: CashAuditStatus } => {
  const difference = Math.round(countedCash) - Math.round(expectedCashInBox)
  const status: CashAuditStatus =
    difference === 0 ? 'balanced' : difference < 0 ? 'shortage' : 'surplus'
  return { difference, status }
}

export const formatAuditDateTime = (iso: string) => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Sin fecha'
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} · ${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`
}

export const formatDayKeyLabel = (dayKey: string) => {
  const [year, month, day] = dayKey.split('-').map(Number)
  if (!year || !month || !day) return dayKey
  return formatDateLabel(new Date(year, month - 1, day))
}

export const AUDIT_STATUS_LABEL: Record<CashAuditStatus, string> = {
  balanced: 'Caja cuadrada',
  shortage: 'Faltante',
  surplus: 'Sobrante',
}
