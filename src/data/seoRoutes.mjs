export const SITE_ORIGIN = 'https://malafamaco.netlify.app';

export const HOME_TITLE =
  'MALA FAMA | Agencia creativa en Bogotá: campañas, calle y producción audiovisual';

export const HOME_DESCRIPTION =
  'Agencia creativa en Bogotá. Campañas en calle, dirección creativa, lanzamientos y producción audiovisual para marcas con ganas de hacerse notar.';

export const ROUTE_META = {
  '/': {
    path: '/',
    caseSlug: null,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    ogImage: `${SITE_ORIGIN}/og/og-home.png`,
    is404: false,
  },
  '/jugadas/pepe-y-roni': {
    path: '/jugadas/pepe-y-roni',
    caseSlug: 'pepe-y-roni',
    title: 'Pepe y Roni | Jugadas MALA FAMA — Campaña en calle y Pizza Master',
    description:
      'Convertimos 40 minutos de fila en el Pizza Master en fiesta callejera con papayera y horno de piedra sobre camión para Pepe y Roni en Bogotá.',
    ogImage: `${SITE_ORIGIN}/og/og-pepe-y-roni.jpg`,
    is404: false,
  },
  '/jugadas/kfc': {
    path: '/jugadas/kfc',
    caseSlug: 'kfc',
    title: 'KFC × Dayro Moreno | Jugadas MALA FAMA — Producción audiovisual',
    description:
      'Grabación detrás de cámara y edición de ritmo para la campaña nacional de KFC con Dayro Moreno. Producción audiovisual por MALA FAMA en Bogotá.',
    ogImage: `${SITE_ORIGIN}/og/og-kfc.jpg`,
    is404: false,
  },
  '/jugadas/pinilla': {
    path: '/jugadas/pinilla',
    caseSlug: 'pinilla',
    title: 'Supermercados Comunal × El chico de la ruana | Jugadas MALA FAMA',
    description:
      'Dirección audiovisual de MALA FAMA para Supermercados Comunal con Julián Pinilla, el chico de la ruana, rodando en Socotá tras el derrumbe.',
    ogImage: `${SITE_ORIGIN}/og/og-pinilla.jpg`,
    is404: false,
  },
  '/404': {
    path: '/404',
    caseSlug: null,
    title: '404 | Página no encontrada — MALA FAMA',
    description:
      'Esta ruta no existe o fue tachada. Vuelve al inicio de MALA FAMA para explorar nuestras campañas en Bogotá.',
    ogImage: `${SITE_ORIGIN}/og/og-home.png`,
    is404: true,
  },
};

export const PROFESSIONAL_SERVICE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'MALA FAMA',
  url: SITE_ORIGIN,
  image: `${SITE_ORIGIN}/og/og-home.png`,
  description: HOME_DESCRIPTION,
  slogan: 'Que hablen.',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Bogotá',
    addressCountry: 'CO',
  },
  areaServed: {
    '@type': 'City',
    name: 'Bogotá',
  },
  serviceType: [
    'Dirección creativa',
    'Activación en calle',
    'Producción audiovisual',
    'Lanzamiento y campañas',
  ],
  sameAs: ['https://www.instagram.com/_malafama.col/'],
};

export function normalizePathname(pathname) {
  if (!pathname) return '/';
  const cleaned = pathname.split('?')[0].split('#')[0].replace(/\/+$/, '');
  return cleaned || '/';
}

export function getRouteMeta(pathname) {
  const normalized = normalizePathname(pathname);
  return ROUTE_META[normalized] ?? ROUTE_META['/404'];
}

