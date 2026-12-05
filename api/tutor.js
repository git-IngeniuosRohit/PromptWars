import { processTutorTurn } from '../shared/tutorEngine.js';
import { AiServiceError, evaluateWithGemini } from './geminiTutor.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method Not Allowed. Use POST.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON request body.' });
    }
  }

  if (!body || typeof body !== 'object') {
    return res.status(400).json({ ok: false, error: 'Request body must be a JSON object.' });
  }

  const action = body.action === 'show_solution' ? 'show_solution' : 'submit';
  const message = typeof body.message === 'string' ? body.message : '';
  const state = body.state;

  try {
    const result = await processTutorTurn({
      state,
      action,
      message,
      evaluateAttempt: evaluateWithGemini,
    });

    if (!result.ok) {
      return res.status(result.statusCode || 400).json({
        ok: false,
        error: result.error,
      });
    }

    return res.status(200).json({
      ok: true,
      state: result.state,
      meta: result.meta,
    });
  } catch (err) {
    if (err instanceof AiServiceError) {
      return res.status(err.statusCode).json({
        ok: false,
        isAiFailure: true,
        code: err.code,
        error: err.message,
      });
    }

    console.error('[api/tutor] Unexpected error:', err);
    return res.status(500).json({
      ok: false,
      isAiFailure: true,
      code: 'INTERNAL_ERROR',
      error: 'An unexpected server error occurred while evaluating your attempt.',
    });
  }
}
