import {
  ArrowLeft,
  BookOpen,
  Calculator,
  Calendar,
  Clock3,
  History,
  PanelRightClose,
  PanelRightOpen,
  Plus,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { formatClock, formatDateLabel } from '../../features/registry/utils'
import { GoldenSparkle } from './BrandMotifs'

type OpsHeaderProps = {
  now: number
  onNew: () => void
  entryPanelOpen?: boolean
  onToggleEntryPanel?: () => void
}

export function OpsHeader({
  now,
  onNew,
  entryPanelOpen,
  onToggleEntryPanel,
}: OpsHeaderProps) {
  const location = useLocation()
  const inHistory = location.pathname.includes('historial')
  const inAudit = location.pathname.includes('arqueo')
  const inNotebook = !inHistory && !inAudit

  return (
    <header className="ak-header-bar sticky top-0 z-30">
      <div className="mx-auto flex h-[62px] max-w-[1920px] items-center justify-between gap-3 px-4 xl:px-6">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
          <Link
            to="/"
            className="group inline-flex items-center gap-1.5 rounded-full border border-[#e6c580] bg-[#fffdf7] px-2.5 py-1.5 text-xs font-bold text-muted shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-all hover:-translate-x-0.5 hover:border-[#dcb85e] hover:bg-[#fff6da] hover:text-body"
            aria-label="Volver al inicio"
            title="Volver al inicio"
          >
            <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden="true" />
            <span className="hidden sm:inline">Inicio</span>
          </Link>

          <Link
            to="/"
            aria-label="Arenero Kids - Volver al inicio"
            className="ak-logo-enter group relative flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-offset-4"
          >
            <img
              src="/images/arenero-logo.png"
              alt="Arenero Kids"
              className="h-[52px] w-auto select-none object-contain drop-shadow-[0_3px_6px_rgba(122,62,14,0.22)] transition-transform duration-200 group-hover:scale-[1.03]"
            />
            <span className="hidden flex-col leading-none sm:flex">
              <span className="font-brand text-[13px] font-semibold tracking-wide text-body">
                Cuaderno diario
              </span>
              <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-muted">
                <GoldenSparkle className="size-3" />
                Gestión del parque
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-2.5 rounded-full border border-[#e6c580] bg-[#fffdf7] px-3.5 py-1.5 text-xs shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_0_rgba(220,178,94,0.28)] md:flex">
            <span className="inline-flex items-center gap-1.5 font-bold text-body">
              <Calendar className="size-3.5 text-brand" aria-hidden="true" />
              <span className="tabular">{formatDateLabel(now)}</span>
            </span>
            <span className="h-3.5 w-px bg-[#ead2a1]" aria-hidden="true" />
            <span className="tabular font-brand inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted">
              <Clock3 className="size-3.5 text-gold" aria-hidden="true" />
              {formatClock(new Date(now))}
            </span>
          </div>
        </div>

        <nav className="flex items-center gap-2" aria-label="Navegación del sistema">
          <div className="flex items-center gap-1 rounded-full border border-[#e5c27b] bg-[#fffaf0] p-1 shadow-[inset_0_1px_2px_rgba(130,78,22,0.08)]">
            <Link
              to="/panel"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                inNotebook
                  ? 'ak-btn-cocoa text-white'
                  : 'text-muted hover:bg-[#fdefd1] hover:text-body'
              }`}
              aria-current={inNotebook ? 'page' : undefined}
            >
              <BookOpen className="size-3.5" aria-hidden="true" />
              <span>Cuaderno</span>
            </Link>
            <Link
              to="/panel/arqueo"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                inAudit
                  ? 'ak-btn-cocoa text-white'
                  : 'text-muted hover:bg-[#fdefd1] hover:text-body'
              }`}
              aria-current={inAudit ? 'page' : undefined}
            >
              <Calculator className="size-3.5" aria-hidden="true" />
              <span>Arqueo</span>
            </Link>
            <Link
              to="/panel/historial"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                inHistory
                  ? 'ak-btn-cocoa text-white'
                  : 'text-muted hover:bg-[#fdefd1] hover:text-body'
              }`}
              aria-current={inHistory ? 'page' : undefined}
            >
              <History className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Historial</span>
            </Link>
          </div>

          {onToggleEntryPanel ? (
            <>
              <button
                type="button"
                onClick={onToggleEntryPanel}
                className={`hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold lg:inline-flex ${
                  entryPanelOpen ? 'ak-btn-sand text-muted' : 'ak-btn-primary'
                }`}
                aria-expanded={entryPanelOpen}
                title={
                  entryPanelOpen ? 'Contraer panel de ingreso' : 'Abrir panel de ingreso (N)'
                }
              >
                {entryPanelOpen ? (
                  <>
                    <PanelRightClose className="size-3.5 text-brand" aria-hidden="true" />
                    <span>Ocultar ingreso</span>
                  </>
                ) : (
                  <>
                    <PanelRightOpen className="size-3.5" aria-hidden="true" />
                    <span>Nuevo ingreso</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onNew}
                className="ak-btn-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold lg:hidden"
              >
                <Plus className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
                <span>Ingreso</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onNew}
              className="ak-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
            >
              <Plus className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
              <span className="hidden sm:inline">Nuevo ingreso</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  )
}
