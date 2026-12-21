import { useLayoutEffect, useRef } from 'react'
import { Sparkles } from 'lucide-react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap } from '../lib/gsap'

const words = ['Arena', 'Juego', 'Gestión', 'Familias', 'Creatividad', 'Sonrisas']

export function SandMarquee() {
  const track = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    const element = track.current
    if (!element || reducedMotion) return

    const animation = gsap.to(element, {
      xPercent: -50,
      duration: 34,
      ease: 'none',
      repeat: -1,
    })

    return () => {
      animation.kill()
    }
  }, [reducedMotion])

  return (
    <div className="overflow-hidden border-y border-charcoal/10 bg-orange py-4 text-cream">
      <div ref={track} className="marquee-track flex w-max items-center">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
            {words.map((word) => (
              <span
                key={`${copy}-${word}`}
                className="flex items-center gap-8 pr-8 text-sm font-bold uppercase tracking-[0.32em]"
              >
                {word}
                <Sparkles className="size-4 text-yellow" aria-hidden="true" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
