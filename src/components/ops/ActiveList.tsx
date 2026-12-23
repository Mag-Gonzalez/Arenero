import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Eye, EyeOff, Search, X } from 'lucide-react'
import { TRANSFER_MARK_COLOR } from '../../features/registry/config'
import type { ChildRecord, TimeState } from '../../features/registry/types'
import { getPendingAmount, getTimeState, isAdaptationActive, isAdaptationDue, isCancelled } from '../../features/registry/utils'
import { GoldenSparkle } from './BrandMotifs'
import { ChildCard } from './ChildCard'

type Filter = 'all' | 'active' | 'expired' | 'pending' | 'retired'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'active', label: 'En arena' },
  { id: 'expired', label: 'Vencidos' },
  { id: 'pending', label: 'Pendientes' },
  { id: 'retired', label: 'Retirados' },
]

const PRIORITY: Record<TimeState, number> = {
  expired: 0,
  soon: 1,
  available: 2,
  retired: 3,
}

export type ActiveListAnimationSets = {
  entryIds: Set<string>
  paidIds: Set<string>
  qrIds: Set<string>
  retiredIds: Set<string>
}

type ActiveListProps = {
  records: ChildRecord[]
  now: number
  animationSets?: ActiveListAnimationSets
  disabledShortcut?: boolean
  onExtend: (id: string, minutes: number) => void
  onRetire: (id: string) => void
  onPay: (record: ChildRecord) => void
  onCorrect: (record: ChildRecord) => void
  onConfirmAdaptation?: (id: string) => void
  onCancelAdaptation?: (id: string) => void
  onRetryNotification?: (id: string) => void
  onEditGuardianEmail?: (id: string, email: string, consent: boolean) => void
}

