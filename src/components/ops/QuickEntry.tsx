import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  Check,
  CornerDownLeft,
  Mail,
  PanelRightClose,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react'
import type { NewRecordInput, PayableMethod, PaymentStatus } from '../../features/registry/types'
import { useRegistry } from '../../features/registry/useRegistry'
import { formatCurrency, formatTime } from '../../features/registry/utils'
import { ADAPTATION_MINUTES } from '../../features/registry/config'
import { useNow } from '../../hooks/useNow'
import { GoldenSparkle } from './BrandMotifs'
import { PaymentMethodPicker } from './PaymentMethodPicker'

type QuickEntryProps = {
  variant?: 'panel' | 'drawer'
  focusSignal?: number
  onClose: () => void
  onSubmit: (input: NewRecordInput) => void
}

const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

export function QuickEntry({
  variant = 'panel',
  focusSignal = 0,
  onClose,
  onSubmit,
}: QuickEntryProps) {
  const now = useNow()
  const { playOptions, extensionPricePerMinute, updateTariffs, resetTariffs } = useRegistry()
  const [name, setName] = useState('')
  const [optionId, setOptionId] = useState(playOptions[0].id)
  const [customAmount, setCustomAmount] = useState<string | null>(null)
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('pending')
  const [paymentMethod, setPaymentMethod] = useState<PayableMethod | ''>('')
  const [isAdaptation, setIsAdaptation] = useState(false)
  const [guardianEmail, setGuardianEmail] = useState('')
  const [emailConsent, setEmailConsent] = useState(false)
  const [error, setError] = useState('')
  const [savedNotice, setSavedNotice] = useState('')
  const [editingTariffs, setEditingTariffs] = useState(false)
  const [tariffDraft, setTariffDraft] = useState<Record<string, string>>({})
  const [extDraft, setExtDraft] = useState(String(extensionPricePerMinute))
  const nameRef = useRef<HTMLInputElement>(null)

  const option = playOptions.find((item) => item.id === optionId) ?? playOptions[0]
  const amountValue = customAmount ?? String(option.price)

  useEffect(() => {
    if (variant === 'drawer' || focusSignal > 0) {
      const frame = requestAnimationFrame(() => nameRef.current?.focus())
      return () => cancelAnimationFrame(frame)
    }
  }, [variant, focusSignal])

  useEffect(() => {
    if (!savedNotice) return
    const timer = window.setTimeout(() => setSavedNotice(''), 2800)
    return () => window.clearTimeout(timer)
  }, [savedNotice])

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (editingTariffs) {
          setEditingTariffs(false)
          return
        }
        if (variant === 'drawer') onClose()
        return
      }

      const target = event.target as HTMLElement | null
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return

      if (variant === 'drawer') {
        const index = Number(event.key) - 1
        if (index >= 0 && index < playOptions.length) {
          event.preventDefault()
          setOptionId(playOptions[index].id)
          setCustomAmount(null)
        }

        if (event.key.toLowerCase() === 'p') {
          setPaymentStatus((current) => (current === 'paid' ? 'pending' : 'paid'))
        }
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [variant, onClose, playOptions, editingTariffs])

  const openTariffEditor = () => {
    setTariffDraft(Object.fromEntries(playOptions.map((item) => [item.id, String(item.price)])))
    setExtDraft(String(extensionPricePerMinute))
    setEditingTariffs((value) => !value)
  }

  const saveTariffChanges = () => {
    const nextPrices: Record<string, number> = {}
    for (const item of playOptions) {
      const parsed = Number(tariffDraft[item.id])
      nextPrices[item.id] = Number.isFinite(parsed) && parsed >= 0 ? parsed : item.price
    }
    const parsedExt = Number(extDraft)
    updateTariffs({
      optionPrices: nextPrices,
      extensionPricePerMinute:
        Number.isFinite(parsedExt) && parsedExt >= 0 ? parsedExt : extensionPricePerMinute,
    })
    setCustomAmount(null)
    setEditingTariffs(false)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) {
      setError('Escribe el nombre del niñ@ para registrar el ingreso.')
      nameRef.current?.focus()
      return
    }

    if (paymentStatus === 'paid' && !paymentMethod) {
      setError('Selecciona Efectivo o Transferencia QR.')
      return
    }

    const cleanEmail = guardianEmail.trim().toLowerCase()
    if (cleanEmail && !isValidEmail(cleanEmail)) {
      setError('Escribe un correo valido o deja el campo vacio.')
      return
    }
    if (emailConsent && !cleanEmail) {
      setError('Para enviar notificaciones, ingresa el correo del acudiente.')
      return
    }

    onSubmit({
      name: cleanName,
      optionId: option.id,
      amount: Number(amountValue),
      paymentStatus,
      paymentMethod: paymentStatus === 'paid' ? paymentMethod || undefined : undefined,
      guardianEmail: cleanEmail || undefined,
      emailConsent: Boolean(cleanEmail && emailConsent),
      adaptation: isAdaptation,
    })

    if (variant === 'drawer') {
      onClose()
      return
    }

    setName('')
    setCustomAmount(null)
    setPaymentStatus('pending')
    setPaymentMethod('')
    setGuardianEmail('')
    setEmailConsent(false)
    setIsAdaptation(false)
    setError('')
    setSavedNotice(`¡Listo! ${cleanName} entró a la arena`)
    requestAnimationFrame(() => nameRef.current?.focus())
  }

  const scheduled = new Date(now + option.minutes * 60_000)

  const formBody = (
    <div className="flex h-full flex-col">
      {/* Cabecera ilustrada con el balde morado de Arenero Kids */}
      <div className="relative flex items-center justify-between overflow-hidden border-b-2 border-[#eed9ae] bg-gradient-to-r from-[#fff8e6] via-[#fef1d4] to-[#fce7be] px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <img
            src="/images/arenero-bucket.png"
            alt=""
            className="h-9 w-auto shrink-0 select-none object-contain drop-shadow-[0_2px_4px_rgba(120,65,16,0.18)]"
          />
          <div>
            <h2 id="quick-entry-title" className="font-brand text-[16px] font-semibold leading-tight text-body">
              Nuevo ingreso
            </h2>
            <p className="text-[11px] font-semibold text-muted">Anota y elige el tiempo</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid size-7 place-items-center rounded-full border border-[#e3c284] bg-[#fffdf8] text-muted transition-colors hover:bg-[#fff2d4] hover:text-body"
          aria-label={variant === 'panel' ? 'Contraer panel de ingreso' : 'Cerrar registro'}
          title={variant === 'panel' ? 'Contraer panel' : 'Cerrar'}
        >
          {variant === 'panel' ? (
            <PanelRightClose className="size-3.5" aria-hidden="true" />
          ) : (
            <X className="size-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      <form onSubmit={submit} className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-4">
        <div>
          <label htmlFor={`child-name-${variant}`} className="text-xs font-extrabold text-body">
            Nombre del niñ@
          </label>
          <input
            id={`child-name-${variant}`}
            ref={nameRef}
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setError('')
            }}
            placeholder="Ej. Camila Torres"
            className="mt-1.5 w-full rounded-xl border-2 border-[#e7ca91] bg-white px-3.5 py-2 text-sm font-bold text-body outline-none transition-colors placeholder:font-semibold placeholder:text-muted/60 focus:border-brand focus:bg-[#fffef9]"
            autoComplete="off"
          />
        </div>

        <div className="rounded-2xl border-2 border-[#ead09c] bg-[#fff9ea] p-3">
          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={isAdaptation}
              onChange={(e) => setIsAdaptation(e.target.checked)}
              className="mt-0.5 size-4 rounded border-[#d8b36a] text-brand accent-[#D7267A]"
            />
            <span>
              <span className="flex items-center gap-1.5 text-xs font-extrabold text-body">
                <Sparkles className="size-3.5 text-brand" aria-hidden="true" />
                Período de adaptación
              </span>
              <span className="mt-0.5 block text-[11px] font-semibold leading-snug text-muted">
                Inicia con {ADAPTATION_MINUTES} minutos para evaluar si el niñ@ se queda. Se confirmará antes de contar como venta.
              </span>
            </span>
          </label>
        </div>

        <fieldset>
          <div className="flex items-center justify-between gap-2">
            <legend className="text-xs font-extrabold text-body">Tiempo y marcador</legend>
            <button
              type="button"
              onClick={openTariffEditor}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold text-muted transition-colors hover:bg-[#fae8c0] hover:text-body"
            >
              <SlidersHorizontal className="size-3" aria-hidden="true" />
              <span>{editingTariffs ? 'Cerrar tarifas' : 'Tarifas'}</span>
            </button>
          </div>

          {editingTariffs && (
            <div className="nb-fade-in mt-2 rounded-2xl border-2 border-[#e6c788] bg-[#fff8e7] p-3">
              <div className="grid grid-cols-2 gap-2">
                {playOptions.map((item) => (
                  <label key={item.id} className="block">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold text-muted">
                      <span
                        className="size-2.5 rounded-full border border-black/15"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      {item.minutes} min
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="500"
                      value={tariffDraft[item.id] ?? String(item.price)}
                      onChange={(event) =>
                        setTariffDraft((prev) => ({ ...prev, [item.id]: event.target.value }))
                      }
                      className="tabular mt-1 w-full rounded-lg border border-[#e2c280] bg-white px-2 py-1 text-xs font-bold text-body outline-none focus:border-brand"
                    />
                  </label>
                ))}
              </div>
              <label className="mt-2 block">
                <span className="text-[11px] font-bold text-muted">Minuto adicional ($)</span>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={extDraft}
                  onChange={(event) => setExtDraft(event.target.value)}
                  className="tabular mt-1 w-full rounded-lg border border-[#e2c280] bg-white px-2 py-1 text-xs font-bold text-body outline-none focus:border-brand"
                />
              </label>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetTariffs()
                    setCustomAmount(null)
                    setEditingTariffs(false)
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-muted hover:text-body"
                >
                  <RotateCcw className="size-3" aria-hidden="true" />
                  Restaurar
                </button>
                <button
                  type="button"
                  onClick={saveTariffChanges}
                  className="ak-btn-cocoa rounded-full px-3 py-1 text-[11px] font-bold text-white"
                >
                  Guardar tarifas
                </button>
              </div>
            </div>
          )}

          {/* Dos fichas táctiles grandes 20 min Amarillo / 40 min Rosado */}
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            {playOptions.map((item) => {
              const selected = item.id === option.id
              const isYellow = item.id === 'amarillo'
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setOptionId(item.id)
                    setCustomAmount(null)
                    setError('')
                  }}
                  className={`group relative flex flex-col items-start overflow-hidden rounded-2xl border-2 px-3 pt-4 pb-3 text-left transition-all ${
                    selected
                      ? isYellow
                        ? 'ak-choice-pop border-[#d2aa00] bg-[#fff9cf] shadow-[0_4px_0_#d8b100]'
                        : 'ak-choice-pop border-[#dd418f] bg-[#ffedf6] shadow-[0_4px_0_#d43b88]'
                      : 'border-[#e7cc97] bg-[#fffdf8] shadow-[0_2px_0_rgba(216,177,102,0.38)] hover:-translate-y-0.5 hover:border-[#d9b266]'
                  }`}
                  aria-pressed={selected}
                >
                  <span
                    className="absolute inset-x-0 top-0 h-2"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="font-brand tabular text-[20px] font-bold leading-none text-body">
                      {item.minutes} min
                    </span>
                    {selected && (
                      <span
                        className="ak-check-pop grid size-5 place-items-center rounded-full shadow-xs"
                        style={{
                          backgroundColor: item.color,
                          color: isYellow ? '#3D1F14' : '#FFFFFF',
                        }}
                      >
                        <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <span className="mt-1 text-[11px] font-bold text-muted">{item.colorName}</span>
                  <span className="font-brand tabular mt-2 rounded-full bg-white/85 px-2 py-0.5 text-xs font-semibold text-body">
                    {formatCurrency(item.price)}
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor={`amount-${variant}`} className="text-xs font-extrabold text-body">
              Valor
            </label>
            <div className="mt-1.5 flex items-center overflow-hidden rounded-xl border-2 border-[#e7ca91] bg-white focus-within:border-brand">
              <span className="border-r border-[#f1e1c0] bg-[#fff8e8] px-2.5 py-1.5 text-xs font-extrabold text-muted">
                $
              </span>
              <input
                id={`amount-${variant}`}
                type="number"
                min="0"
                step="500"
                value={amountValue}
                onChange={(event) => setCustomAmount(event.target.value)}
                className="font-brand tabular w-full bg-transparent px-2.5 py-1.5 text-sm font-semibold text-body outline-none"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-extrabold text-body">Horario</p>
            <div className="mt-1.5 flex h-[38px] items-center justify-center rounded-xl border-2 border-[#eee0c0] bg-[#fff8e8] px-2.5">
              <span className="font-brand tabular text-[13px] font-semibold text-body">
                {formatTime(new Date(now).toISOString())} - {formatTime(scheduled.toISOString())}
              </span>
            </div>
          </div>
        </div>

        <div>
          <p className="text-xs font-extrabold text-body">Estado de pago</p>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-2xl border-2 border-[#e7ca91] bg-[#fff8e7] p-1">
            <button
              type="button"
              onClick={() => {
                setPaymentStatus('pending')
                setError('')
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all ${
                paymentStatus === 'pending'
                  ? 'bg-white text-body shadow-[0_2px_0_rgba(209,165,86,0.4)]'
                  : 'text-muted hover:text-body'
              }`}
              aria-pressed={paymentStatus === 'pending'}
            >
              <span className="size-2 rounded-full bg-body" aria-hidden="true" />
              <span>Pendiente</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPaymentStatus('paid')
                setError('')
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all ${
                paymentStatus === 'paid'
                  ? 'bg-white text-body shadow-[0_2px_0_rgba(209,165,86,0.4)]'
                  : 'text-muted hover:text-body'
              }`}
              aria-pressed={paymentStatus === 'paid'}
            >
              <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
              <span>Pagado</span>
            </button>
          </div>
        </div>

        {paymentStatus === 'paid' && (
          <div className="nb-fade-in rounded-2xl border-2 border-[#ead09c] bg-[#fff9ea] p-3">
            <p className="mb-2 text-xs font-extrabold text-body">Método de pago</p>
            <PaymentMethodPicker
              value={paymentMethod}
              onChange={(method) => {
                setPaymentMethod(method)
                setError('')
              }}
              name={`entry-payment-method-${variant}`}
              compact
            />
          </div>
        )}

        <div className="rounded-2xl border-2 border-[#ead09c] bg-[#fff9ea] p-3">
          <div className="flex items-center gap-1.5">
            <Mail className="size-3.5 text-muted" aria-hidden="true" />
            <p className="text-xs font-extrabold text-body">Correo del acudiente (opcional)</p>
          </div>
          <input
            type="email"
            value={guardianEmail}
            onChange={(e) => { setGuardianEmail(e.target.value); setError('') }}
            placeholder="correo@ejemplo.com"
            className="mt-2 w-full rounded-xl border border-[#e7ca91] bg-white px-3 py-2 text-xs font-semibold text-body outline-none placeholder:font-semibold placeholder:text-muted/60 focus:border-brand"
            autoComplete="off"
            inputMode="email"
          />
          <label className="mt-2 flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              checked={emailConsent}
              onChange={(e) => setEmailConsent(e.target.checked)}
              className="mt-0.5 size-4 rounded border-[#d8b36a] accent-[#D7267A]"
            />
            <span className="text-[11px] font-semibold leading-snug text-muted">
              Autorizo enviar notificaciones del servicio (aviso 5 min antes de la salida) a este correo.
            </span>
          </label>
          <p className="mt-1.5 text-[10px] font-semibold text-muted/80">No se muestra en el listado principal.</p>
        </div>

        {error && (
          <p className="nb-fade-in rounded-xl border border-danger/30 bg-danger-soft px-3 py-1.5 text-xs font-bold text-danger">
            {error}
          </p>
        )}

        {savedNotice && (
          <p className="nb-fade-in flex items-center gap-1.5 rounded-xl border border-success/30 bg-success-soft px-3 py-1.5 text-xs font-extrabold text-success">
            <GoldenSparkle className="size-3.5 shrink-0" />
            <span className="truncate">{savedNotice}</span>
          </p>
        )}

        <div className="mt-auto pt-1">
          <button
            type="submit"
            className="ak-btn-primary font-brand inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[15px] font-semibold tracking-wide"
          >
            <span>Registrar ingreso</span>
            <CornerDownLeft className="size-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  )

  if (variant === 'panel') {
    return (
      <aside
        aria-labelledby="quick-entry-title"
        className="ak-sheet nb-fade-in overflow-hidden lg:sticky lg:top-[76px]"
      >
        {formBody}
      </aside>
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#3d1f14]/35 backdrop-blur-[1.5px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-entry-title"
        className="nb-fade-in h-full w-full max-w-md border-l-2 border-[#e8c47a] bg-[#fffdf7] shadow-[0_12px_36px_rgba(61,31,20,0.28)]"
      >
        {formBody}
      </aside>
    </div>
  )
}
