export type PaymentStatus = 'paid' | 'pending'

export type PayableMethod = 'cash' | 'transfer'

export type PaymentMethod = PayableMethod | 'unspecified'

export type Payment = {
  id: string
  amount: number
  method: PaymentMethod
  paidAt: string | null
}

export type PaymentState = 'paid' | 'partial' | 'pending'

export type PlayOption = {
  id: string
  label: string
  minutes: number
  color: string
  colorName: string
  price: number
  hint: string
}

export type ChildRecord = {
  id: string
  name: string
  optionId: string
  color: string
  colorName: string
  startedAt: string
  scheduledEndAt: string
  endedAt: string | null
  contractedMinutes: number
  amount: number
  paymentStatus: PaymentStatus
  payments: Payment[]
  overtimeMinutes: number
  extensions: number
  day: string
}

export type TimeState = 'available' | 'soon' | 'expired' | 'retired'

export type NewRecordInput = {
  name: string
  optionId: string
  amount: number
  paymentStatus: PaymentStatus
  paymentMethod?: PayableMethod
}

export type TariffConfig = {
  optionPrices: Record<string, number>
  extensionPricePerMinute: number
}

export type CashAuditStatus = 'balanced' | 'shortage' | 'surplus'

export type CashAuditSnapshot = {
  totalChildren: number
  yellowCount: number
  pinkCount: number
  qrPaymentsCount: number
  cashTotal: number
  transferTotal: number
  unspecifiedTotal: number
  collectedTotal: number
  pendingTotal: number
  cashBase: number
  expectedCashInBox: number
}

export type CashAudit = CashAuditSnapshot & {
  id: string
  day: string
  createdAt: string
  countedCash: number
  difference: number
  status: CashAuditStatus
  deliveredBy: string
  receivedBy: string
  notes: string
}

export type NewCashAuditInput = {
  countedCash: number
  deliveredBy: string
  receivedBy: string
  notes?: string
}
