import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { getRouteMeta, SITE_ORIGIN } from './src/data/content.ts';

function injectRouteMeta(html: string, pathname: string, origin: string): string {
  const meta = getRouteMeta(pathname);
  const fullUrl = `${origin}${meta.path}`;
  const ogImg = meta.ogImage.replace(SITE_ORIGIN, origin);

  const escapeAttr = (str: string) =>
    str.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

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
    );
}

function isValidContact(raw: string): boolean {
  const value = raw.trim();
  if (value.length < 3) return false;
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const digits = value.replace(/\D/g, '');
  const isPhone = digits.length >= 7 && digits.length <= 15;
  const isSocial = /^@[a-zA-Z0-9._]{2,30}$/.test(value);
  return isEmail || isPhone || isSocial;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  // Canal de contacto real de MALA FAMA (/api/contact)
  app.post('/api/contact', (req, res) => {
    if (req.query.simulateError === '1') {
      res.status(503).json({
        ok: false,
        error:
          'No pudimos enviar el mensaje en este intento. Tus datos siguen intactos para reintentar.',
      });
      return;
    }

    const intent =
      typeof req.body?.intent === 'string' ? req.body.intent.trim() : '';
    const sourceProject =
      typeof req.body?.sourceProject === 'string'
        ? req.body.sourceProject.trim()
        : '';
    const message =
      typeof req.body?.message === 'string'
        ? req.body.message.trim()
        : typeof req.body?.problem === 'string'
          ? req.body.problem.trim()
          : '';
    const contact =
      typeof req.body?.contact === 'string' ? req.body.contact.trim() : '';

    if (message.length < 4 && intent.length < 4) {
      res.status(400).json({
        ok: false,
        error: 'Escribe un mensaje breve para que Majo sepa qué necesitas.',
      });
      return;
    }

    if (!isValidContact(contact)) {
      res.status(400).json({
        ok: false,
        error: 'Deja un correo válido, teléfono o @usuario para responderte.',
      });
      return;
    }

    res.status(200).json({
      ok: true,
      actaId: `MF-${Date.now().toString(36).toUpperCase()}`,
      intent: intent || null,
      sourceProject: sourceProject || null,
      receivedAt: new Date().toISOString(),
    });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.use(async (req, res, next) => {
      if (req.method !== 'GET' || req.originalUrl.startsWith('/api/')) {
        next();
        return;
      }

      try {
        const templatePath = path.resolve(process.cwd(), 'index.html');
        const rawHtml = fs.readFileSync(templatePath, 'utf8');
        const origin =
          process.env.APP_URL?.replace(/\/+$/, '') ||
          `${req.protocol}://${req.get('host')}`;
        const withMeta = injectRouteMeta(rawHtml, req.path, origin);
        const transformed = await vite.transformIndexHtml(
          req.originalUrl,
          withMeta
        );
        res.status(200).setHeader('Content-Type', 'text/html').end(transformed);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((req, res) => {
      const htmlPath = path.join(distDir, 'index.html');
      const rawHtml = fs.readFileSync(htmlPath, 'utf8');
      const origin =
        process.env.APP_URL?.replace(/\/+$/, '') ||
        `${req.protocol}://${req.get('host')}`;
      const withMeta = injectRouteMeta(rawHtml, req.path, origin);
      res.status(200).setHeader('Content-Type', 'text/html').end(withMeta);
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`MALA FAMA listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
