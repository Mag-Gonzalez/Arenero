import { Link } from 'react-router-dom'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-charcoal text-cream">
      <div className="sand-grain absolute inset-0 opacity-40" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-14">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <Logo tone="light" />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-cream/60">
              Espacios de juego con arena, imaginación y sistemas que acompañan el crecimiento de
              cada parque.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-10 gap-y-3 text-sm font-semibold">
            <a href="/#sistemas" className="text-cream/70 transition-colors hover:text-orange">
              Sistemas
            </a>
            <a href="/#vision" className="text-cream/70 transition-colors hover:text-orange">
              Visión
            </a>
            <Link to="/panel" className="text-cream/70 transition-colors hover:text-orange">
              Panel
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-cream/15 pt-6 text-[10px] uppercase tracking-[0.18em] text-cream/40 sm:flex-row sm:justify-between">
          <span>© 2026 Arenero Kids · Etapa de validación visual</span>
          <span>Imágenes provisionales · no corresponden a un parque real</span>
        </div>
      </div>
    </footer>
  )
}
