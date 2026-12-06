import dns from 'node:dns';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { isValidEmail, isValidPhone } from './src/data/content.ts';
import { injectRouteHtmlMeta, isKnownRoutePath } from './src/data/seoRoutes.mjs';

dns.setDefaultResultOrder('ipv4first');

const DEFAULT_RECIPIENT_EMAIL = 'malafamaacol@gmail.com';

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));
  app.use(express.urlencoded({ extended: false, limit: '64kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'geolocation=(), microphone=(), camera=()'
    );
    next();
  });

  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.post('/api/contact', async (req, res) => {
    const botField =
      typeof req.body?.['bot-field'] === 'string'
        ? req.body['bot-field'].trim()
        : '';
    if (botField.length > 0) {
      res.status(200).json({ ok: true, receivedAt: new Date().toISOString() });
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
      (process.env.CONTACT_RECIPIENT_EMAIL ?? '').trim() || DEFAULT_RECIPIENT_EMAIL;
    const webhookUrl = (process.env.CONTACT_WEBHOOK_URL ?? '').trim();
    const resendApiKey = (process.env.RESEND_API_KEY ?? '').trim();

    let validWebhookUrl = '';
    if (webhookUrl) {
      try {
        const parsedWebhook = new URL(webhookUrl);
        if (parsedWebhook.protocol === 'https:' || parsedWebhook.protocol === 'http:') {
          validWebhookUrl = parsedWebhook.toString();
        }
      } catch {
        // Ignore malformed webhook URL
      }
    }

    if (validWebhookUrl) {
      try {
        const upstream = await fetch(validWebhookUrl, {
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

        if (upstream.ok) {
          res.status(200).json({
            ok: true,
            actaId,
            intent: intent || null,
            sourceProject: sourceProject || null,
            receivedAt,
          });
          return;
        }
      } catch {
        // Fall through to Resend / FormSubmit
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
          signal: AbortSignal.timeout(10000),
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
            'User-Agent':
              'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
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
          signal: AbortSignal.timeout(12000),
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
            'No pudimos confirmar el envío automático en este entorno. Tus datos siguen intactos para reintentar.',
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
    } catch {
      res.status(503).json({
        ok: false,
        code: 'DESTINATION_UNREACHABLE',
        error:
          'El servidor de correo tardó más de lo normal en responder. Tus datos siguen intactos para reintentar.',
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
        const withMeta = injectRouteHtmlMeta(rawHtml, req.path, origin);
        const transformed = await vite.transformIndexHtml(
          req.originalUrl,
          withMeta
        );
        const statusCode = isKnownRoutePath(req.path) ? 200 : 404;
        res
          .status(statusCode)
          .setHeader('Content-Type', 'text/html')
          .end(transformed);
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
      const withMeta = injectRouteHtmlMeta(rawHtml, req.path, origin);
      const statusCode = isKnownRoutePath(req.path) ? 200 : 404;
      res.status(statusCode).setHeader('Content-Type', 'text/html').end(withMeta);
    });
  }

  app.listen(port, '0.0.0.0');
}

void startServer();
