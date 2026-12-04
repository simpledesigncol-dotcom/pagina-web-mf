function isValidContact(raw: string): boolean {
  const value = raw.trim();
  if (value.length < 3) return false;
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const digits = value.replace(/\D/g, '');
  const isPhone = digits.length >= 7 && digits.length <= 15;
  const isSocial = /^@[a-zA-Z0-9._]{2,30}$/.test(value);
  return isEmail || isPhone || isSocial;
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
          'No pudimos sellar el acta en este intento. Tus datos siguen intactos para reintentar.',
      }),
    };
  }

  let parsed: {
    name?: string;
    objective?: string;
    problem?: string;
    budget?: string;
    goal?: string;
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

  const problem =
    typeof parsed.problem === 'string'
      ? parsed.problem.trim()
      : typeof parsed.goal === 'string'
        ? parsed.goal.trim()
        : '';
  const contact = typeof parsed.contact === 'string' ? parsed.contact.trim() : '';

  if (problem.length < 4) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ok: false,
        error: 'Cuéntanos en pocas palabras qué tienes entre manos.',
      }),
    };
  }

  if (!isValidContact(contact)) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ok: false,
        error: 'Deja un correo válido, un teléfono o un @usuario social para responderte.',
      }),
    };
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ok: true,
      actaId: `MF-${Date.now().toString(36).toUpperCase()}`,
      receivedAt: new Date().toISOString(),
    }),
  };
}
