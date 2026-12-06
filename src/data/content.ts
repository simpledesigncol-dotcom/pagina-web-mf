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
  aliases?: string[];
  shortLabel: string;
  label: string;
  credit: string;
  description: string;
  resultsTitle?: string;
  results?: string[];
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
  description: string;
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
    title: 'Las filas no son aburridas',
    credit: 'Concepto y activación en calle',
    description:
      'En el Pizza Master las filas eran larguísimas y nadie pensaba en quienes esperaban. Pepe y Roni ya tenía una gran pizza. Trajimos una papayera, armamos la fiesta en la fila y la espera se volvió el lugar donde todos querían estar.',
    poster: '/assets/posters/pepe-y-roni.jpg',
    videoUrl: '/media/pepe-filas.mp4',
    clips: [
      {
        id: 'fila',
        aliases: ['las-filas-no-son-aburridas', 'filas'],
        shortLabel: 'Las filas no son aburridas',
        label: 'Las filas no son aburridas',
        credit: 'Concepto y activación en calle',
        description:
          'En el Pizza Master las filas eran larguísimas y nadie pensaba en quienes esperaban. Pepe y Roni ya tenía una gran pizza. Trajimos una papayera, armamos la fiesta en la fila y la espera se volvió el lugar donde todos querían estar.',
        resultsTitle: 'Premios · Pepe y Roni en el Pizza Master',
        results: ['2025 · Entre los 5 mejores', '2026 · Ganadores'],
        poster: '/assets/posters/pepe-y-roni.jpg',
        videoUrl: '/media/pepe-filas.mp4',
      },
      {
        id: 'horno',
        aliases: ['el-horno', 'horno-en-la-calle'],
        shortLabel: 'El horno',
        label: 'Horno en la calle',
        credit: 'Activación y producción en calle',
        description:
          'Sacamos el horno de Pepe y Roni sobre la plataforma de un camión para hornear pizzas en movimiento y llevarlas recién salidas del fuego directo a la calle.',
        poster: '/assets/posters/pepe-horno.jpg',
        videoUrl: '/media/pepe-horno-calle.mp4',
      },
      {
        id: 'jacobsen',
        aliases: ['perroni', 'pepe-y-roni-jacobsen'],
        shortLabel: 'Jacobsen',
        label: 'Pepe y Roni × Jacobsen',
        credit: 'Dirección creativa y producción',
        description:
          'Colaboración entre Pepe y Roni y Jacobsen para presentar la edición de temporada por Oktoberfest.',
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
    description:
      'Estuvimos detrás de cámara en la campaña de KFC con Dayro Moreno. Después del rodaje, elegimos las tomas y armamos el corte que ves aquí.',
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
    logoAlt: 'El chico de la ruana — Julián Pinilla',
    title: 'El chico de la ruana · Julián Pinilla',
    credit: 'Dirección audiovisual',
    description:
      'Socotá había vivido un derrumbe. Allí cubrimos la campaña de Supermercados Comunal con Julián Pinilla, el chico de la ruana.',
    poster: '/assets/posters/julian-pinilla.jpg',
    videoUrl: '/media/julian-pinilla.mp4',
    clips: [
      {
        id: 'pieza',
        aliases: ['julian-pinilla', 'comunal', 'chico-de-la-ruana'],
        shortLabel: 'El chico de la ruana',
        label: 'El chico de la ruana · Julián Pinilla',
        credit: 'Dirección audiovisual',
        description:
          'Socotá había vivido un derrumbe. Allí cubrimos la campaña de Supermercados Comunal con Julián Pinilla, el chico de la ruana.',
        poster: '/assets/posters/julian-pinilla.jpg',
        videoUrl: '/media/julian-pinilla.mp4',
      },
    ],
  },
];

export function resolveCaseClipId(slug: CaseSlug, rawClip: string): string {
  const caseItem = CASES_LIST.find((c) => c.slug === slug);
  if (!caseItem || caseItem.clips.length === 0) return '';
  const normalized = rawClip.trim().toLowerCase();
  if (!normalized) return caseItem.clips[0].id;
  const matched = caseItem.clips.find(
    (clip) =>
      clip.id === normalized ||
      clip.aliases?.some((alias) => alias.toLowerCase() === normalized)
  );
  return matched?.id ?? caseItem.clips[0].id;
}

export function buildCaseQueryPath(slug: CaseSlug, clipId?: string): string {
  const params = new URLSearchParams();
  params.set('proyecto', slug);
  if (clipId) {
    params.set('corte', clipId);
  }
  return `?${params.toString()}#proyectos`;
}

export interface DifferenceFront {
  id: string;
  title: string;
  agencyHabit: string;
  malaFamaWay: string;
  caseSlug: CaseSlug;
}

