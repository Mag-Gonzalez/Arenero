type LogoProps = {
  className?: string
  compact?: boolean
  tone?: 'dark' | 'light'
}

export function Logo({ className = '', compact = false, tone = 'dark' }: LogoProps) {
  const titleTone = tone === 'light' ? 'text-cream' : 'text-charcoal'
  const subtitleTone = tone === 'light' ? 'text-cream/55' : 'text-charcoal/55'

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-[13px] bg-orange">
        <svg viewBox="0 0 40 40" className="size-7" aria-hidden="true">
          <path
            d="M4 30c2.6-3.4 5.4-5 8.4-5s5.8 1.6 8.4 5c2.6-3.4 5.4-5 8.4-5s5.8 1.6 8.4 5v6H4z"
            fill="#FFF9EF"
          />
          <path d="M9 29V20l4.6-3.3L18.2 20v9" fill="#FFF9EF" />
          <path d="M19.6 29V17l4.6-3.3L28.8 17v12" fill="#FFF9EF" />
          <path d="M13.8 16.7V11l4.4-3.1 4.4 3.1v5.7" fill="#FFD52B" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[15px] font-extrabold uppercase tracking-[0.18em] ${titleTone}`}
        >
          Arenero
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[9px] font-semibold uppercase tracking-[0.38em] ${subtitleTone}`}
          >
            Kids · Sistemas
          </span>
        )}
      </span>
    </span>
  )
}
