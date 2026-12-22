import { useState } from 'react'
import { ArrowRight, BookOpen, Calculator, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { TRANSFER_MARK_COLOR } from '../features/registry/config'
import { CastleFlag, GoldenSparkle } from './ops/BrandMotifs'

type DemoState = {
  mateoPaid: boolean
  mateoRetired: boolean
  mateoPayAnim: boolean
  mateoRetireAnim: boolean
}

const INITIAL_DEMO: DemoState = {
  mateoPaid: false,
  mateoRetired: false,
  mateoPayAnim: false,
  mateoRetireAnim: false,
}

export function Hero() {
  const [demo, setDemo] = useState<DemoState>(INITIAL_DEMO)

  const handleDemoPay = () => {
    setDemo((prev) => ({
      ...prev,
      mateoPaid: true,
      mateoPayAnim: true,
    }))
  }

  const handleDemoRetire = () => {
    if (!demo.mateoPaid) return
    setDemo((prev) => ({
      ...prev,
      mateoRetired: true,
      mateoRetireAnim: true,
    }))
  }

  const handleResetDemo = () => {
    setDemo(INITIAL_DEMO)
  }

  return (
    <section id="inicio" className="relative scroll-mt-20 pt-6 pb-10 sm:pt-9 sm:pb-14">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <div className="ak-sheet ak-page-enter relative overflow-hidden">
          {/* Franja superior cálida decorativa */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#eed9ae] bg-gradient-to-r from-[#fff8e6] via-[#fef1d4] to-[#fdeac2] px-5 py-2.5 sm:px-7">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-body uppercase">
              <GoldenSparkle className="size-3.5" animated />
              Sistema interno · Parques infantiles de arena
            </span>
            <span className="hidden text-xs font-bold text-muted sm:inline">
              Amarillo 20 min · Rosado 40 min · Marca azul QR
            </span>
          </div>

          <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-10 lg:p-10">
            {/* Columna izquierda: historia de marca + accesos directos + castillo 3D */}
            <div className="relative">
              <h1 className="font-brand text-[clamp(2.35rem,4.7vw,3.9rem)] font-bold leading-[1.02] tracking-tight text-body">
                El cuaderno del parque,{' '}
                <span className="nb-marker nb-marker-yellow inline-block px-2.5 py-0.5 text-body">
                  vivo en pantalla.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-[15px] font-semibold leading-relaxed text-muted sm:text-base">
                Controla entradas, tiempos de 20 y 40 minutos, pagos en efectivo o transferencia QR
                y cambios de turno con las mismas marcas manuales que ya usan los empleados en
                Arenero Kids.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/panel"
                  className="ak-btn-primary font-brand inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold"
                >
                  <BookOpen className="size-4" aria-hidden="true" />
                  <span>Abrir cuaderno diario</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/panel/arqueo"
                  className="ak-btn-sand inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-extrabold text-body"
                >
                  <Calculator className="size-4 text-brand" aria-hidden="true" />
                  <span>Ir al arqueo de caja</span>
                </Link>
              </div>

              {/* Viñeta de marca con el castillo 3D propio */}
              <div className="mt-7 flex items-center gap-4 rounded-2xl border-2 border-[#f0dcaf] bg-[#fff8e8] p-3.5 sm:max-w-lg">
                <img
                  src="/images/arenero-castle.png"
                  alt="Castillo de arena con balde y pala de Arenero Kids"
                  className="h-20 w-auto shrink-0 select-none object-contain drop-shadow-[0_4px_10px_rgba(122,62,14,0.18)] sm:h-24"
                />
                <div className="min-w-0">
                  <p className="font-brand text-sm font-semibold text-body">
                    Hecho para el ritmo real de la arena
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-muted">
                    Ningún niño sale sin pago confirmado, los tiempos vencidos avisan al instante y
                    cada cambio de turno guarda su arqueo exacto.
                  </p>
                </div>
              </div>
            </div>

            {/* Columna derecha: demostración interactiva real del cuaderno animado */}
            <div className="relative">
              <div className="rounded-[22px] border-2 border-[#e6be6d] bg-[#fffaf0] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_22px_-12px_rgba(105,57,15,0.22)] sm:p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#ecd7ad] pb-2.5">
                  <div className="flex items-center gap-2">
                    <GoldenSparkle className="size-4" />
                    <span className="font-brand text-sm font-semibold text-body">
                      Vista viva del cuaderno
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-[#e7ca91] bg-[#fffdf7] px-2.5 py-0.5 text-[11px] font-extrabold text-muted">
                      Prueba las marcas aquí
                    </span>
                    {(demo.mateoPaid || demo.mateoRetired) && (
                      <button
                        type="button"
                        onClick={handleResetDemo}
                        className="inline-flex items-center gap-1 rounded-full border border-[#e3c284] bg-white px-2 py-0.5 text-[11px] font-bold text-muted hover:text-body"
                        title="Reiniciar prueba interactiva"
                      >
                        <RotateCcw className="size-3" aria-hidden="true" />
                        <span>Reiniciar</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 3 cards reales interactivas mostrando el flujo físico */}
                <div className="space-y-2.5">
                  {/* Card 1: Interactiva (Mateo · 20 min Amarillo) */}
                  <div
                    data-testid="landing-demo-card"
                    className={`relative rounded-2xl border-2 px-3 py-2.5 transition-[background-color,border-color] duration-700 ${
                      demo.mateoRetired
                        ? 'border-[#d6d3c7] bg-[#eeece4]'
                        : 'border-[#e6b33d] bg-[#fff7dc]'
                    }`}
                  >
                    {demo.mateoRetired && (
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-y-0 right-1.5 left-1.5 z-10 flex items-center overflow-hidden ${
                          demo.mateoRetireAnim ? 'ak-retire-sweep' : ''
                        }`}
                      >
                        <svg
                          viewBox="0 0 1000 44"
                          preserveAspectRatio="none"
                          className="h-[24px] w-full mix-blend-multiply"
                        >
                          <path
                            d="M4 13.5 C160 8.5, 340 14.5, 520 11 C710 7.5, 865 13.8, 996 10.5 L990 33.5 C830 36.8, 645 31.2, 460 34.5 C270 37.8, 125 32.4, 1.5 34.8 Z"
                            fill="#FFDC00"
                            fillOpacity={0.44}
                          />
                        </svg>
                      </div>
                    )}

                    <div className="relative flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-brand text-xs font-semibold text-muted">1</span>
                        <div>
                          <p className="text-sm font-extrabold text-body">Mateo Cruz</p>
                          <p className="text-[11px] font-bold text-muted">20 min · Ing. 15:10</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div className="relative h-[26px] w-[78px]">
                          <svg viewBox="0 0 88 28" className="h-full w-full" aria-hidden="true">
                            <path
                              d="M5.5 6.8 C21 5.1, 46 6.4, 83.2 5.4 L79.8 22.4 C56 23.6, 28 21.8, 2.4 23.1 Z"
                              fill="#FFDC00"
                              fillOpacity={0.9}
                            />
                          </svg>
                          <svg
                            viewBox="0 0 88 28"
                            className="pointer-events-none absolute inset-0 h-full w-full"
                            aria-hidden="true"
                          >
                            {demo.mateoPaid ? (
                              <path
                                d="M32 14.8 C35.2 17.8, 37.8 20.6, 40.2 22.6 C45.4 15.8, 52.2 8.8, 60.4 3.8"
                                fill="none"
                                stroke="#23120B"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                pathLength={1}
                                className={demo.mateoPayAnim ? 'ak-pen-draw-now' : ''}
                              />
                            ) : (
                              <circle cx="44" cy="14.5" r="4.6" fill="#23120B" />
                            )}
                          </svg>
                        </div>

                        <div className="text-right">
                          <span className="block text-[9.5px] font-extrabold text-muted uppercase">
                            Salida
                          </span>
                          <span className="font-brand tabular text-sm font-semibold text-body">
                            15:30
                          </span>
                        </div>
                      </div>

                      <div className="relative z-20 flex items-center gap-1.5">
                        {!demo.mateoPaid ? (
                          <button
                            type="button"
                            onClick={handleDemoPay}
                            className="ak-btn-primary rounded-full px-2.5 py-1 text-[11px] font-bold"
                          >
                            Pagar
                          </button>
                        ) : !demo.mateoRetired ? (
                          <button
                            type="button"
                            onClick={handleDemoRetire}
                            className="ak-btn-sand rounded-full px-2.5 py-1 text-[11px] font-bold text-body"
                          >
                            Dar salida
                          </button>
                        ) : (
                          <span className="rounded-full border border-[#c8c4b6] bg-[#e3e0d6] px-2 py-0.5 text-[10.5px] font-extrabold text-[#575248]">
                            Retirado
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Activa 40 min Rosado + Pago QR con marca azul por un ladito */}
                  <div className="rounded-2xl border-2 border-[#edd7ab] bg-[#fffdf8] px-3 py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-brand text-xs font-semibold text-muted">2</span>
                        <div>
                          <p className="text-sm font-extrabold text-body">Lucas Herrera</p>
                          <p className="text-[11px] font-bold text-muted">40 min · Ing. 15:15</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div className="flex items-center gap-1.5">
                          <div className="relative h-[26px] w-[78px]">
                            <svg viewBox="0 0 88 28" className="h-full w-full" aria-hidden="true">
                              <path
                                d="M5.5 6.8 C21 5.1, 46 6.4, 83.2 5.4 L79.8 22.4 C56 23.6, 28 21.8, 2.4 23.1 Z"
                                fill="#FF65B3"
                                fillOpacity={0.55}
                              />
                            </svg>
                            <svg
                              viewBox="0 0 88 28"
                              className="pointer-events-none absolute inset-0 h-full w-full"
                              aria-hidden="true"
                            >
                              <path
                                d="M32 14.8 C35.2 17.8, 37.8 20.6, 40.2 22.6 C45.4 15.8, 52.2 8.8, 60.4 3.8"
                                fill="none"
                                stroke="#23120B"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </div>
                          <svg
                            viewBox="0 0 14 26"
                            className="h-[22px] w-[11px]"
                            aria-label="Marca azul de transferencia QR"
                          >
                            <path
                              d="M8.6 2.4 C7.2 8.8, 6.2 16.5, 5.2 23.6"
                              fill="none"
                              stroke={TRANSFER_MARK_COLOR}
                              strokeWidth="4.1"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>

                        <div className="text-right">
                          <span className="block text-[9.5px] font-extrabold text-muted uppercase">
                            Salida
                          </span>
                          <span className="font-brand tabular text-sm font-semibold text-body">
                            15:55
                          </span>
                        </div>
                      </div>

                      <span className="font-brand tabular text-sm font-semibold text-body">
                        26:14 <span className="font-sans text-[10.5px] text-muted">rest.</span>
                      </span>
                    </div>
                  </div>

                  {/* Card 3: Alerta de tiempo vencido */}
                  <div className="rounded-2xl border-2 border-danger/40 bg-[#fff0ed] px-3 py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-brand text-xs font-semibold text-muted">3</span>
                        <div>
                          <p className="text-sm font-extrabold text-body">Valentina Ríos</p>
                          <p className="text-[11px] font-bold text-muted">20 min · Ing. 15:02</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div className="relative h-[26px] w-[78px]">
                          <svg viewBox="0 0 88 28" className="h-full w-full" aria-hidden="true">
                            <path
                              d="M5.5 6.8 C21 5.1, 46 6.4, 83.2 5.4 L79.8 22.4 C56 23.6, 28 21.8, 2.4 23.1 Z"
                              fill="#FFDC00"
                              fillOpacity={0.9}
                            />
                          </svg>
                          <svg
                            viewBox="0 0 88 28"
                            className="pointer-events-none absolute inset-0 h-full w-full"
                            aria-hidden="true"
                          >
                            <circle cx="44" cy="14.5" r="4.6" fill="#23120B" />
                          </svg>
                        </div>

                        <div className="text-right">
                          <span className="block text-[9.5px] font-extrabold text-muted uppercase">
                            Salida
                          </span>
                          <span className="font-brand tabular text-sm font-semibold text-body">
                            15:22
                          </span>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 rounded-full border border-danger/35 bg-danger-soft px-2 py-0.5 text-[11px] font-extrabold text-danger">
                        <CastleFlag className="size-3" animated />
                        +4 min Vencido
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pie interactivo del cuaderno demo */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#eedcb6] pt-2.5 text-[11px] font-bold text-muted">
                  <span>
                    {!demo.mateoPaid
                      ? 'Haz clic en "Pagar" sobre Mateo para dibujar el chulo.'
                      : !demo.mateoRetired
                        ? 'Ahora haz clic en "Dar salida" para ver el trazo amarillo.'
                        : '¡Así queda marcado un niño retirado en el cuaderno!'}
                  </span>
                  <Link
                    to="/panel"
                    className="inline-flex items-center gap-1 text-brand hover:underline"
                  >
                    <span>Probar completo</span>
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
