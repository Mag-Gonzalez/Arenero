import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { EXPERIENCES, MARQUEE_WORDS, PARK_SLIDES } from '../data/landing'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap } from '../lib/gsap'
import { Reveal } from './Reveal'

export function ExperienceGallery() {
  const marqueeRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const [activePreview, setActivePreview] = useState(EXPERIENCES[0])
  const [previewPos, setPreviewPos] = useState({ x: 0, y: 0 })
  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => {
    const track = marqueeRef.current
    if (!track || reducedMotion) return
    const tween = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 })
    return () => { tween.kill() }
  }, [reducedMotion])

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    setPreviewPos({ x: e.clientX, y: e.clientY })
  }

  return (
    <>
      {/* Marquee ribbon */}
      <div className="overflow-hidden border-y border-[#1f1a17]/10 bg-[#FF7900] py-4 text-[#fff9ef]">
        <div ref={marqueeRef} className="landing-marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
              {MARQUEE_WORDS.map((word, i) => (
                <span
                  key={`${copy}-${word}`}
                  className="flex items-center gap-7 pr-7 font-display text-[15px] font-extrabold tracking-[0.04em] uppercase sm:text-base"
                >
                  {word}
                  <span
                    className="inline-block size-2.5 rounded-full"
                    style={{ backgroundColor: ['#FFD52B', '#FFB3D9', '#BFE8A6', '#A9D4FF', '#fff9ef', '#FFD52B'][i % 6] }}
                    aria-hidden="true"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Selected experiences list (reference "Selected work" DNA) */}
      <section id="experiencias" className="relative bg-[#fff9ef] px-5 py-18 sm:px-7 sm:py-24 lg:px-10">
        <div className="mx-auto max-w-[1600px]">
          <Reveal>
            <div className="grid gap-8 border-b border-[#1f1a17]/14 pb-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-end">
              <div>
                <p className="landing-kicker text-[#FF7900]">Experiencias Arenero Kids</p>
                <h2 className="landing-display mt-5 max-w-[980px] text-[clamp(2.6rem,6.2vw,5.6rem)] font-extrabold text-[#1f1a17]">
                  Espacios hechos
                  <span className="block text-[#2457C5]">para jugar en serio.</span>
                </h2>
              </div>
              <p className="max-w-[420px] text-base leading-relaxed font-medium text-[#5a514a] lg:justify-self-end">
                Arena, color y libertad para explorar. Cada visita es una mezcla de juego, imaginación y momentos en familia.
              </p>
            </div>
          </Reveal>

          <div className="relative mt-2" onMouseMove={handleMove} onMouseLeave={() => setShowPreview(false)}>
            {/* Hover preview (desktop) */}
            <div
              className="landing-cursor-preview hidden lg:block"
              style={{
                opacity: showPreview ? 1 : 0,
                transform: `translate(${previewPos.x + 18}px, ${previewPos.y - 140}px) scale(${showPreview ? 1 : 0.92})`,
                transition: 'opacity 220ms ease, transform 120ms linear',
              }}
              aria-hidden="true"
            >
              <img src={activePreview.image} alt="" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent p-3">
                <span className="text-[10px] font-extrabold tracking-[0.18em] text-white/90 uppercase">
                  {activePreview.category}
                </span>
              </div>
            </div>

            {EXPERIENCES.map((item, i) => (
              <Reveal key={item.id} delay={i * 0.04}>
                <a
                  href="#galeria"
                  className="landing-row group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-6 sm:gap-8 sm:py-7 lg:grid-cols-[72px_minmax(0,1fr)_180px_180px_48px]"
                  onMouseEnter={() => { setActivePreview(item); setShowPreview(true) }}
                  onFocus={() => { setActivePreview(item) }}
                >
                  <span className="landing-index font-display text-sm font-bold text-[#1f1a17]/38">
                    0{i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="landing-display block text-[clamp(1.7rem,4vw,3.5rem)] font-extrabold text-[#1f1a17] transition-transform duration-300 group-hover:translate-x-2">
                      {item.name}
                    </span>
                    <span className="mt-2 block text-sm font-medium text-[#6a625b] lg:hidden">
                      {item.note}
                    </span>
                  </span>
                  <span className="hidden text-sm font-semibold text-[#5a514a] lg:block">{item.note}</span>
                  <span className="hidden items-center justify-end gap-3 lg:flex">
                    <span className="rounded-full border border-[#1f1a17]/14 px-3 py-1.5 text-[11px] font-extrabold tracking-[0.12em] text-[#1f1a17]/72 uppercase">
                      {item.category}
                    </span>
                    <span className="size-3 rounded-full" style={{ backgroundColor: item.color }} aria-hidden="true" />
                  </span>
                  <span className="flex justify-end">
                    <span className="grid size-10 place-items-center rounded-full border border-[#1f1a17]/14 text-[#1f1a17] transition-all duration-300 group-hover:rotate-45 group-hover:border-[#FF7900] group-hover:bg-[#FF7900] group-hover:text-[#fff9ef]">
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </span>
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Photo gallery - protagonists */}
      <section id="galeria" className="bg-[#1f1a17] px-5 py-18 text-[#fff9ef] sm:px-7 sm:py-24 lg:px-10">
        <div className="mx-auto max-w-[1600px]">
          <Reveal>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="landing-kicker text-[#FFD52B]">La vida en el parque</p>
                <h2 className="landing-display mt-5 text-[clamp(2.2rem,5.4vw,4.8rem)] font-extrabold">
                  Momentos reales.
                  <span className="block text-[#FF8A24]">Diversión real.</span>
                </h2>
              </div>
              <p className="max-w-[360px] text-sm leading-relaxed font-medium text-[#fff9ef]/68">
                Fotos de nuestros espacios y del ambiente que viven las familias en Arenero Kids.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-4 md:grid-cols-12 md:grid-rows-[minmax(220px,28vw)_minmax(220px,28vw)]">
            <Reveal className="landing-photo-card rounded-[28px] md:col-span-7 md:row-span-2">
              <div className="relative h-full min-h-[340px]">
                <img src={PARK_SLIDES[0].image} alt={PARK_SLIDES[0].alt} className="absolute inset-0" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1f1a17]/60 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 p-6 sm:p-8">
                  <span className="landing-kicker text-[#FFD52B]">01 / Espacio</span>
                  <p className="landing-display mt-2 text-3xl font-extrabold sm:text-5xl">{PARK_SLIDES[0].name}</p>
                </div>
              </div>
            </Reveal>

            <Reveal className="landing-photo-card rounded-[28px] md:col-span-5" delay={0.06}>
              <div className="relative h-full min-h-[260px]">
                <img src={PARK_SLIDES[1].image} alt={PARK_SLIDES[1].alt} className="absolute inset-0" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1f1a17]/55 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 p-6">
                  <span className="landing-kicker text-[#FFB3D9]">02 / Espacio</span>
                  <p className="landing-display mt-2 text-2xl font-extrabold sm:text-3xl">{PARK_SLIDES[1].name}</p>
                </div>
              </div>
            </Reveal>

            <Reveal className="landing-photo-card rounded-[28px] md:col-span-5" delay={0.12}>
              <div className="relative h-full min-h-[260px]">
                <img src={PARK_SLIDES[2].image} alt={PARK_SLIDES[2].alt} className="absolute inset-0" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1f1a17]/55 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 p-6">
                  <span className="landing-kicker text-[#BFE8A6]">03 / Experiencia</span>
                  <p className="landing-display mt-2 text-2xl font-extrabold sm:text-3xl">{PARK_SLIDES[2].name}</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  )
}
