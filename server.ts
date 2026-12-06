import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  CONTACT_RECIPIENT_EMAIL,
  SITE_ORIGIN,
  getRouteMeta,
  isValidEmail,
  isValidPhone,
} from './src/data/content.ts';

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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  // Canal de contacto institucional de MALA FAMA (/api/contact -> malafamacol@gmail.com)
  app.post('/api/contact', async (req, res) => {
    if (req.query.simulateError === '1') {
      res.status(503).json({
        ok: false,
        error:
          'No pudimos enviar el mensaje en este intento. Tus datos siguen intactos para reintentar.',
      });
      return;
    }

    const intent =
      typeof req.body?.intent === 'string'
        ? req.body.intent.trim().slice(0, 120)
        : '';
    const sourceProject =
      typeof req.body?.sourceProject === 'string'
        ? req.body.sourceProject.trim().slice(0, 120)
        : '';
    const name =
      typeof req.body?.name === 'string'
        ? req.body.name.trim().slice(0, 120)
        : '';
    const phone =
      typeof req.body?.phone === 'string'
        ? req.body.phone.trim().slice(0, 30)
        : '';
    const contact =
      typeof req.body?.contact === 'string' ? req.body.contact.trim() : '';
    const message =
      typeof req.body?.message === 'string'
        ? req.body.message.trim().slice(0, 4000)
        : typeof req.body?.problem === 'string'
          ? req.body.problem.trim().slice(0, 4000)
          : '';

    if (name.length < 2) {
      res.status(400).json({
        ok: false,
        error: 'Cuéntanos tu nombre o el de tu empresa.',
      });
      return;
    }

    if (!isValidPhone(phone)) {
      res.status(400).json({
        ok: false,
        error: 'Ingresa un número de teléfono válido para contactarte.',
      });
      return;
    }

    if (!isValidEmail(contact)) {
      res.status(400).json({
        ok: false,
        error: 'Ingresa un correo válido para responderte.',
      });
      return;
    }

    if (message.length < 4) {
      res.status(400).json({
        ok: false,
        error: 'Cuéntanos en pocas líneas qué tienes en mente antes de enviar.',
      });
      return;
    }

    const receivedAt = new Date().toISOString();
    const actaId = `MF-${Date.now().toString(36).toUpperCase()}`;
    const recipientEmail =
      (process.env.CONTACT_RECIPIENT_EMAIL ?? '').trim() || CONTACT_RECIPIENT_EMAIL;
    const webhookUrl = (process.env.CONTACT_WEBHOOK_URL ?? '').trim();
    const resendApiKey = (process.env.RESEND_API_KEY ?? '').trim();
    const isTestDryRun =
      !isProd && req.headers['x-mf-test-dryrun'] === '1';

    if (isTestDryRun) {
      res.status(200).json({
        ok: true,
        dryRun: true,
        actaId,
        recipientEmail,
        intent: intent || null,
        sourceProject: sourceProject || null,
        name,
        phone,
        receivedAt,
      });
      return;
    }

    if (webhookUrl) {
      try {
        const upstream = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studio: 'MALA FAMA',
            recipientEmail,
            actaId,
            intent: intent || null,
            sourceProject: sourceProject || null,
            name,
            phone,
            contact,
            message,
            receivedAt,
          }),
          signal: AbortSignal.timeout(8000),
        });

        if (!upstream.ok) {
          res.status(502).json({
            ok: false,
            error:
              'El buzón del estudio no confirmó la recepción. Tus datos siguen intactos para reintentar.',
          });
          return;
        }

        res.status(200).json({
          ok: true,
          actaId,
          intent: intent || null,
          sourceProject: sourceProject || null,
          receivedAt,
        });
        return;
      } catch {
        res.status(502).json({
          ok: false,
          error:
            'No hubo conexión con el buzón del estudio. Tus datos siguen intactos para reintentar.',
        });
        return;
      }
    }

    if (resendApiKey) {
      try {
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'MALA FAMA Web <onboarding@resend.dev>',
            to: [recipientEmail],
            reply_to: contact,
            subject: `[MALA FAMA] ${intent || 'Nuevo proyecto'} — ${name}`,
            text: [
              `Registro: ${actaId}`,
              `Nombre o empresa: ${name}`,
              `Teléfono: ${phone}`,
              `Correo: ${contact}`,
              `Motivo: ${intent || 'Consulta general'}`,
              sourceProject ? `Referencia: ${sourceProject}` : null,
              '',
              'Mensaje:',
              message,
            ]
              .filter(Boolean)
              .join('\n'),
          }),
          signal: AbortSignal.timeout(8000),
        });

        if (!resendRes.ok) {
          res.status(502).json({
            ok: false,
            error:
              'No pudimos entregar el mensaje en este intento. Tus datos siguen intactos.',
          });
          return;
        }

        res.status(200).json({
          ok: true,
          actaId,
          intent: intent || null,
          sourceProject: sourceProject || null,
          receivedAt,
        });
        return;
      } catch {
        res.status(502).json({
          ok: false,
          error:
            'No hubo conexión con el servicio de correo. Tus datos siguen intactos para reintentar.',
        });
        return;
      }
    }

    // Envío directo a malafamacol@gmail.com vía FormSubmit AJAX (requiere activación inicial única en la bandeja)
    try {
      const originHeader =
        process.env.APP_URL?.replace(/\/+$/, '') ||
        `${req.protocol}://${req.get('host')}`;
      const formSubmitRes = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Origin: originHeader,
            Referer: `${originHeader}/`,
          },
          body: JSON.stringify({
            _subject: `[MALA FAMA] ${intent || 'Nuevo proyecto'} — ${name}`,
            _replyto: contact,
            Registro: actaId,
            Nombre_o_Empresa: name,
            Telefono: phone,
            Correo: contact,
            Motivo: intent || 'Consulta general',
            Proyecto_Referencia: sourceProject || 'Ninguno',
            Mensaje: message,
          }),
          signal: AbortSignal.timeout(8000),
        }
      );

      const fsBody = (await formSubmitRes.json().catch(() => ({}))) as {
        success?: boolean | string;
      };
      const accepted =
        formSubmitRes.ok &&
        (fsBody.success === true || fsBody.success === 'true');

      if (!accepted) {
        res.status(503).json({
          ok: false,
          code: 'MAILBOX_ACTIVATION_REQUIRED',
          error:
            'El buzón aún requiere activación inicial para recibir mensajes automáticos. Tus datos siguen intactos para reintentar.',
        });
        return;
      }

      res.status(200).json({
        ok: true,
        actaId,
        intent: intent || null,
        sourceProject: sourceProject || null,
        receivedAt,
      });
      return;
    } catch {
      res.status(503).json({
        ok: false,
        code: 'DESTINATION_UNREACHABLE',
        error:
          'No pudimos conectar con el buzón del estudio en este momento. Tus datos siguen intactos para reintentar.',
      });
    }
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
