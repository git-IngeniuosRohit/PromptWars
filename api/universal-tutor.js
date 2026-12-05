import { getProblemById } from '../shared/curriculumData.js';
import { processUniversalTurn } from '../shared/universalTutorEngine.js';
import { AiServiceError } from './geminiTutor.js';
import { evaluateUniversalWithGemini } from './geminiUniversalTutor.js';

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

  const validActions = ['start', 'attempt', 'reveal_solution'];
  const action = validActions.includes(body.action) ? body.action : 'attempt';
  const message = typeof body.message === 'string' ? body.message : '';
  const curatedProblem = body.problemId ? getProblemById(body.problemId) : null;
  const problem = curatedProblem || body.problem || null;

  try {
    const result = await processUniversalTurn({
      session: body.session,
      problem,
      action,
      message,
      evaluateUniversal: evaluateUniversalWithGemini,
    });

    if (!result.ok) {
      return res.status(result.statusCode || 400).json({
        ok: false,
        error: result.error,
      });
    }

    return res.status(200).json({
      ok: true,
      session: result.session,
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

    console.error('[api/universal-tutor] Unexpected error:', err);
    return res.status(500).json({
      ok: false,
      isAiFailure: true,
      code: 'INTERNAL_ERROR',
      error: 'An unexpected server error occurred while evaluating your programming attempt.',
    });
  }
}
