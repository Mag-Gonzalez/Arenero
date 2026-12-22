import { ArrowRight, BookOpen, Calculator, History, LockKeyhole } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GoldenSparkle } from './ops/BrandMotifs'
import { Reveal } from './Reveal'

const PARK_MODULES = [
  {
    title: 'Cuaderno diario',
    description: 'Ingreso en 2 pasos (20 o 40 min), temporizadores en vivo, alertas y salidas.',
    href: '/panel',
    icon: BookOpen,
  },
  {
    title: 'Arqueo de caja',
    description: 'Conteo por color, base de $200.000, efectivo vs. QR y registro de cambio de turno.',
    href: '/panel/arqueo',
    icon: Calculator,
  },
  {
    title: 'Historial de jornada',
    description: 'Consulta completa del día, pagos adicionales y corrección de método.',
    href: '/panel/historial',
    icon: History,
  },
]

const TEAM_FEATURES = ['Horarios', 'Asistencia', 'Turnos por sede', 'Novedades']

export function SystemsSection() {
  return (
    <section id="sistemas" className="scroll-mt-20 py-8 pb-16 sm:py-10 sm:pb-20">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-brand uppercase">
                <GoldenSparkle className="size-3.5" />
                Ecosistema Arenero Kids
              </p>
              <h2 className="font-brand mt-1 text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-tight text-body">
                Dos módulos. Una misma arena.
              </h2>
            </div>
            <p className="max-w-sm text-xs font-semibold leading-relaxed text-muted sm:text-right sm:text-[13px]">
              El control diario del parque ya está listo para usarse; la gestión de equipo llegará en
              la siguiente etapa.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.45fr_0.75fr]">
            {/* Módulo 01 — Operativo y protagonista */}
            <article className="ak-sheet flex flex-col justify-between overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#eed9ae] bg-gradient-to-r from-[#fff8e6] via-[#fef1d4] to-[#fdeac2] px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <img
                    src="/images/arenero-bucket.png"
                    alt="Balde y pala de arena de Arenero Kids"
                    className="h-11 w-auto shrink-0 select-none object-contain drop-shadow-[0_3px_6px_rgba(122,62,14,0.2)]"
                  />
                  <div>
                    <span className="text-[10.5px] font-extrabold tracking-wide text-brand uppercase">
                      Sistema 01 · Disponible ahora
                    </span>
                    <h3 className="font-brand text-xl font-bold leading-tight text-body">
                      Gestión de parques
                    </h3>
                  </div>
                </div>

                <Link
                  to="/panel"
                  className="ak-btn-primary font-brand inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold"
                >
                  <span>Entrar al panel</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid gap-3 p-5 sm:grid-cols-3">
                {PARK_MODULES.map(({ title, description, href, icon: Icon }) => (
                  <Link
                    key={title}
                    to={href}
                    className="group flex flex-col justify-between rounded-2xl border-2 border-[#edd8ae] bg-[#fffdf8] p-4 transition-all hover:-translate-y-0.5 hover:border-[#dfb561] hover:bg-[#fff8e6]"
                  >
                    <div>
                      <span className="inline-flex size-9 items-center justify-center rounded-xl border border-[#ebd29d] bg-[#fff5db] text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                        <Icon className="size-4.5" aria-hidden="true" />
                      </span>
                      <h4 className="font-brand mt-3 text-base font-semibold text-body">
                        {title}
                      </h4>
                      <p className="mt-1 text-xs font-semibold leading-relaxed text-muted">
                        {description}
                      </p>
                    </div>

                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-body group-hover:text-brand">
                      <span>Abrir</span>
                      <ArrowRight
                        className="size-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </article>

            {/* Módulo 02 — Próximamente */}
            <article className="flex flex-col justify-between overflow-hidden rounded-[20px] border-2 border-[#dfd4bc] bg-[#f7f1e3]/90 p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-extrabold tracking-wide text-muted uppercase">
                    Sistema 02
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d9ccb0] bg-[#fffdf7] px-2.5 py-0.5 text-[10.5px] font-extrabold text-muted">
                    <LockKeyhole className="size-3" aria-hidden="true" />
                    Próximamente
                  </span>
                </div>

                <h3 className="font-brand mt-3 text-xl font-bold text-body">
                  Gestión de empleados
                </h3>
                <p className="mt-2 text-xs font-semibold leading-relaxed text-muted">
                  Próximo espacio para organizar turnos de trabajo, asistencia, pagos del personal y
                  actividades por parque.
                </p>

                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {TEAM_FEATURES.map((feature) => (
                    <li
                      key={feature}
                      className="rounded-full border border-[#dfd2b6] bg-[#fffdf8] px-3 py-1 text-[11px] font-bold text-muted"
                    >
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#e5d9bf] pt-4">
                <span className="text-xs font-bold text-muted">En preparación</span>
                <button
                  type="button"
                  disabled
                  className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-[#d8cbb0] bg-[#efe7d5] px-4 py-1.5 text-xs font-bold text-muted/75"
                >
                  <LockKeyhole className="size-3.5" aria-hidden="true" />
                  <span>Disponible pronto</span>
                </button>
              </div>
            </article>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
