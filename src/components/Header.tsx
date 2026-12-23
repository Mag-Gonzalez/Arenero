import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const navItems = [
  { label: 'Espacios', href: '/#espacios' },
  { label: 'Experiencias', href: '/#experiencias' },
  { label: 'La marca', href: '/#marca' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const location = useLocation()

  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 24)
      const goingDown = y > lastY && y > 120
      setHidden(goingDown && !open)
      lastY = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onResize = () => {
      if (window.innerWidth >= 768) setOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [open])

  const resolveHref = (href: string) =>
    href.startsWith('/#') && location.pathname === '/' ? href.slice(1) : href

  const solid = scrolled || open

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-300 ${hidden ? '-translate-y-full' : 'translate-y-0'}`}
    >
      <div
        className={`transition-[background-color,border-color,box-shadow] duration-300 ${
          solid
            ? 'border-b border-[#1f1a17]/10 bg-[#fff9ef]/92 shadow-[0_10px_30px_-24px_rgba(31,26,23,0.45)] backdrop-blur-md'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-[78px] max-w-[1600px] items-center justify-between gap-4 px-5 sm:px-7 lg:px-10">
          <Link
            to="/"
            aria-label="Arenero Kids — Inicio"
            onClick={() => setOpen(false)}
            className="relative z-10 flex items-center gap-3"
          >
            <img
              src="/images/arenero-logo.png"
              alt="Arenero Kids"
              className="h-12 w-auto select-none object-contain drop-shadow-[0_4px_10px_rgba(20,16,14,0.22)] sm:h-14"
            />
            <span className={`hidden leading-none sm:block ${solid ? 'text-[#1f1a17]' : 'text-[#fff9ef]'}`}>
              <span className="landing-display block text-[18px] font-extrabold tracking-[-0.03em]">
                Arenero Kids
              </span>
              <span className="mt-1 block text-[10px] font-bold tracking-[0.22em] uppercase opacity-70">
                Parques infantiles
              </span>
            </span>
          </Link>

          <nav
            aria-label="Navegación principal"
            className={`landing-nav-pill absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full p-1.5 md:flex ${
              solid ? '' : 'border-white/20 bg-[#fff9ef]/14 text-[#fff9ef] shadow-none'
            }`}
          >
            {navItems.map((item) => (
              <a
                key={item.label}
                href={resolveHref(item.href)}
                className={`rounded-full px-4 py-2 text-[13px] font-bold transition-colors ${
                  solid
                    ? 'text-[#4f463f] hover:bg-[#f2e6cc] hover:text-[#1f1a17]'
                    : 'text-[#fff9ef]/88 hover:bg-white/12 hover:text-[#fff9ef]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/panel"
              className={`group hidden items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-extrabold transition-all sm:inline-flex ${
                solid
                  ? 'bg-[#1f1a17] text-[#fff9ef] hover:bg-[#FF7900]'
                  : 'border border-white/28 bg-white/10 text-[#fff9ef] backdrop-blur-md hover:bg-[#fff9ef] hover:text-[#1f1a17]'
              }`}
            >
              <span>Acceso equipo</span>
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={open}
              aria-controls="landing-mobile-nav"
              className={`grid size-11 place-items-center rounded-full border transition-colors md:hidden ${
                solid
                  ? 'border-[#1f1a17]/12 bg-white text-[#1f1a17]'
                  : 'border-white/25 bg-white/10 text-[#fff9ef] backdrop-blur-md'
              }`}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div
          id="landing-mobile-nav"
          className="border-b border-[#1f1a17]/10 bg-[#fff9ef]/96 px-5 py-5 backdrop-blur-md md:hidden"
        >
          <nav aria-label="Navegación móvil" className="mx-auto flex max-w-[1600px] flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={resolveHref(item.href)}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-base font-bold text-[#1f1a17] hover:bg-[#f2e6cc]"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/panel"
              onClick={() => setOpen(false)}
              className="mt-3 inline-flex items-center justify-between rounded-2xl bg-[#FF7900] px-4 py-3.5 text-base font-extrabold text-[#fff9ef]"
            >
              <span>Acceso equipo</span>
              <ArrowUpRight className="size-5" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
