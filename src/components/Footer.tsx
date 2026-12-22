import { Link } from 'react-router-dom'
import { GoldenSparkle } from './ops/BrandMotifs'

export function Footer() {
  return (
    <footer className="border-t-2 border-[#e7c278] bg-gradient-to-b from-[#fff7e4] to-[#fae9c6]">
      <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3.5">
            <img
              src="/images/arenero-logo.png"
              alt="Arenero Kids"
              className="h-12 w-auto select-none object-contain drop-shadow-[0_2px_5px_rgba(122,62,14,0.2)]"
            />
            <div>
              <p className="font-brand text-sm font-semibold text-body">Arenero Kids</p>
              <p className="mt-0.5 max-w-sm text-xs font-semibold text-muted">
                Más diversión en la arena, control claro en cada turno.
              </p>
            </div>
          </div>

          <nav
            aria-label="Enlaces del pie de página"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-extrabold text-muted"
          >
            <Link to="/panel" className="transition-colors hover:text-brand">
              Cuaderno diario
            </Link>
            <Link to="/panel/arqueo" className="transition-colors hover:text-brand">
              Arqueo de caja
            </Link>
            <Link to="/panel/historial" className="transition-colors hover:text-brand">
              Historial
            </Link>
          </nav>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-[#e8cfa0] pt-4 text-[11px] font-semibold text-muted sm:flex-row sm:items-center sm:justify-between">
          <span className="inline-flex items-center gap-1.5">
            <GoldenSparkle className="size-3" />© 2026 Arenero Kids · Sistema de gestión de parques
          </span>
          <span>Datos guardados localmente en el navegador</span>
        </div>
      </div>
    </footer>
  )
}
