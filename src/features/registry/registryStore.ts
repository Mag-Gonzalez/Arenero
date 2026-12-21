import { createContext } from 'react'
import type {
  CashAudit,
  ChildRecord,
  NewCashAuditInput,
  NewRecordInput,
  PayableMethod,
  PlayOption,
  TariffConfig,
} from './types'

export type RegistryContextValue = {
  records: ChildRecord[]
  todayRecords: ChildRecord[]
  todayKey: string
  playOptions: PlayOption[]
  extensionPricePerMinute: number
  cashBase: number
  cashAudits: CashAudit[]
  addRecord: (input: NewRecordInput) => ChildRecord
  payRecord: (id: string, method: PayableMethod) => void
  correctPaymentMethod: (recordId: string, paymentId: string, method: PayableMethod) => void
  retire: (id: string) => void
  extend: (id: string, minutes: number) => void
  updateTariffs: (next: TariffConfig) => void
  resetTariffs: () => void
  updateCashBase: (amount: number) => void
  resetCashBase: () => void
  addCashAudit: (input: NewCashAuditInput) => CashAudit
  resetDemo: () => void
}

export const RegistryContext = createContext<RegistryContextValue | null>(null)
