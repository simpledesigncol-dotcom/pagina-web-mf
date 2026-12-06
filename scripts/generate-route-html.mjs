import fs from 'node:fs';
import path from 'node:path';
import { SITE_ORIGIN, injectRouteHtmlMeta } from '../src/data/seoRoutes.mjs';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');

if (fs.existsSync(BASE_HTML_PATH)) {
  const baseHtml = fs.readFileSync(BASE_HTML_PATH, 'utf8');

  const routeTargets = [
    { route: '/', outFile: BASE_HTML_PATH },
    {
      route: '/jugadas/pepe-y-roni',
      outFile: path.join(DIST_DIR, 'jugadas', 'pepe-y-roni', 'index.html'),
    },
    {
      route: '/jugadas/kfc',
      outFile: path.join(DIST_DIR, 'jugadas', 'kfc', 'index.html'),
    },
    {
      route: '/jugadas/pinilla',
      outFile: path.join(DIST_DIR, 'jugadas', 'pinilla', 'index.html'),
    },
    {
      route: '/404',
      outFile: path.join(DIST_DIR, '404.html'),
    },
  ];

  for (const target of routeTargets) {
    fs.mkdirSync(path.dirname(target.outFile), { recursive: true });
    const rendered = injectRouteHtmlMeta(baseHtml, target.route, SITE_ORIGIN);
    fs.writeFileSync(target.outFile, rendered, 'utf8');
  }
}
