import { isValidEmail, isValidPhone } from '../../src/data/content';

const DEFAULT_RECIPIENT_EMAIL = 'malafamaacol@gmail.com';

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'X-Content-Type-Options': 'nosniff',
};

export async function handler(event: {
  httpMethod: string;
  body: string | null;
}) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: false, error: 'Método no permitido' }),
    };
  }

  let parsed: {
    intent?: string;
    sourceProject?: string;
    name?: string;
    phone?: string;
    message?: string;
    problem?: string;
    contact?: string;
    'bot-field'?: string;
  } = {};

  try {
    parsed = event.body ? JSON.parse(event.body) : {};
  } catch {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: false, error: 'Formato inválido' }),
    };
  }

  if (typeof parsed['bot-field'] === 'string' && parsed['bot-field'].trim().length > 0) {
    return {
      statusCode: 200,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: true, receivedAt: new Date().toISOString() }),
    };
  }

  const intent =
    typeof parsed.intent === 'string' ? parsed.intent.trim().slice(0, 120) : '';
  const sourceProject =
    typeof parsed.sourceProject === 'string'
      ? parsed.sourceProject.trim().slice(0, 120)
      : '';
  const name =
    typeof parsed.name === 'string' ? parsed.name.trim().slice(0, 120) : '';
  const phone =
    typeof parsed.phone === 'string' ? parsed.phone.trim().slice(0, 30) : '';
  const contact = typeof parsed.contact === 'string' ? parsed.contact.trim() : '';
  const message =
    typeof parsed.message === 'string'
      ? parsed.message.trim().slice(0, 4000)
      : typeof parsed.problem === 'string'
        ? parsed.problem.trim().slice(0, 4000)
        : '';

  if (name.length < 2) {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({
        ok: false,
        error: 'Cuéntanos tu nombre o el de tu empresa.',
      }),
    };
  }

  if (!isValidPhone(phone)) {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({
        ok: false,
        error: 'Ingresa un número de teléfono válido para contactarte.',
      }),
    };
  }

  if (!isValidEmail(contact)) {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({
        ok: false,
        error: 'Ingresa un correo válido para responderte.',
      }),
    };
  }

  if (message.length < 4) {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({
        ok: false,
        error: 'Cuéntanos en pocas líneas qué tienes en mente antes de enviar.',
      }),
    };
  }

  const actaId = `MF-${Date.now().toString(36).toUpperCase()}`;
  const receivedAt = new Date().toISOString();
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
        return {
          statusCode: 200,
          headers: JSON_HEADERS,
          body: JSON.stringify({
            ok: true,
            actaId,
            intent: intent || null,
            sourceProject: sourceProject || null,
            receivedAt,
          }),
        };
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
      });

      if (!resendRes.ok) {
        return {
          statusCode: 502,
          headers: JSON_HEADERS,
          body: JSON.stringify({
            ok: false,
            error: 'No pudimos entregar el mensaje en este intento. Tus datos siguen intactos.',
          }),
        };
      }

      return {
        statusCode: 200,
        headers: JSON_HEADERS,
        body: JSON.stringify({
          ok: true,
          actaId,
          intent: intent || null,
          sourceProject: sourceProject || null,
          receivedAt,
        }),
      };
    } catch {
      return {
        statusCode: 502,
        headers: JSON_HEADERS,
        body: JSON.stringify({
          ok: false,
          error: 'No hubo conexión con el servicio de correo. Tus datos siguen intactos.',
        }),
      };
    }
  }

  try {
    const originHeader =
      process.env.URL?.replace(/\/+$/, '') || 'https://malafamaco.netlify.app';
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
      return {
        statusCode: 503,
        headers: JSON_HEADERS,
        body: JSON.stringify({
          ok: false,
          code: 'MAILBOX_ACTIVATION_REQUIRED',
          error:
            'Falta activar el formulario una sola vez en la bandeja del estudio o configurar RESEND_API_KEY / CONTACT_WEBHOOK_URL. Tus datos siguen intactos.',
        }),
      };
    }

    return {
      statusCode: 200,
      headers: JSON_HEADERS,
      body: JSON.stringify({
        ok: true,
        actaId,
        intent: intent || null,
        sourceProject: sourceProject || null,
        receivedAt,
      }),
    };
  } catch {
    return {
      statusCode: 503,
      headers: JSON_HEADERS,
      body: JSON.stringify({
        ok: false,
        error:
          'El servicio de correo no respondió a tiempo. Para envío inmediato configura RESEND_API_KEY o CONTACT_WEBHOOK_URL; tus datos siguen intactos.',
      }),
    };
  }
}
