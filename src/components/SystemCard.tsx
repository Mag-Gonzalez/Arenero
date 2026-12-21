import { ArrowUpRight, LockKeyhole } from 'lucide-react'
import { Link } from 'react-router-dom'

type SystemCardProps = {
  number: string
  title: string
  description: string
  image: string
  imageAlt: string
  features: string[]
  href?: string
  status?: 'available' | 'soon'
  reverse?: boolean
}

export function SystemCard({
  number,
  title,
  description,
  image,
  imageAlt,
  features,
  href,
  status = 'available',
  reverse = false,
}: SystemCardProps) {
  const isSoon = status === 'soon'

  return (
    <article className="group relative overflow-hidden rounded-[2rem] border border-charcoal/10 bg-sand/55 p-3 transition-colors duration-500 hover:border-charcoal/20 sm:p-4">
      <span
        className="pointer-events-none absolute -top-16 right-2 font-display text-[10rem] font-bold leading-none text-charcoal/[0.045] sm:text-[14rem]"
        aria-hidden="true"
      >
        {number}
      </span>

      <div className="relative grid gap-6 md:grid-cols-[0.9fr_1.1fr] md:gap-4">
        <div
          className={`relative h-64 overflow-hidden rounded-[1.4rem] sm:h-80 md:min-h-[27rem] ${reverse ? 'md:order-2' : 'md:order-1'}`}
        >
          <img
            src={image}
            alt={imageAlt}
            width={1200}
            height={1600}
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] ${isSoon ? 'saturate-[0.82]' : ''}`}
          />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(37,37,32,0.32)_0%,transparent_45%)]" />
          <span className="absolute top-4 left-4 rounded-full bg-cream px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-charcoal">
            Sistema {number}
          </span>
        </div>

        <div
          className={`flex flex-col justify-between p-3 sm:p-8 ${reverse ? 'md:order-1' : 'md:order-2'}`}
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-display text-sm font-bold tracking-[0.18em] text-orange">
                {number} —
              </span>
              {isSoon && (
                <span className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-cream/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/60">
                  <span className="size-1.5 rounded-full bg-yellow" aria-hidden="true" />
                  Próximamente
                </span>
              )}
            </div>

            <h3 className="mt-6 max-w-lg font-display text-[clamp(2rem,4.2vw,3.6rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
              {title}
            </h3>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-charcoal/70">
              {description}
            </p>

            <ul className="mt-8 flex flex-wrap gap-2">
              {features.map((feature) => (
                <li
                  key={feature}
                  className="rounded-full border border-charcoal/10 bg-cream/60 px-3 py-1.5 text-[11px] font-semibold text-charcoal/65"
                >
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10">
            {href ? (
              <Link
                to={href}
                className="group/link inline-flex items-center gap-3 rounded-full bg-charcoal px-6 py-3 text-sm font-bold text-cream transition-colors duration-300 hover:bg-orange"
              >
                Abrir sistema
                <ArrowUpRight
                  className="size-4 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex cursor-not-allowed items-center gap-3 rounded-full border border-charcoal/15 px-6 py-3 text-sm font-bold text-charcoal/45"
              >
                En preparación
                <LockKeyhole className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
