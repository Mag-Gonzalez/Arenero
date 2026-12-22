import { useState } from 'react'
import { ArrowRight, BookOpen, Calculator, Menu, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { GoldenSparkle } from './ops/BrandMotifs'

const navItems = [
  { label: 'El cuaderno', href: '/#vision' },
  { label: 'Sistemas', href: '/#sistemas' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  const resolveHref = (href: string) =>
    href.startsWith('/#') && location.pathname === '/' ? href.slice(1) : href

  return (
    <header className="ak-header-bar sticky top-0 z-50">
      <div className="mx-auto flex h-[66px] max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          aria-label="Arenero Kids — Inicio"
          onClick={() => setOpen(false)}
          className="ak-logo-enter group flex shrink-0 items-center gap-2.5 rounded-xl"
        >
          <img
            src="/images/arenero-logo.png"
            alt="Arenero Kids"
            className="h-[54px] w-auto select-none object-contain drop-shadow-[0_3px_6px_rgba(122,62,14,0.22)] transition-transform duration-200 group-hover:scale-[1.03]"
          />
          <span className="hidden flex-col leading-none sm:flex">
            <span className="font-brand text-[14px] font-semibold tracking-wide text-body">
              Arenero Kids
            </span>
            <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-muted">
              <GoldenSparkle className="size-3" />
              Parques de arena
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-1 rounded-full border border-[#e5c27b] bg-[#fffaf0] p-1 shadow-[inset_0_1px_2px_rgba(130,78,22,0.07)] md:flex"
        >
          {navItems.map((item) => (
            <a
              key={item.label}
              href={resolveHref(item.href)}
              className="rounded-full px-3.5 py-1.5 text-xs font-extrabold text-muted transition-colors hover:bg-[#fdefd1] hover:text-body"
            >
              {item.label}
            </a>
          ))}
          <Link
            to="/panel/arqueo"
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold text-muted transition-colors hover:bg-[#fdefd1] hover:text-body"
          >
            <Calculator className="size-3.5 text-brand" aria-hidden="true" />
            <span>Arqueo</span>
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/panel"
            className="ak-btn-primary font-brand hidden items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-semibold sm:inline-flex"
          >
            <BookOpen className="size-4" aria-hidden="true" />
            <span>Abrir cuaderno</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            className="ak-btn-sand grid size-10 place-items-center rounded-full text-body md:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-navigation"
          className="nb-fade-in border-t border-[#e8c682] bg-[#fffdf7] px-4 py-3 md:hidden"
        >
          <nav aria-label="Navegación móvil" className="mx-auto flex max-w-md flex-col gap-1.5">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={resolveHref(item.href)}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-bold text-body hover:bg-[#fff3d6]"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/panel/arqueo"
              onClick={() => setOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm font-bold text-body hover:bg-[#fff3d6]"
            >
              Arqueo de caja
            </Link>
            <Link
              to="/panel"
              onClick={() => setOpen(false)}
              className="ak-btn-primary font-brand mt-1.5 inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold"
            >
              <span>Abrir cuaderno diario</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
