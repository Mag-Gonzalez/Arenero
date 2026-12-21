import { Reveal } from './Reveal'
import { SystemCard } from './SystemCard'

export function SystemsSection() {
  return (
    <section id="sistemas" className="scroll-mt-24 bg-cream py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-14">
        <Reveal>
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-orange">
                Ecosistema Arenero Kids
              </p>
              <h2 className="mt-5 max-w-4xl font-display text-[clamp(2.8rem,6.8vw,6rem)] font-semibold leading-[0.9] tracking-[-0.065em]">
                Dos puertas. Una misma arena.
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-charcoal/65">
              Accesos independientes, pensados para crecer juntos. El primero ya tiene su espacio;
              el segundo está en camino.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 space-y-6">
          <Reveal delay={0.05}>
            <SystemCard
              number="01"
              title="Gestión de parques"
              description="Controla el ingreso de niños, los tiempos de juego, los pagos y las salidas desde un único lugar."
              image="/images/systems-parks.jpg"
              imageAlt="Juguetes de arena de colores en un arenero"
              features={['Ingreso de niños', 'Tiempos de juego', 'Pagos', 'Salidas']}
              href="/panel"
            />
          </Reveal>

          <Reveal delay={0.1}>
            <SystemCard
              number="02"
              title="Gestión de empleados"
              description="Organiza horarios, asistencia, pagos y actividades del equipo. Disponible más adelante."
              image="/images/systems-team.jpg"
              imageAlt="Pala naranja sobre arena junto a juguetes de playa"
              features={['Horarios', 'Asistencia', 'Pagos', 'Actividades']}
              status="soon"
              reverse
            />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
