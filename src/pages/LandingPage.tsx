import { useEffect } from 'react'
import { BrandSection } from '../components/BrandSection'
import { ExperienceGallery } from '../components/ExperienceGallery'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { Hero } from '../components/Hero'

export function LandingPage() {
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return

    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
        block: 'start',
      })
    })

    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div className="landing min-h-screen">
      <Header />
      <main>
        <Hero />
        <ExperienceGallery />
        <BrandSection />
      </main>
      <Footer />
    </div>
  )
}
