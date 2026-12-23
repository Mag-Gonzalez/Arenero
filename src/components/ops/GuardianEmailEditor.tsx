import { useState } from 'react'
import { Mail, X } from 'lucide-react'
import type { ChildRecord } from '../../features/registry/types'

type GuardianEmailEditorProps = {
  record: ChildRecord
  onClose: () => void
  onSave: (email: string, consent: boolean) => void
}

const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

export function GuardianEmailEditor({ record, onClose, onSave }: GuardianEmailEditorProps) {
  const [email, setEmail] = useState(record.guardianEmail || '')
  const [consent, setConsent] = useState(record.emailConsent)
  const [error, setError] = useState('')

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const clean = email.trim().toLowerCase()
    if (clean && !isValidEmail(clean)) {
      setError('Escribe un correo valido o deja el campo vacio.')
      return
    }
    if (consent && !clean) {
      setError('Para enviar notificaciones, ingresa el correo del acudiente.')
      return
    }
    onSave(clean, Boolean(clean && consent))
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3d1f14]/35 p-4 backdrop-blur-[1.5px]" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="guardian-email-title" className="nb-fade-in w-full max-w-sm rounded-2xl border-2 border-[#e8c47a] bg-[#fffdf7] p-4 shadow-[0_12px_36px_rgba(61,31,20,0.28)]">
        <div className="flex items-center justify-between">
          <h2 id="guardian-email-title" className="flex items-center gap-1.5 font-brand text-base font-semibold text-body">
            <Mail className="size-4 text-brand" aria-hidden="true" />
            Correo de {record.name}
          </h2>
          <button type="button" onClick={onClose} className="grid size-7 place-items-center rounded-full text-muted hover:bg-[#fff2d4] hover:text-body" aria-label="Cerrar">
            <X className="size-4" />
          </button>
        </div>
        <p className="mt-1 text-[11px] font-semibold text-muted">El correo no se muestra en el listado principal.</p>
        <input
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError('') }}
          placeholder="correo@ejemplo.com"
          className="mt-3 w-full rounded-xl border-2 border-[#e7ca91] bg-white px-3 py-2 text-sm font-semibold text-body outline-none focus:border-brand"
          autoFocus
        />
        <label className="mt-2.5 flex cursor-pointer items-start gap-2">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 accent-[#D7267A]" />
          <span className="text-[11px] font-semibold leading-snug text-muted">Autorizo enviar notificaciones del servicio (aviso 5 min antes de la salida) a este correo.</span>
        </label>
        {error && <p className="mt-2 rounded-lg border border-danger/30 bg-danger-soft px-2.5 py-1.5 text-xs font-bold text-danger">{error}</p>}
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="ak-btn-sand rounded-full px-3.5 py-1.5 text-xs font-bold text-muted hover:text-body">Cancelar</button>
          <button type="submit" className="ak-btn-primary rounded-full px-4 py-1.5 text-xs font-bold">Guardar</button>
        </div>
      </form>
    </div>
  )
}
