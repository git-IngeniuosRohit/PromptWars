import { getConfiguredModels } from './geminiClient.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  const hasApiKey = Boolean(
    (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') ||
      process.env.GOOGLE_API_KEY
  );

  const { primaryModel, fallbackModel } = getConfiguredModels();

  return res.status(200).json({
    ok: true,
    service: 'TraceTutor API',
    model: primaryModel,
    primaryModel,
    fallbackModel,
    aiConfigured: hasApiKey,
  });
}