export function isKnownRoutePath(pathname) {
  const normalized = normalizePathname(pathname);
  return normalized === '/' || normalized.startsWith('/jugadas/') && Boolean(ROUTE_META[normalized]);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const PRERENDER_CASES = [
  {
    slug: 'pepe-y-roni',
    client: 'Pepe y Roni',
    title: 'Las filas no son aburridas',
    credit: 'Concepto y activación en calle',
    description:
      'En el Pizza Master las filas eran larguísimas y nadie pensaba en quienes esperaban. Pepe y Roni ya tenía una gran pizza. Trajimos una papayera, armamos la fiesta en la fila y la espera se volvió el lugar donde todos querían estar.',
    extra: 'Premios Pepe y Roni en el Pizza Master: 2025 entre los 5 mejores, 2026 ganadores. Piezas: Horno en la calle y Pepe y Roni × Jacobsen.',
  },
  {
    slug: 'kfc',
    client: 'KFC × Dayro Moreno',
    title: 'KFC × Dayro Moreno',
    credit: 'Grabación y edición',
    description:
      'Estuvimos detrás de cámara en la campaña de KFC con Dayro Moreno. Después del rodaje, elegimos las tomas y armamos el corte final.',
    extra: '',
  },
  {
    slug: 'pinilla',
    client: 'Supermercados Comunal',
    title: 'El chico de la ruana · Julián Pinilla',
    credit: 'Dirección audiovisual',
    description:
      'Socotá había vivido un derrumbe. Allí cubrimos la campaña de Supermercados Comunal con Julián Pinilla, el chico de la ruana.',
    extra: '',
  },
];

/**
 * Genera el contenido HTML semántico dentro de <div id="root"> para que crawlers
 * y navegadores sin JavaScript vean el contenido completo de cada ruta y un solo <h1>.
 */
export function renderSsrSemanticHtml(pathname) {
  const meta = getRouteMeta(pathname);

  if (meta.is404) {
    return [
      '<div class="mf-ssr-shell bg-[#0B0B0B] text-[#F6F2EA] min-h-screen px-6 py-16">',
      '<header class="mx-auto max-w-[1360px] pb-8"><a href="/">MALA FAMA</a></header>',
      '<main class="mx-auto max-w-[780px] text-center space-y-6">',
      '<p>404</p>',
      '<h1>Alguien ya tachó esta página.</h1>',
      '<p>La ruta que buscas no existe o cambió de lugar. Vuelve al inicio de MALA FAMA para conocer nuestras campañas en Bogotá.</p>',
      '<a href="/">Volver al inicio →</a>',
      '</main>',
      '</div>',
    ].join('');
  }

  const activeCase = meta.caseSlug
    ? PRERENDER_CASES.find((item) => item.slug === meta.caseSlug) ?? PRERENDER_CASES[0]
    : null;

  const heroHeading = activeCase
    ? `<p>Soluciones creativas 360° · MALA FAMA — Que hablen.</p>`
    : `<h1>Soluciones creativas 360°</h1><p>MALA FAMA — Que hablen. Dirección creativa para marcas, artistas y proyectos independientes desde Bogotá.</p>`;

  const caseHtml = PRERENDER_CASES.map((item) => {
    const isCurrent = activeCase?.slug === item.slug;
    const headingTag = isCurrent ? 'h1' : 'h3';
    return [
      `<article id="caso-${escapeHtml(item.slug)}">`,
      `<p><a href="/jugadas/${escapeHtml(item.slug)}">${escapeHtml(item.client)}</a></p>`,
      `<${headingTag}>${escapeHtml(item.title)}</${headingTag}>`,
      `<p>${escapeHtml(item.credit)}</p>`,
      `<p>${escapeHtml(item.description)}</p>`,
      item.extra ? `<p>${escapeHtml(item.extra)}</p>` : '',
      '</article>',
    ].join('');
  }).join('');

  return [
    '<div class="mf-ssr-shell bg-[#0B0B0B] text-[#F6F2EA]">',
    '<header><a href="/">MALA FAMA</a><nav aria-label="Navegación principal"><a href="/#que-hacemos">Qué hacemos</a> <a href="/#proyectos">Nuestras campañas</a> <a href="/#contacto">Contacto</a></nav></header>',
    '<main>',
    `<section id="inicio">${heroHeading}</section>`,
    '<section id="que-hacemos">',
    '<h2>Qué hacemos</h2>',
    '<ul>',
    '<li><h3>Dirección creativa</h3><p>Construimos el concepto, el tono y el arranque visual de cada campaña hasta que la idea tenga fuerza propia.</p></li>',
    '<li><h3>Activación en calle</h3><p>Diseñamos lo que pasa en la calle y cómo participa la gente.</p></li>',
    '<li><h3>Producción audiovisual</h3><p>Planeamos, grabamos y cortamos piezas pensadas para el lugar exacto donde van a pegar.</p></li>',
    '<li><h3>Lanzamiento y campañas</h3><p>Preparamos el ruido antes del estreno, el impacto el día que sale y el seguimiento.</p></li>',
    '</ul>',
    '</section>',
    '<section id="campana-por-dentro">',
    '<h2>Vamos a lanzar una pizza.</h2>',
    '<p>Una campaña, por dentro · Pepe y Roni. Convertimos la fila en la fiesta del lanzamiento con música en vivo y horno de piedra en camión.</p>',
    '</section>',
    '<section id="proyectos">',
    '<h2>Nuestras campañas</h2>',
    caseHtml,
    '</section>',
    '<section id="contacto">',
    '<h2>¿Qué estás preparando?</h2>',
    '<p>Cuéntanos tu proyecto para lanzamientos, campañas en calle o rodajes desde Bogotá.</p>',
    '</section>',
    '</main>',
    '<footer><p>MALA FAMA — Que hablen.</p><a href="https://www.instagram.com/_malafama.col/">@_malafama.col</a></footer>',
    '</div>',
  ].join('');
}

export function injectRouteHtmlMeta(html, pathname, origin = SITE_ORIGIN) {
  const meta = getRouteMeta(pathname);
  const fullUrl = meta.is404 ? `${origin}${normalizePathname(pathname)}` : `${origin}${meta.path}`;
  const ogImg = meta.ogImage.replace(SITE_ORIGIN, origin);
  const escapeAttr = (str) =>
    String(str).replaceAll('&', '&amp;').replaceAll('"', '&quot;');

  const semanticBody = renderSsrSemanticHtml(pathname);

  return html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(meta.title)}</title>`)
    .replace(
      /<meta\b[^>]*\bname="description"[^>]*>/i,
      `<meta name="description" content="${escapeAttr(meta.description)}" />`
    )
    .replace(
      /<link\b[^>]*\brel="canonical"[^>]*>/i,
      `<link rel="canonical" href="${escapeAttr(fullUrl)}" />`
    )
    .replace(
      /<meta\b[^>]*\bproperty="og:url"[^>]*>/i,
      `<meta property="og:url" content="${escapeAttr(fullUrl)}" />`
    )
    .replace(
      /<meta\b[^>]*\bproperty="og:title"[^>]*>/i,
      `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
    )
    .replace(
      /<meta\b[^>]*\bproperty="og:description"[^>]*>/i,
      `<meta property="og:description" content="${escapeAttr(meta.description)}" />`
    )
    .replace(
      /<meta\b[^>]*\bproperty="og:image"[^>]*>/i,
      `<meta property="og:image" content="${escapeAttr(ogImg)}" />`
    )
    .replace(
      /<meta\b[^>]*\bname="twitter:title"[^>]*>/i,
      `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`
    )
    .replace(
      /<meta\b[^>]*\bname="twitter:description"[^>]*>/i,
      `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
    )
    .replace(
      /<meta\b[^>]*\bname="twitter:image"[^>]*>/i,
      `<meta name="twitter:image" content="${escapeAttr(ogImg)}" />`
    )
    .replace(
      /<div id="root">[\s\S]*?<\/div>/i,
      `<div id="root">${semanticBody}</div>`
    );
}
