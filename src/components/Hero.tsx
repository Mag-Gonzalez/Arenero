import { useLayoutEffect, useRef } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap } from '../lib/gsap'

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    const element = root.current
    if (!element || reducedMotion) return

    const context = gsap.context(() => {
      gsap.fromTo(
        '.hero-image',
        { scale: 1.08 },
        { scale: 1, duration: 1.8, ease: 'power2.out' },
      )
      gsap.fromTo(
        '.hero-animate',
        { autoAlpha: 0, y: 30 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 1,
          stagger: 0.09,
          ease: 'power3.out',
          delay: 0.15,
        },
      )
      gsap.fromTo(
        '.hero-line',
        { scaleX: 0 },
        { scaleX: 1, duration: 1.1, ease: 'power3.out', delay: 0.45 },
      )
    }, element)

    return () => context.revert()
  }, [reducedMotion])

  return (
    <section
      ref={root}
      id="inicio"
      className="relative min-h-[100svh] scroll-mt-24 overflow-hidden bg-charcoal text-cream"
    >
      <div className="absolute inset-0">
        <img
          src="/images/hero-sand-play.jpg"
          alt="Niños construyendo castillos de arena con juguetes"
          width={1920}
          height={1280}
          fetchPriority="high"
          className="hero-image h-full w-full object-cover object-[center_58%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(37,37,32,0.88)_0%,rgba(37,37,32,0.54)_48%,rgba(37,37,32,0.18)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(37,37,32,0.82)_0%,rgba(37,37,32,0.1)_52%,rgba(37,37,32,0.25)_100%)]" />
        <div className="sand-grain absolute inset-0" />
      </div>

      <div className="relative mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-end px-5 pb-12 pt-28 sm:px-8 sm:pb-14 lg:px-14 lg:pb-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-end">
          <div className="max-w-6xl">
            <div className="hero-animate mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-cream/75 sm:text-[11px]">
              <span className="inline-flex items-center gap-2">
                <span className="size-2 rounded-full bg-orange" aria-hidden="true" />
                Etapa 01 · Prototipo visual
              </span>
              <span className="hidden h-px w-10 bg-cream/30 sm:block" aria-hidden="true" />
              <span>Parques infantiles de arena</span>
            </div>

            <h1 className="font-display text-[clamp(3.2rem,9.2vw,8.8rem)] font-semibold leading-[0.86] tracking-[-0.07em]">
              <span className="hero-animate block">Más diversión.</span>
              <span className="hero-animate block text-sand">Menos preocupaciones.</span>
            </h1>

            <p className="hero-animate mt-6 max-w-sm border-l-2 border-orange pl-4 text-base font-medium leading-relaxed text-cream/90 lg:hidden">
              Una nueva forma de gestionar la diversión.
            </p>
          </div>

          <div className="hero-animate hidden lg:block lg:pb-2">
            <p className="border-l-2 border-orange pl-5 text-lg font-medium leading-relaxed text-cream/90">
              Una nueva forma de gestionar la diversión.
            </p>
          </div>
        </div>

        <div className="hero-line mt-9 h-px w-full origin-left bg-cream/25" aria-hidden="true" />

        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="hero-animate max-w-xl space-y-4">
            <p className="text-sm leading-relaxed text-cream/70 sm:text-[15px]">
              Un primer vistazo al ecosistema que estamos preparando para los parques de arena
              Arenero Kids.
            </p>
            <a
              href="#sistemas"
              className="group inline-flex items-center gap-3 rounded-full bg-orange px-6 py-3 text-sm font-bold text-cream transition-transform duration-300 hover:-translate-y-0.5"
            >
              Explorar los sistemas
              <ArrowUpRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>

          <div className="hero-animate flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-cream/50">
            Desliza para explorar
            <ArrowDownRight className="size-4" aria-hidden="true" />
          </div>
        </div>
      </div>

      <p className="absolute right-5 bottom-4 z-10 text-[9px] uppercase tracking-[0.2em] text-cream/40 sm:right-8 lg:right-14">
        Imagen provisional · reemplazable
      </p>
    </section>
  )
}
