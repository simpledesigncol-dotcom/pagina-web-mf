import {
  CONTACT_RECIPIENT_EMAIL,
  isValidEmail,
  isValidPhone,
} from '../../src/data/content';

export async function handler(event: {
  httpMethod: string;
  body: string | null;
  headers?: Record<string, string | undefined>;
  queryStringParameters?: Record<string, string | undefined>;
}) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, error: 'Método no permitido' }),
    };
  }

  if (event.queryStringParameters?.simulateError === '1') {
    return {
      statusCode: 503,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ok: false,
        error:
          'No pudimos enviar el mensaje en este intento. Tus datos siguen intactos para reintentar.',
      }),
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
  } = {};

  try {
    parsed = event.body ? JSON.parse(event.body) : {};
  } catch {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, error: 'Formato inválido' }),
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
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ok: false,
        error: 'Cuéntanos tu nombre o el de tu empresa.',
      }),
    };
  }

  if (!isValidPhone(phone)) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ok: false,
        error: 'Ingresa un número de teléfono válido para contactarte.',
      }),
    };
  }

  if (!isValidEmail(contact)) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ok: false,
        error: 'Ingresa un correo válido para responderte.',
      }),
    };
  }

  if (message.length < 4) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ok: false,
        error: 'Cuéntanos en pocas líneas qué tienes en mente antes de enviar.',
      }),
    };
  }

  const actaId = `MF-${Date.now().toString(36).toUpperCase()}`;
  const receivedAt = new Date().toISOString();
  const recipientEmail =
    (process.env.CONTACT_RECIPIENT_EMAIL ?? '').trim() || CONTACT_RECIPIENT_EMAIL;
  const webhookUrl = (process.env.CONTACT_WEBHOOK_URL ?? '').trim();
  const resendApiKey = (process.env.RESEND_API_KEY ?? '').trim();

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
      });

      if (!upstream.ok) {
        return {
          statusCode: 502,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ok: false,
            error:
              'El buzón del estudio no confirmó la recepción. Tus datos siguen intactos para reintentar.',
          }),
        };
      }

      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ok: false,
          error: 'No hubo conexión con el buzón de MALA FAMA. Tus datos siguen intactos.',
        }),
      };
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
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ok: false,
            error: 'No pudimos entregar el mensaje en este intento. Tus datos siguen intactos.',
          }),
        };
      }

      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ok: false,
          error: 'No hubo conexión con el servicio de correo. Tus datos siguen intactos.',
        }),
      };
    }
  }

  try {
    const formSubmitRes = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ok: false,
          code: 'MAILBOX_ACTIVATION_REQUIRED',
          error:
            'El buzón aún requiere activación inicial para recibir mensajes automáticos. Tus datos siguen intactos.',
        }),
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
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
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ok: false,
        error: 'No pudimos conectar con el buzón del estudio en este momento. Tus datos siguen intactos.',
      }),
    };
  }
}
