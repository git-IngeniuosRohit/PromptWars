import { processTutorTurn } from '../shared/tutorEngine.js';
import { evaluateWithGemini } from './geminiTutor.js';
import { handleApiError, parsePostBody } from './httpHelpers.js';

export default async function handler(req, res) {
  const body = parsePostBody(req, res);
  if (!body) return;

  const action = body.action === 'show_solution' ? 'show_solution' : 'submit';
  const message = typeof body.message === 'string' ? body.message : '';

  try {
    const result = await processTutorTurn({
      state: body.state,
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
    return handleApiError(res, err, 'api/tutor');
  }
}
