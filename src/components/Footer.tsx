import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="bg-[#1f1a17] px-5 pt-14 pb-8 text-[#fff9ef] sm:px-7 lg:px-10">
      <div className="mx-auto max-w-[1600px]">
        <div className="grid gap-10 border-b border-white/12 pb-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <img
              src="/images/arenero-logo.png"
              alt="Arenero Kids"
              className="h-16 w-auto object-contain sm:h-20"
              loading="lazy"
            />
            <p className="landing-display mt-6 max-w-[900px] text-[clamp(2.2rem,5.5vw,5rem)] font-extrabold">
              La arena es el inicio.
              <span className="block text-[#FFD52B]">La diversión, el resto.</span>
            </p>
          </div>

          <div className="flex flex-col gap-3 text-sm font-bold">
            <a href="#espacios" className="inline-flex items-center gap-2 text-[#fff9ef]/78 transition-colors hover:text-[#FFD52B]">
              Espacios <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            <a href="#experiencias" className="inline-flex items-center gap-2 text-[#fff9ef]/78 transition-colors hover:text-[#FFD52B]">
              Experiencias <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            <a href="#marca" className="inline-flex items-center gap-2 text-[#fff9ef]/78 transition-colors hover:text-[#FFD52B]">
              La marca <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            <Link to="/panel" className="inline-flex items-center gap-2 text-[#fff9ef]/78 transition-colors hover:text-[#FFD52B]">
              Acceso equipo <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 text-[12px] font-semibold tracking-[0.04em] text-[#fff9ef]/48 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Arenero Kids. Parques infantiles de arena.</p>
          <p>Hecho con color, juego y cuidado.</p>
        </div>
      </div>
    </footer>
  )
}
