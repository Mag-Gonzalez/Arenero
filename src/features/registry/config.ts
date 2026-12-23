import type { PaymentMethod, PlayOption, TariffConfig } from './types'

/**
 *  * Opciones y tarifas configurables para la operación real del parque.
 *  * Amarillo (#FFDC00): 20 minutos - Rosado (#FF65B3): 40 minutos.
 * Azul (#2563EB): reservado exclusivamente para la marca de transferencia QR.
 */
export const PLAY_OPTIONS: PlayOption[] = [
  {
    id: 'amarillo',
    label: '20 min',
    minutes: 20,
    color: '#FFDC00',
    colorName: 'Amarillo',
    price: 10000,
    hint: 'Bloque corto',
  },
  {
    id: 'rosado',
    label: '40 min',
    minutes: 40,
    color: '#FF65B3',
    colorName: 'Rosado',
    price: 18000,
    hint: 'Bloque largo',
  },
]

export const TRANSFER_MARK_COLOR = '#2563EB'

export const EXTENSION_OPTIONS = [10, 20, 40] as const
export const ADAPTATION_MINUTES = 10
export const ADAPTATION_COUNTS_TOWARD_CONTRACT = false
export const EXTENSION_PRICE_PER_MINUTE = 500
export const EXTENSION_20_MIN_PRICE = 5000
export const SOON_THRESHOLD_MINUTES = 5
export const DEFAULT_CASH_BASE = 200000
export const NOTIFY_BEFORE_MINUTES = 5
export const NOTIFICATIONS_API_BASE = (import.meta.env.VITE_NOTIFICATIONS_API_BASE as string | undefined) || 'http://localhost:8787'
export const STORAGE_KEY = 'arenero-kids:park-registry:v1'
export const TARIFF_STORAGE_KEY = 'arenero-kids:park-tariffs:v1'
export const CASH_BASE_STORAGE_KEY = 'arenero-kids:cash-base:v1'
export const CASH_AUDITS_STORAGE_KEY = 'arenero-kids:cash-audits:v1'

export const DEFAULT_TARIFFS: TariffConfig = {
  optionPrices: Object.fromEntries(PLAY_OPTIONS.map((item) => [item.id, item.price])),
  extensionPricePerMinute: EXTENSION_PRICE_PER_MINUTE,
}

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cash: 'Efectivo',
  transfer: 'Transferencia QR',
  unspecified: 'Sin especificar',
}
