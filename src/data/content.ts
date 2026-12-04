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
      'Dirección creativa para marcas, artistas y proyectos independientes. Campañas en calle y producción audiovisual.',
    ogImage: `${SITE_ORIGIN}/og/og-home.png`,
  },
};

export function getRouteMeta(pathname: string): RouteMeta {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return ROUTE_META[normalized] ?? ROUTE_META['/'];
}

export type CaseSlug = 'pepe-y-roni' | 'kfc' | 'pinilla';

export interface CaseVideoClip {
  id: string;
  label: string;
  poster: string;
  videoUrl: string;
}

export interface CaseStudy {
  index: string;
  slug: CaseSlug;
  client: string;
  shortLabel: string;
  logo: string;
  logoAlt: string;
  title: string;
  credit: string;
  actionLabel: string;
  poster: string;
  videoUrl: string | null;
  youtubeId?: string;
  clips: CaseVideoClip[];
}

export const CASES_LIST: CaseStudy[] = [
  {
    index: '01',
    slug: 'pepe-y-roni',
    client: 'Pepe y Roni',
    shortLabel: 'Pepe y Roni',
    logo: '/assets/logos/pepe-y-roni.png',
    logoAlt: 'Logo de Pepe y Roni',
    title: 'Las filas no son aburridas.',
    credit: 'Concepto y activación en calle',
    actionLabel: 'Ver la pieza',
    poster: '/assets/posters/pepe-horno-real.jpg',
    videoUrl: '/media/pepe-filas.mp4',
    clips: [
      {
        id: 'fila',
        label: 'La fila',
        poster: '/assets/posters/pepe-y-roni.jpg',
        videoUrl: '/media/pepe-filas.mp4',
      },
      {
        id: 'horno',
        label: 'Horno en la calle',
        poster: '/assets/posters/pepe-horno.jpg',
        videoUrl: '/media/pepe-horno-calle.mp4',
      },
      {
        id: 'perroni',
        label: 'Perroni',
        poster: '/assets/posters/pepe-perroni.jpg',
        videoUrl: '/media/pepe-lanzamiento.mp4',
      },
    ],
  },
  {
    index: '02',
    slug: 'kfc',
    client: 'KFC × Dayro Moreno',
    shortLabel: 'KFC',
    logo: '/assets/logos/kfc.png',
    logoAlt: 'Logo de KFC',
    title: 'KFC × Dayro Moreno',
    credit: 'Grabación y edición',
    actionLabel: 'Ver la pieza',
    poster: '/assets/posters/kfc-dayro-moreno.jpg',
    videoUrl: null,
    youtubeId: 'KFKM0zfORiQ',
    clips: [],
  },
  {
    index: '03',
    slug: 'pinilla',
    client: 'Supermercados Comunal',
    shortLabel: 'Comunal',
    logo: '/assets/logos/julian-pinilla.jpg',
    logoAlt: 'Julián Pinilla',
    title: 'Julián Pinilla',
    credit: 'Dirección audiovisual',
    actionLabel: 'Ver la pieza',
    poster: '/assets/posters/julian-pinilla.jpg',
    videoUrl: '/media/julian-pinilla.mp4',
    clips: [
      {
        id: 'pieza',
        label: 'Julián Pinilla',
        poster: '/assets/posters/julian-pinilla.jpg',
        videoUrl: '/media/julian-pinilla.mp4',
      },
    ],
  },
];

export const CAMPAIGN_INSIDE = {
  eyebrow: 'Una campaña, por dentro',
  brief: 'Vamos a lanzar una pizza.',
  marginQuestion: '¿Qué hacemos con la fila?',
  actionBefore: 'Ver la decisión',
  beforeImage: '/assets/posters/pepe-y-roni.jpg',
  beforeAlt: 'Fotograma real en blanco y negro de la fila frente a Pepe y Roni',
  decisionTitle: 'La campaña empezaba en la fila. Sacamos el horno a la calle.',
  decisionLink: 'Ver el proyecto',
  afterImage: '/assets/posters/pepe-horno.jpg',
  afterAlt: 'Fotograma real de Pepe y Roni cocinando pizza en horno de leña sobre un camión en la calle',
};

export const CONTACT_INTENTS = [
  'Un lanzamiento',
  'Una campaña en calle',
  'Un rodaje',
] as const;

export type ContactIntent = (typeof CONTACT_INTENTS)[number];

/**
 * Punto único de configuración del canal comercial de Majo.
 * El canal operativo activo es el envío real por formulario a `POST /api/contact`.
 * Si más adelante se define un destino directo (ej. número de WhatsApp o correo
 * dedicado de Majo), puede configurarse vía variables de entorno `VITE_MAJO_WHATSAPP`
 * o en `server.ts`.
 */
export const CONTACT_CHANNEL_CONFIG = {
  endpoint: '/api/contact',
  ownerName: 'Majo',
  directActionLabel: 'Hablar con Majo',
  skipSelectionLabel: 'Escribirle directamente a Majo',
  whatsappPhone:
    ((import.meta as unknown as { env?: Record<string, string | undefined> })?.env?.VITE_MAJO_WHATSAPP ?? '').trim(),
};

export const SITE_COPY = {
  brand: 'MALA FAMA',
  slogan: 'Que hablen.',
  tagline: 'Dirección creativa para marcas, artistas y proyectos independientes.',
  intro: {
    headlineTop: 'Soluciones',
    headlineBottom: 'creativas 360',
    degree: '°',
    primaryAction: 'Ver plan mensual',
    skipAction: 'Saltar intro',
    drawHint: 'Ráyalo.',
    shortSkip: 'Saltar',
  },
  hero: {
    primaryCta: 'Tengo un proyecto',
    secondaryCta: 'Ver proyectos',
  },
};
