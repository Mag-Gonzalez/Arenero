import { ArrowRight, Check, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { TRANSFER_MARK_COLOR } from '../features/registry/config'
import { GoldenSparkle, SunburstRays } from './ops/BrandMotifs'
import { Reveal } from './Reveal'

export function VisionSection() {
  return (
    <section id="vision" className="relative scroll-mt-20 py-8 sm:py-12">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid gap-5 lg:grid-cols-[1.35fr_0.95fr]">
            {/* Bloque izquierdo: Códigos físicos reales del parque */}
            <div className="ak-sheet overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b-2 border-[#eed9ae] bg-gradient-to-r from-[#fff8e6] to-[#fef1d4] px-5 py-3">
                <div className="flex items-center gap-2">
                  <GoldenSparkle className="size-4" />
                  <h2 className="font-brand text-base font-semibold text-body sm:text-lg">
                    El mismo lenguaje del cuaderno físico
                  </h2>
                </div>
                <span className="hidden text-xs font-bold text-muted sm:inline">
                  Sin curva de aprendizaje
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <p className="max-w-xl text-sm font-semibold leading-relaxed text-muted">
                  En lugar de obligar al equipo a aprender un software administrativo complicado,
                  trasladamos exactamente las marcas reales que se hacen con marcador y bolígrafo.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {/* Amarillo 20 min */}
                  <div className="relative overflow-hidden rounded-2xl border-2 border-[#e3c620] bg-[#fffce6] p-3.5">
                    <span
                      className="absolute inset-x-0 top-0 h-1.5"
                      style={{ backgroundColor: '#FFDC00' }}
                      aria-hidden="true"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-brand text-lg font-bold text-body">20 minutos</span>
                      <span className="nb-marker nb-marker-yellow text-xs font-extrabold text-body">
                        Amarillo
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-muted">
                      Resaltado amarillo a la derecha del nombre y trazo amarillo horizontal al
                      salir.
                    </p>
                  </div>

                  {/* Rosado 40 min */}
                  <div className="relative overflow-hidden rounded-2xl border-2 border-[#ea7cb4] bg-[#fff2f8] p-3.5">
                    <span
                      className="absolute inset-x-0 top-0 h-1.5"
                      style={{ backgroundColor: '#FF65B3' }}
                      aria-hidden="true"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-brand text-lg font-bold text-body">40 minutos</span>
                      <span className="nb-marker nb-marker-pink text-xs font-extrabold text-body">
                        Rosado
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-muted">
                      Resaltado rosado para sesiones largas y trazo rosado de salida al finalizar.
                    </p>
                  </div>

                  {/* Marca azul por un ladito para QR */}
                  <div className="relative overflow-hidden rounded-2xl border-2 border-[#eddab2] bg-[#fffdf8] p-3.5">
                    <span
                      className="absolute inset-y-3 left-2.5 w-[4px] rounded-full"
                      style={{ backgroundColor: TRANSFER_MARK_COLOR }}
                      aria-hidden="true"
                    />
                    <div className="pl-3">
                      <span className="font-brand text-base font-bold text-body">
                        Marca azul · Transferencia QR
                      </span>
                      <p className="mt-1 text-xs font-semibold text-muted">
                        Aparece por un ladito cuando el pago por QR se verifica manualmente, sin
                        reemplazar el amarillo ni el rosado.
                      </p>
                    </div>
                  </div>

                  {/* Punto, chulo y regla de salida */}
                  <div className="rounded-2xl border-2 border-[#eddab2] bg-[#fffdf8] p-3.5">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs font-extrabold text-body">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full bg-body" aria-hidden="true" />
                        Pendiente
                      </span>
                      <span className="text-muted">→</span>
                      <span className="inline-flex items-center gap-1">
                        <Check className="size-3.5 text-body" strokeWidth={3} aria-hidden="true" />
                        Pagado
                      </span>
                      <span className="text-muted">→</span>
                      <span className="inline-flex items-center gap-1 text-muted">
                        <Lock className="size-3" aria-hidden="true" />
                        Pago obligatorio
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-muted">
                      Ningún niño puede marcarse como retirado mientras tenga saldo pendiente.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bloque derecho: Arqueo y cambio de turno */}
            <div className="ak-sheet flex flex-col justify-between overflow-hidden">
              <div className="border-b-2 border-[#eed9ae] bg-gradient-to-r from-[#fff8e6] to-[#fef1d4] px-5 py-3">
                <div className="flex items-center gap-2">
                  <GoldenSparkle className="size-4" />
                  <h2 className="font-brand text-base font-semibold text-body sm:text-lg">
                    Cambio de turno sin descuadres
                  </h2>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <p className="text-sm font-semibold leading-relaxed text-muted">
                    El dinero recaudado se mantiene discreto durante la operación y se concentra con
                    total precisión en el apartado de <strong className="text-body">Arqueo de caja</strong>.
                  </p>

                  <div className="mt-4 space-y-2 rounded-2xl border-2 border-[#eed9ae] bg-[#fff9ec] p-3.5 text-xs">
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-muted">Base de caja predeterminada</span>
                      <span className="font-brand tabular text-sm font-semibold text-body">
                        $ 200.000
                      </span>
                    </div>
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-muted">Efectivo esperado en caja</span>
                      <span className="tabular font-extrabold text-body">Base + efectivo</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#eedcb6] pt-2 font-bold">
                      <span className="inline-flex items-center gap-1.5 text-body">
                        <SunburstRays side="left" className="h-3.5 w-3" />
                        Verificación automática
                      </span>
                      <span className="font-extrabold text-brand">
                        Cuadrada · Faltante · Sobrante
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 pt-1">
                  <span className="text-[11px] font-bold text-muted">
                    Historial congelado por cada turno
                  </span>
                  <Link
                    to="/panel/arqueo"
                    className="ak-btn-sand inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold text-body"
                  >
                    <span>Ver arqueo</span>
                    <ArrowRight className="size-3.5 text-brand" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
