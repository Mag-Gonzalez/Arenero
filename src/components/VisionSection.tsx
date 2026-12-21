import { Reveal } from './Reveal'
import { SandMarquee } from './SandMarquee'

export function VisionSection() {
  return (
    <section id="vision" className="relative scroll-mt-24 overflow-hidden bg-cream py-20 sm:py-28">
      <div className="sand-grain absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-14">
        <Reveal>
          <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-orange">
            Nuestra premisa
          </p>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.5fr_0.8fr] lg:items-end">
            <h2 className="font-display text-[clamp(2.6rem,6.2vw,5.5rem)] font-semibold leading-[0.94] tracking-[-0.06em]">
              La arena también se gestiona.
            </h2>
            <p className="max-w-sm text-[15px] leading-relaxed text-charcoal/65">
              Menos papeleo, más tiempo para construir recuerdos. Diseñamos herramientas simples
              para que cada parque funcione con la misma energía que un castillo recién terminado.
            </p>
          </div>
        </Reveal>
      </div>

      <div className="relative mt-16">
        <SandMarquee />
      </div>
    </section>
  )
}