export function ActiveList({
  records,
  now,
  animationSets,
  disabledShortcut = false,
  onExtend,
  onRetire,
  onPay,
  onCorrect,
  onConfirmAdaptation,
  onCancelAdaptation,
  onRetryNotification,
  onEditGuardianEmail,
}: ActiveListProps) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [hideRetired, setHideRetired] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (disabledShortcut) return

    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA'
      if (event.key === '/' && !typing) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [disabledShortcut])

  // Numero consecutivo estable de la jornada (orden cronologico real de llegada: 1, 2, 3...)
  const entryNumberMap = useMemo(() => {
    const ordered = [...records].sort(
      (a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime(),
    )
    const map = new Map<string, number>()
    ordered.forEach((record, index) => {
      map.set(record.id, index + 1)
    })
    return map
  }, [records])

  const isRetiredLike = (record: ChildRecord) => Boolean(record.endedAt || record.cancelledAt)

  const counts = useMemo(
    () => ({
      all: records.length,
      active: records.filter((record) => !isRetiredLike(record)).length,
      expired: records.filter(
        (record) => !isRetiredLike(record) && !isAdaptationActive(record) && getTimeState(record, now) === 'expired',
      ).length,
      pending: records.filter((record) => !isCancelled(record) && getPendingAmount(record) > 0).length,
      retired: records.filter((record) => isRetiredLike(record)).length,
    }),
    [records, now],
  )

  const handleFilterChange = (next: Filter) => {
    setFilter(next)
    if (next === 'retired') {
      setHideRetired(false)
    } else if (next === 'active') {
      setHideRetired(true)
    } else if (next === 'all') {
      setHideRetired(false)
    }
  }

  const handleToggleHideRetired = () => {
    setHideRetired((current) => {
      const next = !current
      if (next && filter === 'retired') setFilter('all')
      if (!next && filter === 'active') setFilter('all')
      return next
    })
  }

  const visible = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('es')

    return records
      .filter((record) => {
        const state = getTimeState(record, now)
        const matchesQuery = record.name.toLocaleLowerCase('es').includes(normalized)
        if (!matchesQuery) return false

        if (hideRetired && isRetiredLike(record) && filter !== 'retired') return false

        return (
          filter === 'all' ||
          (filter === 'active' && !isRetiredLike(record)) ||
          (filter === 'expired' && !isRetiredLike(record) && !isAdaptationActive(record) && state === 'expired') ||
          (filter === 'pending' && !isCancelled(record) && getPendingAmount(record) > 0) ||
          (filter === 'retired' && isRetiredLike(record))
        )
      })
      .sort((a, b) => {
        const aDue = isAdaptationDue(a, now) ? 1 : 0
        const bDue = isAdaptationDue(b, now) ? 1 : 0
        if (aDue !== bDue) return bDue - aDue
        const aAdapting = isAdaptationActive(a) ? 1 : 0
        const bAdapting = isAdaptationActive(b) ? 1 : 0
        if (aAdapting !== bAdapting) return bAdapting - aAdapting
        const stateA = getTimeState(a, now)
        const stateB = getTimeState(b, now)
        if (stateA !== stateB) return PRIORITY[stateA] - PRIORITY[stateB]
        if (stateA === 'retired' && stateB === 'retired') {
          return (
            new Date(b.endedAt ?? b.cancelledAt ?? b.scheduledEndAt).getTime() -
            new Date(a.endedAt ?? a.cancelledAt ?? a.scheduledEndAt).getTime()
          )
        }
        return new Date(a.scheduledEndAt).getTime() - new Date(b.scheduledEndAt).getTime()
      })
  }, [records, query, filter, hideRetired, now])

  return (
    <section
      className="ak-sheet flex min-h-[486px] flex-col overflow-hidden"
      aria-label="Cuaderno diario de registros"
    >
      {/* Cabecera del cuaderno */}
      <div className="flex flex-col gap-2.5 border-b-2 border-[#eed9ae] bg-gradient-to-r from-[#fff8e6] to-[#fef1d4] px-4 py-2.5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <GoldenSparkle className="size-4" />
            <h1 className="font-brand text-[16px] font-semibold tracking-tight text-body">
              Cuaderno del dia
            </h1>
          </div>

          <span className="h-4 w-px bg-[#e3c485]" aria-hidden="true" />

          <div
            className="flex flex-wrap items-center gap-1"
            role="group"
            aria-label="Filtros"
          >
            {FILTERS.map((item) => {
              const isSelected = filter === item.id && !(hideRetired && item.id === 'all')
              const isAlert = item.id === 'expired' && counts.expired > 0
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleFilterChange(item.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                    isSelected
                      ? 'ak-btn-cocoa text-white'
                      : isAlert
                        ? 'border border-danger/30 bg-danger-soft text-danger hover:bg-[#ffdcd7]'
                        : 'text-muted hover:bg-[#fae8c0] hover:text-body'
                  }`}
                  aria-pressed={isSelected}
                >
                  <span>{item.label}</span>
                  <span className="tabular text-[11px] opacity-85">{counts[item.id]}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleHideRetired}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
              hideRetired
                ? 'border border-body/30 bg-[#f2e2bf] text-body'
                : 'ak-btn-sand text-muted hover:text-body'
            }`}
            aria-pressed={hideRetired}
            title="Mostrar u ocultar niñ@s retirados en el cuaderno"
          >
            {hideRetired ? (
              <EyeOff className="size-3.5" aria-hidden="true" />
            ) : (
              <Eye className="size-3.5" aria-hidden="true" />
            )}
            <span>Ocultar retirados</span>
          </button>

          <label className="flex w-full items-center gap-1.5 rounded-full border-2 border-[#e6c88c] bg-[#fffdf8] px-3 py-1 transition-colors focus-within:border-brand focus-within:bg-white sm:w-48">
            <Search className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar niñ@..."
              className="w-full bg-transparent text-xs font-semibold text-body outline-none placeholder:text-muted/70"
              aria-label="Buscar niñ@ en el cuaderno"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-muted hover:text-body"
                aria-label="Limpiar busqueda"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : (
              <kbd className="rounded-full border border-[#e6c88c] bg-[#fff7e2] px-1.5 text-[10px] font-bold text-muted">
                /
              </kbd>
            )}
          </label>
        </div>
      </div>

      {visible.length > 0 ? (
        <div className="flex-1 bg-[#fffaf0]/65 p-3">
          {/* Guia visual discreta de lectura alineada con cada card */}
          <div
            aria-hidden="true"
            className="mb-1.5 hidden px-3.5 text-[10px] font-extrabold tracking-wider text-muted/80 uppercase md:grid md:grid-cols-[24px_minmax(130px,1.25fr)_118px_68px_minmax(108px,0.85fr)_78px_196px] md:items-center md:gap-2.5 2xl:grid-cols-[24px_minmax(160px,1.3fr)_124px_76px_minmax(120px,0.9fr)_88px_212px]"
          >
            <span className="text-center">#</span>
            <span>Niñ@</span>
            <span>Marcador y pago</span>
            <span>Salida</span>
            <span>Tiempo</span>
            <span>Valor</span>
            <span className="text-right">Acciones</span>
          </div>

          <div className="space-y-2" role="list" aria-label="Listado de niñ@s del dia">
            {visible.map((record) => (
              <div key={record.id} role="listitem">
                <ChildCard
                  record={record}
                  entryNumber={entryNumberMap.get(record.id) ?? 1}
                  state={getTimeState(record, now)}
                  now={now}
                  animations={
                    animationSets
                      ? {
                          animateEntry: animationSets.entryIds.has(record.id),
                          animatePay: animationSets.paidIds.has(record.id),
                          animateQr: animationSets.qrIds.has(record.id),
                          animateRetire: animationSets.retiredIds.has(record.id),
                        }
                      : undefined
                  }
                  onExtend={onExtend}
                  onRetire={onRetire}
                  onPay={onPay}
                  onCorrect={onCorrect}
                  onConfirmAdaptation={onConfirmAdaptation}
                  onCancelAdaptation={onCancelAdaptation}
                  onRetryNotification={onRetryNotification}
                  onEditGuardianEmail={onEditGuardianEmail}
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-10 text-center">
          <img
            src="/images/arenero-bucket.png"
            alt=""
            className="ak-sparkle-float h-28 w-auto select-none object-contain drop-shadow-[0_6px_12px_rgba(128,74,20,0.16)]"
          />
          <p className="font-brand text-base font-semibold text-body">
            Sin registros en esta vista
          </p>
          <p className="max-w-xs text-xs font-semibold text-muted">
            Cambia el filtro o la busqueda para ver los demas niñ@s del cuaderno.
          </p>
        </div>
      )}

      {/* Leyenda del cuaderno */}
      <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-[#f0dfc0] bg-[#fff8e7] px-4 py-2 text-[11px] font-semibold text-muted">
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
          <span className="nb-marker nb-marker-yellow py-0 text-[11px] font-bold text-body">
            20 min
          </span>
          <span className="nb-marker nb-marker-pink py-0 text-[11px] font-bold text-body">
            40 min
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-body" aria-hidden="true" />
            Pendiente
          </span>
          <span className="inline-flex items-center gap-1">
            <Check className="size-3.5 text-body" strokeWidth={3} aria-hidden="true" />
            Pagado
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-3 w-[3.5px] rounded-full"
              style={{ backgroundColor: TRANSFER_MARK_COLOR }}
              aria-hidden="true"
            />
            Transferencia QR
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3.5 w-6 rounded-[3px] bg-[#FFDC00]/45 border border-[#e6c200]/50" aria-hidden="true" />
            Resaltado = Retirado
          </span>
        </div>

        <span className="hidden text-[10.5px] font-semibold text-muted/85 sm:inline">
          Atajos: N ingreso / buscar
        </span>
      </footer>
    </section>
  )
}
