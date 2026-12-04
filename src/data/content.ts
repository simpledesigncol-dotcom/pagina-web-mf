export const SITE_ORIGIN = 'https://malafamaco.netlify.app';

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  ogImage: string;
}

export const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    path: '/',
    title: 'MALA FAMA — Que hablen.',
    description:
      'Dirección creativa · Bogotá. Campañas en calle, estrategia y producción audiovisual.',
    ogImage: `${SITE_ORIGIN}/og/og-home.png`,
  },
};

export function getRouteMeta(pathname: string): RouteMeta {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return ROUTE_META[normalized] ?? ROUTE_META['/'];
}

export type CaseSlug = 'pepe-y-roni' | 'pinilla' | 'kfc';

export interface CaseVideoClip {
  id: string;
  label: string;
  videoUrl: string;
}

export interface CaseStudy {
  index: string;
  slug: CaseSlug;
  client: string;
  logo: string;
  logoAlt: string;
  title: string;
  quote: string;
  actionLabel: string;
  poster: string;
  videoUrl: string | null;
  extraClips?: CaseVideoClip[];
}

export const CASES_LIST: CaseStudy[] = [
  {
    index: '01',
    slug: 'pepe-y-roni',
    client: 'Pepe y Roni',
    logo: '/assets/logos/pepe-y-roni.png',
    logoAlt: 'Logo de Pepe y Roni',
    title: 'Las filas no son aburridas.',
    quote:
      '“Convertimos la espera en la acera en parte de la marca, sacamos el horno a la calle y lanzamos producto escuchando a la gente.”',
    actionLabel: 'Ver la fila',
    poster: '/assets/posters/pepe-y-roni.jpg',
    videoUrl: '/media/pepe-filas.mp4',
    extraClips: [
      { id: 'fila', label: 'Ver la fila', videoUrl: '/media/pepe-filas.mp4' },
      { id: 'horno', label: 'Horno en la calle', videoUrl: '/media/pepe-horno-calle.mp4' },
      { id: 'perroni', label: 'Lanzamiento Perroni', videoUrl: '/media/pepe-lanzamiento.mp4' },
    ],
  },
  {
    index: '02',
    slug: 'pinilla',
    client: 'Supermercados Comunal',
    logo: '/assets/logos/julian-pinilla.jpg',
    logoAlt: 'Julián Pinilla',
    title: 'Julián Pinilla',
    quote:
      '“Dirección audiovisual y pulso documental para contar una historia real sin poses ni libreto corporativo.”',
    actionLabel: 'Ver la pieza',
    poster: '/assets/posters/julian-pinilla.jpg',
    videoUrl: '/media/julian-pinilla.mp4',
  },
  {
    index: '03',
    slug: 'kfc',
    client: 'KFC',
    logo: '/assets/logos/kfc.png',
    logoAlt: 'Logo de KFC',
    title: 'Grabación y edición',
    quote:
      '“Cruce cultural con Dayron Moreno: cámara directa en campo, ritmo ágil y edición con calle.”',
    actionLabel: 'Ver el corte',
    poster: '/assets/cases/kfc-dayron-cinta.png',
    videoUrl: null, // Archivo de video KFC pendiente de carga en /public/media/
  },
];

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
}

export const SERVICES_LIST: ServiceItem[] = [
  {
    id: 'creativa',
    number: '01',
    title: 'Dirección creativa',
    description:
      'La idea madre que separa a un proyecto de la plantilla gris de siempre.',
  },
  {
    id: 'contenido',
    number: '02',
    title: 'Contenido y producción',
    description:
      'Rodaje, montaje y piezas audiovisuales con ritmo real para calle y pantalla.',
  },
  {
    id: 'calle',
    number: '03',
    title: 'Activaciones en calle',
    description:
      'Intervenciones físicas donde ya está la gente para provocar conversación orgánica.',
  },
  {
    id: 'estrategia',
    number: '04',
    title: 'Estrategia de marca',
    description:
      'Posicionamiento y lanzamientos pensados para mover ventas y dejar huella.',
  },
];

export interface ProcessStep {
  number: string;
  boring: string;
  real: string;
  detail: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    boring: 'Llenamos un brief de 20 páginas',
    real: 'Cuéntanos',
    detail: 'Nos cuentas qué tienes entre manos y qué te urge destrabar hoy.',
  },
  {
    number: '02',
    boring: 'Armamos 4 opciones tibias en PowerPoint',
    real: 'Lo rayamos (quitamos lo aburrido)',
    detail: 'Tachamos el relleno y dejamos únicamente la jugada con verdad y calle.',
  },
  {
    number: '03',
    boring: 'Publicamos por cumplir calendario',
    real: 'Que hablen.',
    detail: 'Producimos, salimos a rodar o activamos para que la marca dé de qué hablar.',
  },
];

export const FORM_INTENTS = [
  'Voy a lanzar algo',
  'Quiero vender más',
  'Tengo una idea',
  'Algo más',
] as const;

export const SITE_COPY = {
  brand: 'MALA FAMA',
  slogan: 'Que hablen.',
  location: 'Dirección creativa · Bogotá',
  intro: {
    headline: 'Soluciones creativas 360°',
    hint: 'Ráyalo.',
    skip: 'Saltar',
  },
  hero: {
    primaryCta: 'Tengo un proyecto',
    secondaryCta: 'Ver jugadas',
  },
};
