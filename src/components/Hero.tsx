import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PARK_SLIDES } from '../data/landing'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap } from '../lib/gsap'

const mod = (n: number, m: number) => ((n % m) + m) % m

export function Hero() {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [dragging, setDragging] = useState(false)
  const reducedMotion = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const imageWrapRef = useRef<HTMLDivElement>(null)
  const pointer = useRef<{ x: number; y: number; id: number; down: boolean } | null>(null)
  const wheelLock = useRef(0)
  const autoplayRef = useRef<number | null>(null)

  const slide = PARK_SLIDES[index]
  const total = PARK_SLIDES.length

  const go = useCallback((dir: 1 | -1) => {
    setDirection(dir)
    setIndex((current) => mod(current + dir, total))
  }, [total])

  const goTo = useCallback((next: number) => {
    if (next === index) return
    setDirection(next > index ? 1 : -1)
    setIndex(mod(next, total))
  }, [index, total])

  // Autoplay (slow) - pauses on interaction
  useEffect(() => {
    if (reducedMotion) return
    const start = () => {
      if (autoplayRef.current) window.clearInterval(autoplayRef.current)
      autoplayRef.current = window.setInterval(() => {
        setDirection(1)
        setIndex((current) => mod(current + 1, total))
      }, 5200)
    }
    start()
    const root = rootRef.current
    const stop = () => {
      if (autoplayRef.current) window.clearInterval(autoplayRef.current)
      autoplayRef.current = null
    }
    const restart = () => { stop(); start() }
    root?.addEventListener('pointerenter', stop)
    root?.addEventListener('pointerleave', restart)
    root?.addEventListener('pointerdown', stop)
    root?.addEventListener('focusin', stop)
    root?.addEventListener('focusout', restart)
    return () => {
      stop()
      root?.removeEventListener('pointerenter', stop)
      root?.removeEventListener('pointerleave', restart)
      root?.removeEventListener('pointerdown', stop)
      root?.removeEventListener('focusin', stop)
      root?.removeEventListener('focusout', restart)
    }
  }, [reducedMotion, total])

  // Slide transition animation
  useEffect(() => {
    if (reducedMotion) return
    const content = contentRef.current
    const image = imageWrapRef.current
    if (!content || !image) return

    const ctx = gsap.context(() => {
      const fromY = direction === 1 ? 46 : -46
      const imgFromX = direction === 1 ? 40 : -40
      gsap.fromTo(
        image.querySelector('[data-slide-image]'),
        { autoAlpha: 0.35, scale: 1.045, x: imgFromX },
        { autoAlpha: 1, scale: 1, x: 0, duration: 1.05, ease: 'power3.out', overwrite: true },
      )
      gsap.fromTo(
        content.querySelectorAll('[data-roll]'),
        { y: fromY, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.85, ease: 'power3.out', stagger: 0.055, overwrite: true },
      )
      gsap.fromTo(
        '.landing-progress-fill',
        { scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: 0.9, ease: 'power2.out', overwrite: true },
      )
    }, rootRef)

    return () => ctx.revert()
  }, [index, direction, reducedMotion])

  // Initial entrance
  useEffect(() => {
    if (reducedMotion) return
    const root = rootRef.current
    if (!root) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-hero-intro]',
        { y: 28, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.1 },
      )
    }, root)
    return () => ctx.revert()
  }, [reducedMotion])

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  // Pointer drag
  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('a,button,input')) return
    pointer.current = { x: e.clientX, y: e.clientY, id: e.pointerId, down: true }
    setDragging(true)
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const p = pointer.current
    if (!p || !p.down) return
    const dx = e.clientX - p.x
    const dy = e.clientY - p.y
    pointer.current = null
    setDragging(false)
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      go(dx < 0 ? 1 : -1)
    }
  }
  const onPointerCancel = () => {
    pointer.current = null
    setDragging(false)
  }

  // Wheel (horizontal/trackpad) to navigate slides
  const onWheel = (e: React.WheelEvent<HTMLElement>) => {
    const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY)
    const delta = horizontal ? e.deltaX : 0
    if (Math.abs(delta) < 18) return
    const now = Date.now()
    if (now - wheelLock.current < 900) return
    wheelLock.current = now
    go(delta > 0 ? 1 : -1)
  }

  return (
    <section
      ref={rootRef}
      id="espacios"
      className={`landing-stage ${dragging ? 'is-dragging' : ''}`}
      aria-label="Galería principal de Arenero Kids"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onWheel={onWheel}
    >
      {/* Slides (stacked, active on top) */}
      <div ref={imageWrapRef} className="absolute inset-0">
        {PARK_SLIDES.map((s, i) => (
          <div
            key={s.id}
            className="landing-stage-slide"
            aria-hidden={i !== index}
            style={{ opacity: i === index ? 1 : 0, zIndex: i === index ? 2 : 1 }}
          >
            <img
              data-slide-image={i === index ? true : undefined}
              src={s.image}
              alt={s.alt}
              className="landing-stage-media"
              style={{
                objectPosition: s.id === 'equipo-que-acompana' ? 'center 28%' : 'center 45%',
              }}
              draggable={false}
              loading={i === 0 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : 'auto'}
              decoding="async"
            />
          </div>
        ))}
        <div className="landing-stage-scrim" style={{ zIndex: 3 }} />
        <div className="landing-stage-grain" style={{ zIndex: 4 }} />
        {/* Color accent glow */}
        <div
          className="pointer-events-none absolute -right-16 -bottom-16 z-[4] h-[42vw] w-[42vw] max-h-[560px] max-w-[560px] rounded-full blur-3xl transition-colors duration-700"
          style={{ backgroundColor: slide.accent, opacity: 0.28 }}
          aria-hidden="true"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1600px] flex-col justify-end px-5 pt-28 pb-8 sm:px-7 sm:pb-10 lg:px-10 lg:pb-12">
        <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
          <div ref={contentRef} className="max-w-[980px]">
            <div data-roll data-hero-intro className="flex items-center gap-4 text-[#fff9ef]/78">
              <span className="landing-kicker landing-index">
                N°{slide.index} / 0{total}
              </span>
              <span className="landing-line max-w-[140px]" style={{ backgroundColor: slide.accentSoft }} />
              <span className="landing-kicker" style={{ color: slide.accentSoft }}>
                {slide.kicker}
              </span>
            </div>

            <p
              data-roll
              data-hero-intro
              className="mt-5 max-w-[760px] font-display text-[clamp(3.1rem,8.6vw,7.4rem)] font-extrabold leading-[0.88] tracking-[-0.055em] text-[#fff9ef]"
            >
              <span className="block">Un lugar para</span>
              <span className="block" style={{ color: slide.accentSoft }}>
                {slide.name.toLowerCase()}.
              </span>
            </p>

            <div data-roll data-hero-intro className="mt-7 flex flex-wrap items-center gap-3">
              <span
                className="inline-flex items-center rounded-full border px-3 py-1.5 text-[11px] font-extrabold tracking-[0.16em] uppercase"
                style={{ borderColor: `${slide.accentSoft}88`, color: slide.accentSoft, backgroundColor: 'rgba(255,249,239,0.05)' }}
              >
                {slide.tag}
              </span>
              <span className="text-[12px] font-bold tracking-[0.14em] text-[#fff9ef]/62 uppercase">
                {slide.year}
              </span>
            </div>

            <p
              data-roll
              data-hero-intro
              className="mt-6 max-w-[560px] text-base leading-relaxed font-medium text-[#fff9ef]/82 sm:text-lg"
            >
              {slide.description}
            </p>

            <div data-roll data-hero-intro className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#experiencias" className="landing-btn-solid inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold">
                <span>Ver experiencias</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
              <Link to="/panel" className="landing-btn-ghost inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold">
                <span>Acceso equipo</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <aside className="flex flex-col gap-5 lg:items-end lg:pb-2" data-hero-intro>
            <div className="flex items-center gap-3 lg:justify-end">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Espacio anterior"
                className="grid size-12 place-items-center rounded-full border border-white/28 bg-white/8 text-[#fff9ef] backdrop-blur-md transition-colors hover:bg-white/18"
              >
                <ArrowLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Siguiente espacio"
                className="grid size-12 place-items-center rounded-full border border-white/28 bg-white/8 text-[#fff9ef] backdrop-blur-md transition-colors hover:bg-white/18"
              >
                <ArrowRight className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="w-full max-w-[320px]">
              <div className="flex items-end justify-between gap-4 text-[#fff9ef]">
                <span className="landing-index font-display text-5xl font-extrabold leading-none tracking-[-0.04em]">
                  {slide.index}
                </span>
                <span className="pb-1 text-sm font-bold text-[#fff9ef]/58">/ 0{total}</span>
              </div>
              <div className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-white/18">
                <div
                  className="landing-progress-fill h-full rounded-full"
                  style={{ width: `${((index + 1) / total) * 100}%`, backgroundColor: slide.accentSoft }}
                />
              </div>
              <div className="mt-4 flex gap-2">
                {PARK_SLIDES.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Ir a ${s.name}`}
                    aria-current={i === index ? 'true' : undefined}
                    onClick={() => goTo(i)}
                    className="group relative h-10 w-14 overflow-hidden rounded-md border transition-all"
                    style={{
                      borderColor: i === index ? slide.accentSoft : 'rgba(255,249,239,0.22)',
                      opacity: i === index ? 1 : 0.55,
                    }}
                  >
                    <img src={s.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/16 pt-4 text-[#fff9ef]/62">
          <p className="text-[11px] font-bold tracking-[0.16em] uppercase">
            Arrastra para explorar
          </p>
          <p className="hidden text-[11px] font-bold tracking-[0.16em] uppercase sm:block">
            Arenero Kids · Juego y creatividad
          </p>
        </div>
      </div>
    </section>
  )
}
