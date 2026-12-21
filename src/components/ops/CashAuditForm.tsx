import { useState, type FormEvent } from 'react'
import { Check, ClipboardCheck } from 'lucide-react'
import type { CashAuditSnapshot, NewCashAuditInput } from '../../features/registry/types'
import {
  AUDIT_STATUS_LABEL,
  evaluateCashDifference,
  formatCurrency,
} from '../../features/registry/utils'
import { CastleFlag, GoldenSparkle } from './BrandMotifs'

type CashAuditFormProps = {
  snapshot: CashAuditSnapshot
  onConfirm: (input: NewCashAuditInput) => void
}

export function CashAuditForm({ snapshot, onConfirm }: CashAuditFormProps) {
  const [countedText, setCountedText] = useState('')
  const [deliveredBy, setDeliveredBy] = useState('')
  const [receivedBy, setReceivedBy] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  const hasCount = countedText.trim() !== ''
  const parsedCount = hasCount ? Number(countedText) : Number.NaN
  const validCount = Number.isFinite(parsedCount) && parsedCount >= 0
  const evaluation = validCount
    ? evaluateCashDifference(parsedCount, snapshot.expectedCashInBox)
    : null

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()

    if (!validCount) {
      setError('Ingresa cuánto efectivo hay físicamente en la caja.')
      return
    }
    if (!deliveredBy.trim()) {
      setError('Escribe el nombre del empleado que entrega la caja.')
      return
    }
    if (!receivedBy.trim()) {
      setError('Escribe el nombre del empleado que recibe la caja.')
      return
    }

    onConfirm({
      countedCash: parsedCount,
      deliveredBy: deliveredBy.trim(),
      receivedBy: receivedBy.trim(),
      notes: notes.trim(),
    })

    setCountedText('')
    setDeliveredBy('')
    setReceivedBy('')
    setNotes('')
    setError('')
  }

  const formatSignedDiff = (difference: number) => {
    if (difference === 0) return formatCurrency(0)
    const sign = difference > 0 ? '+' : '-'
    return `${sign}${formatCurrency(Math.abs(difference))}`
  }

  return (
    <aside
      className="ak-sheet overflow-hidden lg:sticky lg:top-[76px]"
      aria-labelledby="audit-form-title"
    >
      <div className="flex items-center gap-2.5 border-b-2 border-[#eed9ae] bg-gradient-to-r from-[#fff8e6] via-[#fef1d4] to-[#fce7be] px-4 py-3">
        <img
          src="/images/arenero-bucket.png"
          alt=""
          className="h-9 w-auto shrink-0 select-none object-contain drop-shadow-[0_2px_4px_rgba(120,65,16,0.18)]"
        />
        <div>
          <h2
            id="audit-form-title"
            className="font-brand text-[16px] font-semibold leading-tight text-body"
          >
            Verificación y entrega de turno
          </h2>
          <p className="text-[11px] font-semibold text-muted">
            Cuenta el efectivo físico y registra el arqueo
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5 p-4">
        {/* Efectivo contado físicamente */}
        <div>
          <label htmlFor="audit-counted-cash" className="text-xs font-extrabold text-body">
            Efectivo contado físicamente en caja
          </label>
          <div className="mt-1.5 flex items-center overflow-hidden rounded-xl border-2 border-[#e7ca91] bg-white focus-within:border-brand focus-within:bg-[#fffef9]">
            <span className="border-r border-[#f1e1c0] bg-[#fff8e8] px-3 py-2 text-sm font-extrabold text-muted">
              $
            </span>
            <input
              id="audit-counted-cash"
              type="number"
              min="0"
              step="100"
              value={countedText}
              onChange={(event) => {
                setCountedText(event.target.value)
                setError('')
              }}
              placeholder="Ej. 218000"
              className="font-brand tabular w-full bg-transparent px-3 py-2 text-lg font-semibold text-body outline-none placeholder:font-sans placeholder:text-sm placeholder:font-semibold placeholder:text-muted/55"
            />
          </div>
        </div>

        {/* Resultado automático del cuadre */}
        {evaluation ? (
          <div
            data-testid="audit-diff-box"
            className={`nb-fade-in rounded-2xl border-2 px-3.5 py-2.5 ${
              evaluation.status === 'balanced'
                ? 'border-success/40 bg-success-soft'
                : evaluation.status === 'shortage'
                  ? 'border-danger/40 bg-danger-soft'
                  : 'border-[#e8b43c] bg-warning-soft'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-extrabold ${
                  evaluation.status === 'balanced'
                    ? 'text-success'
                    : evaluation.status === 'shortage'
                      ? 'text-danger'
                      : 'text-warning'
                }`}
              >
                {evaluation.status === 'balanced' && (
                  <span className="ak-check-pop grid size-4.5 place-items-center rounded-full bg-success text-white">
                    <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                )}
                {evaluation.status === 'shortage' && <CastleFlag className="size-3.5" animated />}
                {evaluation.status === 'surplus' && <GoldenSparkle className="size-4" />}
                <span>
                  {evaluation.status === 'balanced'
                    ? AUDIT_STATUS_LABEL.balanced
                    : evaluation.status === 'shortage'
                      ? 'Faltante de dinero'
                      : 'Sobrante de dinero'}
                </span>
              </span>

              <span
                data-testid="audit-diff-value"
                className={`font-brand tabular text-base font-bold ${
                  evaluation.status === 'balanced'
                    ? 'text-success'
                    : evaluation.status === 'shortage'
                      ? 'text-danger'
                      : 'text-warning'
                }`}
              >
                {formatSignedDiff(evaluation.difference)}
              </span>
            </div>

            <p className="tabular mt-1 text-[11px] font-semibold text-muted">
              Contado {formatCurrency(parsedCount)} − Esperado{' '}
              {formatCurrency(snapshot.expectedCashInBox)}
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-[#e7ca91] bg-[#fffaf0] px-3.5 py-2.5 text-xs font-semibold text-muted">
            Ingresa el dinero físico contado para verificar si la caja está cuadrada, tiene faltante
            o sobrante.
          </div>
        )}

        {/* Empleados del cambio de turno */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <label htmlFor="audit-delivered-by" className="text-xs font-extrabold text-body">
              Entrega la caja
            </label>
            <input
              id="audit-delivered-by"
              value={deliveredBy}
              onChange={(event) => {
                setDeliveredBy(event.target.value)
                setError('')
              }}
              placeholder="Ej. Laura Pérez"
              autoComplete="off"
              className="mt-1 w-full rounded-xl border-2 border-[#e7ca91] bg-white px-3 py-1.5 text-xs font-bold text-body outline-none transition-colors placeholder:font-semibold placeholder:text-muted/55 focus:border-brand"
            />
          </div>

          <div>
            <label htmlFor="audit-received-by" className="text-xs font-extrabold text-body">
              Recibe la caja
            </label>
            <input
              id="audit-received-by"
              value={receivedBy}
              onChange={(event) => {
                setReceivedBy(event.target.value)
                setError('')
              }}
              placeholder="Ej. Andrés Gómez"
              autoComplete="off"
              className="mt-1 w-full rounded-xl border-2 border-[#e7ca91] bg-white px-3 py-1.5 text-xs font-bold text-body outline-none transition-colors placeholder:font-semibold placeholder:text-muted/55 focus:border-brand"
            />
          </div>
        </div>

        {/* Observación opcional */}
        <div>
          <label htmlFor="audit-notes" className="text-xs font-extrabold text-body">
            Observación <span className="font-semibold text-muted">(opcional)</span>
          </label>
          <textarea
            id="audit-notes"
            rows={2}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Ej. Novedad en cambio, billetes pequeños o explicación de diferencia..."
            className="mt-1 w-full resize-none rounded-xl border-2 border-[#e7ca91] bg-white px-3 py-2 text-xs font-semibold text-body outline-none transition-colors placeholder:text-muted/55 focus:border-brand"
          />
        </div>

        {error && (
          <p className="nb-fade-in rounded-xl border border-danger/30 bg-danger-soft px-3 py-1.5 text-xs font-bold text-danger">
            {error}
          </p>
        )}

        <div className="pt-0.5">
          <button
            type="submit"
            className="ak-btn-primary font-brand inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[15px] font-semibold"
          >
            <ClipboardCheck className="size-4" aria-hidden="true" />
            <span>Registrar arqueo</span>
          </button>
          <p className="mt-2 text-center text-[11px] font-semibold text-muted">
            Guarda una foto exacta de este momento · No reinicia la jornada ni altera la base
          </p>
        </div>
      </form>
    </aside>
  )
}

