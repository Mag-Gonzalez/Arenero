import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal } from './Reveal'

const values = [
  { title: 'Creatividad', text: 'La arena se convierte en mundos, castillos y aventuras.', color: '#FFD52B' },
  { title: 'Seguridad', text: 'Un entorno pensado para que jugar se sienta tranquilo.', color: '#359C43' },
  { title: 'Familia', text: 'Un plan cercano para compartir y volver felices.', color: '#FF65B3' },
  { title: 'Energía', text: 'Color, movimiento y sonrisas en cada visita.', color: '#2457C5' },
]

export function BrandSection() {
  return (
    <section id="marca" className="bg-[#fff9ef] px-5 py-18 sm:px-7 sm:py-24 lg:px-10">
      <div className="mx-auto max-w-[1600px]">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end">
          <Reveal>
            <p className="landing-kicker text-[#FF7900]">La marca</p>
            <h2 className="landing-display mt-5 text-[clamp(2.6rem,6.5vw,5.8rem)] font-extrabold text-[#1f1a17]">
              Más diversión.
              <span className="block text-[#FF7900]">Menos preocupaciones.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:justify-self-end">
            <p className="max-w-[520px] text-lg leading-relaxed font-medium text-[#5a514a]">
              Arenero Kids es un lugar donde la imaginación se ensucia las manos. Diseñamos experiencias de juego con color, cuidado y una identidad que se siente viva.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {values.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.05}>
              <div className="group relative overflow-hidden rounded-[28px] border border-[#1f1a17]/10 bg-white p-6 transition-transform duration-300 hover:-translate-y-1">
                <div
                  className="absolute top-0 left-0 h-1.5 w-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span
                  className="inline-block size-10 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <h3 className="landing-display mt-8 text-3xl font-extrabold text-[#1f1a17]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed font-medium text-[#635a53]">
                  {item.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Brand visual + system access */}
        <div className="mt-14 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <Reveal className="overflow-hidden rounded-[32px] bg-[#FF7900] p-7 text-[#fff9ef] sm:p-10">
            <div className="flex h-full flex-col justify-between gap-10">
              <div>
                <p className="landing-kicker text-[#fff9ef]/72">Identidad Arenero Kids</p>
                <p className="landing-display mt-5 text-[clamp(2rem,4.5vw,3.8rem)] font-extrabold">
                  Un parque
                  <span className="block text-[#FFD52B]">lleno de vida.</span>
                </p>
                <p className="mt-5 max-w-[420px] text-base leading-relaxed font-medium text-[#fff9ef]/84">
                  La marca conserva su espíritu original: alegre, cercana y llena de color. Así se ve, así se siente.
                </p>
              </div>
              <div className="flex items-end justify-between gap-4">
                <img
                  src="/images/arenero-logo.png"
                  alt="Logo de Arenero Kids"
                  className="h-20 w-auto object-contain drop-shadow-[0_10px_20px_rgba(20,16,14,0.18)] sm:h-28"
                />
                <img
                  src="/images/arenero-castle.png"
                  alt="Ilustración de castillo de arena de Arenero Kids"
                  className="h-24 w-auto object-contain drop-shadow-[0_10px_20px_rgba(20,16,14,0.18)] sm:h-32"
                  loading="lazy"
                />
              </div>
            </div>
          </Reveal>

          <Reveal className="overflow-hidden rounded-[32px] border border-[#1f1a17]/10 bg-[#f6edd8] p-7 sm:p-10" delay={0.06}>
            <div className="flex h-full flex-col justify-between gap-8">
              <div>
                <p className="landing-kicker text-[#7a6a58]">Para el equipo</p>
                <h3 className="landing-display mt-5 text-[clamp(2rem,4vw,3.4rem)] font-extrabold text-[#1f1a17]">
                  El parque por delante.
                  <span className="block text-[#359C43]">La gestión al día.</span>
                </h3>
                <p className="mt-5 max-w-[440px] text-base leading-relaxed font-medium text-[#5a514a]">
                  El sistema interno ayuda al equipo a llevar el control diario con claridad, sin quitarle protagonismo a la experiencia de las familias.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/panel"
                  className="inline-flex items-center justify-between gap-4 rounded-full bg-[#1f1a17] px-6 py-4 text-sm font-extrabold text-[#fff9ef] transition-colors hover:bg-[#FF7900]"
                >
                  <span>Abrir cuaderno diario</span>
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/panel/arqueo"
                  className="inline-flex items-center justify-between gap-4 rounded-full border border-[#1f1a17]/16 bg-transparent px-6 py-4 text-sm font-extrabold text-[#1f1a17] transition-colors hover:bg-white"
                >
                  <span>Arqueo de caja</span>
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
