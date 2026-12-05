import { getProblemById } from '../shared/curriculumData.js';
import { processUniversalTurn } from '../shared/universalTutorEngine.js';
import { evaluateUniversalWithGemini } from './geminiUniversalTutor.js';
import { handleApiError, parsePostBody } from './httpHelpers.js';

export default async function handler(req, res) {
  const body = parsePostBody(req, res);
  if (!body) return;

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
    return handleApiError(res, err, 'api/universal-tutor');
  }
}
