import {
  CASH_AUDITS_STORAGE_KEY,
  CASH_BASE_STORAGE_KEY,
  DEFAULT_CASH_BASE,
  DEFAULT_TARIFFS,
  PLAY_OPTIONS,
  STORAGE_KEY,
  TARIFF_STORAGE_KEY,
} from './config'
import type {
  CashAudit,
  CashAuditStatus,
  ChildRecord,
  Payment,
  PaymentMethod,
  PaymentStatus,
  PayableMethod,
  PlayOption,
  TariffConfig,
} from './types'
import { toDayKey } from './utils'

const option = (id: string, options: PlayOption[] = PLAY_OPTIONS) => {
  const found = options.find((item) => item.id === id)
  if (!found) throw new Error(`Opción de juego desconocida: ${id}`)
  return found
}

const makePayment = (
  id: string,
  amount: number,
  method: PaymentMethod,
  paidAt: string | null,
): Payment => ({ id, amount, method, paidAt })

const makeRecord = (
  id: string,
  name: string,
  optionId: string,
  startOffset: number,
  payment: PaymentStatus,
  endOffset: number | null,
  overtimeMinutes = 0,
  today = new Date(),
  method?: PayableMethod,
  options: PlayOption[] = PLAY_OPTIONS,
): ChildRecord => {
  const chosen = option(optionId, options)
  const startedAt = new Date(today.getTime() + startOffset * 60_000)
  const payments =
    payment === 'paid' && method
      ? [
          makePayment(
            `demo-pay-${id}`,
            chosen.price,
            method,
            new Date(startedAt.getTime() + 60_000).toISOString(),
          ),
        ]
      : []

  return {
    id,
    name,
    optionId,
    color: chosen.color,
    colorName: chosen.colorName,
    startedAt: startedAt.toISOString(),
    scheduledEndAt: new Date(startedAt.getTime() + chosen.minutes * 60_000).toISOString(),
    endedAt:
      endOffset === null
        ? null
        : new Date(today.getTime() + endOffset * 60_000).toISOString(),
    contractedMinutes: chosen.minutes,
    amount: chosen.price,
    paymentStatus: payment,
    payments,
    overtimeMinutes,
    extensions: 0,
    day: toDayKey(today),
    guardianEmail: null,
    emailConsent: false,
    adaptation: null,
    cancelledAt: null,
    notificationState: 'none',
  }
}

export const createDemoRecords = (
  today = new Date(),
  options: PlayOption[] = PLAY_OPTIONS,
): ChildRecord[] => [
  makeRecord('demo-sofia', 'Sofía Ramírez', 'rosado', -24, 'paid', null, 0, today, 'cash', options),
  makeRecord('demo-mateo', 'Mateo Cruz', 'amarillo', -17, 'pending', null, 0, today, undefined, options),
  makeRecord('demo-valentina', 'Valentina Ríos', 'amarillo', -25, 'pending', null, 0, today, undefined, options),
  makeRecord('demo-lucas', 'Lucas Herrera', 'rosado', -12, 'paid', null, 0, today, 'transfer', options),
  makeRecord('demo-martin', 'Martín Gómez', 'amarillo', -52, 'paid', -30, 0, today, 'transfer', options),
  makeRecord('demo-emma', 'Emma Salazar', 'rosado', -74, 'paid', -32, 0, today, 'cash', options),
]

const isPaymentMethod = (value: unknown): value is PaymentMethod =>
  value === 'cash' || value === 'transfer' || value === 'unspecified'

const normalizePayment = (value: unknown, index: number): Payment | null => {
  if (!value || typeof value !== 'object') return null
  const raw = value as Partial<Payment>
  const amount = Number(raw.amount)
  if (!Number.isFinite(amount) || amount < 0) return null

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : `legacy-payment-${index}`,
    amount,
    method: isPaymentMethod(raw.method) ? raw.method : 'unspecified',
    paidAt: typeof raw.paidAt === 'string' ? raw.paidAt : null,
  }
}

/**
 * Adapta registros de versiones anteriores sin descartar información.
 * Un registro pagado sin método se conserva como "Sin especificar".
 */
