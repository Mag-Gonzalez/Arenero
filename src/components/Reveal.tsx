import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap } from '../lib/gsap'

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
}

export function Reveal({ children, className = '', delay = 0, y = 32 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return

    if (reducedMotion) {
      gsap.set(element, { clearProps: 'all' })
      return
    }

    gsap.set(element, { autoAlpha: 0, y })

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return

        observer.disconnect()
        gsap.to(element, {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          delay,
          ease: 'power3.out',
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
      gsap.killTweensOf(element)
    }
  }, [delay, reducedMotion, y])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
