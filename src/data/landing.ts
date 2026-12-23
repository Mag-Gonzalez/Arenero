export type ParkSlide = {
  id: string
  index: string
  name: string
  kicker: string
  description: string
  tag: string
  year: string
  image: string
  alt: string
  accent: string
  accentSoft: string
  textColor: string
}

/**
 * Fotos/diapositivas principales del home.
 * Para agregar o cambiar fotos: edita este arreglo.
 * - image: ruta en /public/images
 * - alt: descripción real de la imagen
 */
export const PARK_SLIDES: ParkSlide[] = [
  {
    id: 'arena-libre',
    index: '01',
    name: 'Arena libre',
    kicker: 'Juego sin prisa',
    description: 'Un lugar para imaginar, construir y ensuciarse las manos con alegría.',
    tag: 'Espacio de juego',
    year: 'Arenero Kids',
    image: '/images/hero-sand-play.jpg',
    alt: 'Niños jugando en un arenero infantil',
    accent: '#FF8A24',
    accentSoft: '#FFD52B',
    textColor: '#FFF9EF',
  },
  {
    id: 'espacios-para-celebrar',
    index: '02',
    name: 'Espacios para celebrar',
    kicker: 'Momentos en familia',
    description: 'Parques pensados para compartir, explorar y volver una y otra vez.',
    tag: 'Nuestros parques',
    year: 'Arenero Kids',
    image: '/images/systems-parks.jpg',
    alt: 'Espacio del parque infantil Arenero Kids',
    accent: '#FF65B3',
    accentSoft: '#FFB3D9',
    textColor: '#FFF9EF',
  },
  {
    id: 'equipo-que-acompana',
    index: '03',
    name: 'Equipo que acompaña',
    kicker: 'Cuidado cercano',
    description: 'Personas atentas para que cada visita se sienta segura y divertida.',
    tag: 'Experiencia',
    year: 'Arenero Kids',
    image: '/images/systems-team.jpg',
    alt: 'Equipo de Arenero Kids acompañando la experiencia en el parque',
    accent: '#359C43',
    accentSoft: '#BFE8A6',
    textColor: '#FFF9EF',
  },
]

export type ExperienceItem = {
  id: string
  name: string
  category: string
  note: string
  image: string
  alt: string
  color: string
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-arena',
    name: 'Arena y creatividad',
    category: 'Jugar',
    note: 'Castillos, rutas y mundos inventados.',
    image: '/images/hero-sand-play.jpg',
    alt: 'Juego creativo en arena',
    color: '#FFD52B',
  },
  {
    id: 'exp-parques',
    name: 'Parques para explorar',
    category: 'Espacios',
    note: 'Instalaciones pensadas para los más pequeños.',
    image: '/images/systems-parks.jpg',
    alt: 'Instalaciones de Arenero Kids',
    color: '#FF8A24',
  },
  {
    id: 'exp-familia',
    name: 'Tiempo en familia',
    category: 'Compartir',
    note: 'Un plan fácil, alegre y memorable.',
    image: '/images/systems-team.jpg',
    alt: 'Familias y equipo en Arenero Kids',
    color: '#FF65B3',
  },
]

export const MARQUEE_WORDS = [
  'Arena',
  'Juego',
  'Color',
  'Familias',
  'Creatividad',
  'Sonrisas',
  'Aventura',
  'Arenero Kids',
]