export const normalizeRecord = (value: unknown): ChildRecord | null => {
  if (!value || typeof value !== 'object') return null
  const raw = value as Partial<ChildRecord> & { payments?: unknown }
  if (typeof raw.id !== 'string' || typeof raw.name !== 'string') return null

  const fallbackOption = PLAY_OPTIONS[0]
  const startedAt =
    typeof raw.startedAt === 'string' ? raw.startedAt : new Date().toISOString()
  const amount = Number(raw.amount)
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : fallbackOption.price

  const payments = Array.isArray(raw.payments)
    ? raw.payments
        .map((payment, index) => normalizePayment(payment, index))
        .filter((payment): payment is Payment => payment !== null)
    : []

  if (payments.length === 0 && raw.paymentStatus === 'paid') {
    payments.push(makePayment(`legacy-${raw.id}`, safeAmount, 'unspecified', null))
  }

  const paidAmount = payments.reduce((total, payment) => total + payment.amount, 0)
  const paymentStatus: PaymentStatus = paidAmount >= safeAmount ? 'paid' : 'pending'

  const defaults: ChildRecord = {
    id: raw.id,
    name: raw.name,
    optionId: fallbackOption.id,
    color: fallbackOption.color,
    colorName: fallbackOption.colorName,
    startedAt,
    scheduledEndAt: new Date(
      new Date(startedAt).getTime() + fallbackOption.minutes * 60_000,
    ).toISOString(),
    endedAt: null,
    contractedMinutes: fallbackOption.minutes,
    amount: safeAmount,
    paymentStatus,
    payments,
    overtimeMinutes: 0,
    extensions: 0,
    day: toDayKey(new Date(startedAt)),
    guardianEmail: null,
    emailConsent: false,
    adaptation: null,
    cancelledAt: null,
    notificationState: 'none',
  }

  const merged = { ...defaults, ...raw } as ChildRecord
  const contractedMinutes =
    Number(raw.contractedMinutes) > 0
      ? Number(raw.contractedMinutes)
      : defaults.contractedMinutes

  // Normalizar al código real del parque: Amarillo (#FFDC00, 20 min) o Rosado (#FF65B3, 40 min)
  const resolvedOption =
    raw.optionId === 'amarillo' || raw.color?.toUpperCase() === '#FFDC00'
      ? PLAY_OPTIONS[0]
      : raw.optionId === 'rosado' || raw.color?.toUpperCase() === '#FF65B3'
        ? PLAY_OPTIONS[1]
        : contractedMinutes <= 25
          ? PLAY_OPTIONS[0]
          : PLAY_OPTIONS[1]

  const rawAny = raw as any
  const adaptationRaw = rawAny.adaptation && typeof rawAny.adaptation === 'object' ? rawAny.adaptation : null
  const adaptation = adaptationRaw && typeof adaptationRaw.startedAt === 'string' && typeof adaptationRaw.endsAt === 'string'
    ? {
        startedAt: adaptationRaw.startedAt,
        endsAt: adaptationRaw.endsAt,
        status: adaptationRaw.status === 'confirmed' || adaptationRaw.status === 'cancelled' ? adaptationRaw.status : 'pending',
        resolvedAt: typeof adaptationRaw.resolvedAt === 'string' ? adaptationRaw.resolvedAt : null,
        countsTowardContract: Boolean(adaptationRaw.countsTowardContract),
      }
    : null

  return {
    ...merged,
    optionId: resolvedOption.id,
    color: resolvedOption.color,
    colorName: resolvedOption.colorName,
    amount: safeAmount,
    paymentStatus,
    payments,
    startedAt,
    day: typeof raw.day === 'string' ? raw.day : defaults.day,
    contractedMinutes,
    overtimeMinutes:
      Number(raw.overtimeMinutes) >= 0
        ? Number(raw.overtimeMinutes)
        : defaults.overtimeMinutes,
    extensions:
      Number(raw.extensions) >= 0 ? Number(raw.extensions) : defaults.extensions,
    guardianEmail: typeof rawAny.guardianEmail === 'string' && rawAny.guardianEmail.trim() ? rawAny.guardianEmail.trim() : null,
    emailConsent: Boolean(rawAny.emailConsent),
    adaptation,
    cancelledAt: typeof rawAny.cancelledAt === 'string' ? rawAny.cancelledAt : null,
    notificationState: rawAny.notificationState === 'scheduled' || rawAny.notificationState === 'sent' || rawAny.notificationState === 'failed' ? rawAny.notificationState : 'none',
  }
}

export const loadRecords = (): ChildRecord[] => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        const migrated = parsed
          .map(normalizeRecord)
          .filter((record): record is ChildRecord => record !== null)
        saveRecords(migrated)
        return migrated
      }
    }
  } catch {
    // Si el almacenamiento no está disponible, se usa la demo en memoria.
  }

  const seeded = createDemoRecords()
  saveRecords(seeded)
  return seeded
}

export const saveRecords = (records: ChildRecord[]) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  } catch {
    // El prototipo sigue funcionando aunque LocalStorage esté bloqueado.
  }
}

