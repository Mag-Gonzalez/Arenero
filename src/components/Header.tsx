import { useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Logo } from './Logo'

const navItems = [
  { label: 'Sistemas', href: '/#sistemas' },
  { label: 'Visión', href: '/#vision' },
  { label: 'Panel', href: '/panel' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  const resolveHref = (href: string) =>
    href.startsWith('/#') && location.pathname === '/' ? href.slice(1) : href

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 lg:px-8">
      <div className="relative mx-auto max-w-7xl">
        <div className="flex h-16 items-center justify-between rounded-full border border-charcoal/10 bg-cream px-4 sm:px-5">
          <Link to="/" aria-label="Arenero Kids — Inicio" onClick={() => setOpen(false)}>
            <Logo />
          </Link>

          <nav aria-label="Navegación principal" className="hidden items-center gap-8 md:flex">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={resolveHref(item.href)}
                className="text-[13px] font-semibold text-charcoal/65 transition-colors duration-200 hover:text-orange"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/panel"
              className="hidden items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-[13px] font-bold text-cream transition-colors duration-200 hover:bg-orange sm:inline-flex"
            >
              Ingresar
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              className="grid size-10 place-items-center rounded-full border border-charcoal/10 bg-sand/50 text-charcoal md:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        <div
          id="mobile-navigation"
          className={`${open ? 'block' : 'hidden'} absolute inset-x-0 top-[4.5rem] rounded-3xl border border-charcoal/10 bg-cream p-4 md:hidden`}
        >
          <nav aria-label="Navegación móvil" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={resolveHref(item.href)}
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-3 text-sm font-semibold text-charcoal/75 transition-colors hover:bg-sand/60 hover:text-orange"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/panel"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-between rounded-2xl bg-charcoal px-4 py-3 text-sm font-bold text-cream"
            >
              Ingresar al sistema
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}