export const STUDIO_DIFFERENCE = {
  headline: 'Qué hacemos',
  panelTitle: 'De lo típico a MALA FAMA',
  label: 'Lo de siempre',
  ourWayLabel: 'MALA FAMA',
  help: 'Pasa sobre la frase o elige un servicio.',
  repeatLabel: 'Repetir gesto',
  nextLabel: 'Una campaña, por dentro',
  fronts: [
    {
      id: 'direccion',
      title: 'Dirección creativa',
      agencyHabit: 'Otra presentación.',
      malaFamaWay:
        'Construimos el concepto, el tono y el arranque visual de cada campaña hasta que la idea tenga fuerza propia y se entienda de una.',
      caseSlug: 'pepe-y-roni' as CaseSlug,
    },
    {
      id: 'calle',
      title: 'Activación en calle',
      agencyHabit: 'Repartir volantes.',
      malaFamaWay: 'Diseñamos lo que pasa en la calle y cómo participa la gente.',
      caseSlug: 'pepe-y-roni' as CaseSlug,
    },
    {
      id: 'produccion',
      title: 'Producción audiovisual',
      agencyHabit: 'Un video de plantilla.',
      malaFamaWay:
        'Planeamos, grabamos y cortamos piezas pensadas para el lugar exacto donde van a pegar, sin poses acartonadas ni fórmulas repetidas.',
      caseSlug: 'kfc' as CaseSlug,
    },
    {
      id: 'lanzamientos',
      title: 'Lanzamiento y campañas',
      agencyHabit: 'Poner “Ya disponible”.',
      malaFamaWay:
        'Preparamos el ruido antes del estreno, el impacto el día que sale y el seguimiento para que no muera al otro día.',
      caseSlug: 'pinilla' as CaseSlug,
    },
  ] satisfies DifferenceFront[],
};

export const CAMPAIGN_INSIDE = {
  eyebrow: 'Una campaña, por dentro · Pepe y Roni',
  brief: 'Vamos a lanzar una pizza.',
  marginQuestion: '¿Qué hacemos con la fila?',
  ideaLabel: '01 · La idea',
  ideaText:
    'Nadie disfruta esperar 40 minutos afuera del local. En lugar de repartir volantes, decidimos convertir la fila en la fiesta del lanzamiento.',
  executionLabel: '02 · Cómo la ejecutamos',
  executionText:
    'Llevamos música en vivo para prender la acera y montamos un horno de piedra real en un camión para hornear directo en la calle y grabar reacciones sin guion.',
  ctaLabel: 'Ver la campaña completa',
  nextLabel: 'Ir a nuestras campañas',
  scenes: [
    {
      clipId: 'fila',
      step: '01 · La idea',
      caption: 'Convertir la espera en fiesta callejera',
      poster: '/assets/posters/pepe-y-roni.jpg',
      videoUrl: '/media/pepe-filas.mp4',
      startSec: 38,
      endSec: 59,
    },
    {
      clipId: 'horno',
      step: '02 · Ejecución',
      caption: 'Horno de leña encendido sobre un camión',
      poster: '/assets/posters/pepe-horno-real.jpg',
      videoUrl: '/media/pepe-horno-calle.mp4',
      startSec: 0,
      endSec: 12.5,
    },
  ],
};

export interface ContactIntentOption {
  label: string;
  value: string;
  helper?: string;
}

export const CONTACT_INTENTS: ContactIntentOption[] = [
  { label: 'Un lanzamiento', value: 'Un lanzamiento' },
  { label: 'Una campaña en calle', value: 'Una campaña en calle' },
  { label: 'Un rodaje', value: 'Un rodaje' },
  {
    label: 'Tengo otra cosa en mente',
    value: 'Otro',
    helper: 'Empieza por lo que quieres que pase.',
  },
];

export const CONTACT_RECIPIENT_EMAIL = 'malafamacol@gmail.com';

export const SOCIAL_LINKS = {
  instagram: {
    label: 'Instagram',
    handle: '@_malafama.col',
    url: 'https://www.instagram.com/_malafama.col/',
  },
};

export function isValidEmail(raw: string): boolean {
  const value = raw.trim();
  if (value.length < 5 || value.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function isValidPhone(raw: string): boolean {
  const value = raw.trim();
  if (value.length < 7 || value.length > 30) return false;
  if (!/^[+\d\s().-]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

/**
 * Canal institucional de contacto de MALA FAMA.
 * Envía los mensajes por `POST /api/contact` hacia `malafamacol@gmail.com`.
 */
export const CONTACT_CHANNEL_CONFIG = {
  endpoint: '/api/contact',
  recipientEmail: CONTACT_RECIPIENT_EMAIL,
  openStudioCta: 'Escribir al estudio',
  formTitle: 'Escribir a MALA FAMA',
  nameLabel: 'Nombre o empresa',
  phoneLabel: 'Teléfono de contacto',
  emailLabel: 'Tu correo',
  messageLabel: '¿Qué tienes en mente?',
  submitLabel: 'Enviar mensaje',
};

export const SITE_COPY = {
  brand: 'MALA FAMA',
  slogan: 'Que hablen.',
  tagline: 'Dirección creativa para marcas, artistas y proyectos independientes.',
  intro: {
    eyebrow: 'Estudio creativo · Campañas, calle y producción audiovisual',
    headlineTop: 'Soluciones',
    headlineBottom: 'creativas 360',
    degree: '°',
    primaryAction: 'Ver planes mensuales',
    primaryHint: 'Toca para abrir el marcador y romper la fachada',
    drawCue: 'Raya sobre cualquier parte de la pantalla para entrar',
  },
  hero: {
    primaryCta: 'Tengo un proyecto',
    secondaryCta: 'Cómo trabajamos',
  },
};
