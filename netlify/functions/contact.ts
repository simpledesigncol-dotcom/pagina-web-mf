function isValidEmail(raw: string): boolean {
  const value = raw.trim();
  if (value.length < 5 || value.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function handler(event: {
  httpMethod: string;
  body: string | null;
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

  const intent = typeof parsed.intent === 'string' ? parsed.intent.trim() : '';
  const sourceProject =
    typeof parsed.sourceProject === 'string' ? parsed.sourceProject.trim() : '';
  const message =
    typeof parsed.message === 'string'
      ? parsed.message.trim()
      : typeof parsed.problem === 'string'
        ? parsed.problem.trim()
        : '';
  const contact = typeof parsed.contact === 'string' ? parsed.contact.trim() : '';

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

  const webhookUrl = (process.env.CONTACT_WEBHOOK_URL ?? '').trim();
  if (!webhookUrl) {
    return {
      statusCode: 503,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ok: false,
        code: 'DESTINATION_NOT_CONFIGURED',
        error:
          'El buzón institucional de MALA FAMA todavía no tiene un destino configurado (CONTACT_WEBHOOK_URL). Tu mensaje sigue intacto.',
      }),
    };
  }

  const actaId = `MF-${Date.now().toString(36).toUpperCase()}`;
  const receivedAt = new Date().toISOString();

  try {
    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studio: 'MALA FAMA',
        actaId,
        intent: intent || null,
        sourceProject: sourceProject || null,
        message,
        contact,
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
        error:
          'No hubo conexión con el buzón de MALA FAMA. Tus datos siguen intactos para reintentar.',
      }),
    };
  }
}
