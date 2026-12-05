import { AiServiceError } from './geminiClient.js';

export const MAX_PAYLOAD_BYTES = 32768;
export const MAX_LEARNER_MESSAGE_CHARS = 2500;

export function parsePostBody(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'Method Not Allowed. Use POST.' });
    return null;
  }

  let body = req.body;
  if (typeof body === 'string') {
    if (body.length > MAX_PAYLOAD_BYTES) {
      res.status(413).json({ ok: false, error: 'Request payload is too large.' });
      return null;
    }
    try {
      body = JSON.parse(body);
    } catch {
      res.status(400).json({ ok: false, error: 'Invalid JSON request body.' });
      return null;
    }
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    res.status(400).json({ ok: false, error: 'Request body must be a JSON object.' });
    return null;
  }

  try {
    const approxSize = JSON.stringify(body).length;
    if (approxSize > MAX_PAYLOAD_BYTES) {
      res.status(413).json({ ok: false, error: 'Request payload exceeds allowed size limit.' });
      return null;
    }
  } catch {
    res.status(400).json({ ok: false, error: 'Unserializable request body.' });
    return null;
  }

  if (typeof body.message === 'string' && body.message.length > MAX_LEARNER_MESSAGE_CHARS) {
    res.status(400).json({
      ok: false,
      error: `Your message is too long (${body.message.length} characters). Please keep responses under ${MAX_LEARNER_MESSAGE_CHARS} characters.`,
    });
    return null;
  }

  return body;
}

export function handleApiError(res, err, routeLabel) {
  if (err instanceof AiServiceError) {
    return res.status(err.statusCode).json({
      ok: false,
      isAiFailure: true,
      code: err.code,
      error: err.message,
    });
  }

  console.error(`[${routeLabel}] Unexpected error:`, err?.message || 'Unknown error');
  return res.status(500).json({
    ok: false,
    isAiFailure: true,
    code: 'INTERNAL_ERROR',
    error: 'An unexpected server error occurred. Please try again.',
  });
}