export const loadTariffs = (): TariffConfig => {
  try {
    const raw = window.localStorage.getItem(TARIFF_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TariffConfig>
      const optionPrices: Record<string, number> = { ...DEFAULT_TARIFFS.optionPrices }
      if (parsed.optionPrices && typeof parsed.optionPrices === 'object') {
        for (const item of PLAY_OPTIONS) {
          const val = Number(parsed.optionPrices[item.id])
          if (Number.isFinite(val) && val >= 0) optionPrices[item.id] = val
        }
      }
      const ext = Number(parsed.extensionPricePerMinute)
      return {
        optionPrices,
        extensionPricePerMinute:
          Number.isFinite(ext) && ext >= 0 ? ext : DEFAULT_TARIFFS.extensionPricePerMinute,
      }
    }
  } catch {
    // Si el almacenamiento no está disponible, usar tarifas por defecto.
  }
  return {
    optionPrices: { ...DEFAULT_TARIFFS.optionPrices },
    extensionPricePerMinute: DEFAULT_TARIFFS.extensionPricePerMinute,
  }
}

export const saveTariffs = (tariffs: TariffConfig) => {
  try {
    window.localStorage.setItem(TARIFF_STORAGE_KEY, JSON.stringify(tariffs))
  } catch {
    // Ignorar error de almacenamiento.
  }
}

export const loadCashBase = (todayKey: string): number => {
  try {
    const raw = window.localStorage.getItem(CASH_BASE_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as { day?: unknown; amount?: unknown }
      const amount = Number(parsed.amount)
      if (parsed.day === todayKey && Number.isFinite(amount) && amount >= 0) {
        return Math.round(amount)
      }
    }
  } catch {
    // Usar base predeterminada si el almacenamiento falla.
  }
  return DEFAULT_CASH_BASE
}

export const saveCashBase = (todayKey: string, amount: number) => {
  try {
    window.localStorage.setItem(
      CASH_BASE_STORAGE_KEY,
      JSON.stringify({ day: todayKey, amount: Math.max(0, Math.round(amount)) }),
    )
  } catch {
    // Ignorar error de almacenamiento.
  }
}

const isAuditStatus = (value: unknown): value is CashAuditStatus =>
  value === 'balanced' || value === 'shortage' || value === 'surplus'

const normalizeCashAudit = (value: unknown): CashAudit | null => {
  if (!value || typeof value !== 'object') return null
  const raw = value as Partial<CashAudit>
  if (typeof raw.id !== 'string' || typeof raw.createdAt !== 'string') return null

  const num = (field: unknown, fallback = 0) => {
    const parsed = Number(field)
    return Number.isFinite(parsed) ? parsed : fallback
  }

  const cashBase = Math.max(0, num(raw.cashBase, DEFAULT_CASH_BASE))
  const cashTotal = Math.max(0, num(raw.cashTotal))
  const transferTotal = Math.max(0, num(raw.transferTotal))
  const expectedCashInBox = Math.max(0, num(raw.expectedCashInBox, cashBase + cashTotal))
  const countedCash = Math.max(0, num(raw.countedCash))
  const difference = num(raw.difference, countedCash - expectedCashInBox)
  const status: CashAuditStatus = isAuditStatus(raw.status)
    ? raw.status
    : difference === 0
      ? 'balanced'
      : difference < 0
        ? 'shortage'
        : 'surplus'

  return {
    id: raw.id,
    day: typeof raw.day === 'string' ? raw.day : toDayKey(new Date(raw.createdAt)),
    createdAt: raw.createdAt,
    totalChildren: Math.max(0, num(raw.totalChildren)),
    yellowCount: Math.max(0, num(raw.yellowCount)),
    pinkCount: Math.max(0, num(raw.pinkCount)),
    qrPaymentsCount: Math.max(0, num(raw.qrPaymentsCount)),
    cashTotal,
    transferTotal,
    unspecifiedTotal: Math.max(0, num(raw.unspecifiedTotal)),
    collectedTotal: Math.max(0, num(raw.collectedTotal, cashTotal + transferTotal)),
    pendingTotal: Math.max(0, num(raw.pendingTotal)),
    cashBase,
    expectedCashInBox,
    countedCash,
    difference,
    status,
    deliveredBy: typeof raw.deliveredBy === 'string' ? raw.deliveredBy : '',
    receivedBy: typeof raw.receivedBy === 'string' ? raw.receivedBy : '',
    notes: typeof raw.notes === 'string' ? raw.notes : '',
  }
}

export const loadCashAudits = (): CashAudit[] => {
  try {
    const raw = window.localStorage.getItem(CASH_AUDITS_STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        return parsed
          .map(normalizeCashAudit)
          .filter((item): item is CashAudit => item !== null)
      }
    }
  } catch {
    // Si falla el almacenamiento, comenzar con historial vacío.
  }
  return []
}

export const saveCashAudits = (audits: CashAudit[]) => {
  try {
    window.localStorage.setItem(CASH_AUDITS_STORAGE_KEY, JSON.stringify(audits))
  } catch {
    // Ignorar error de almacenamiento.
  }
}
