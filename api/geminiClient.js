import { GoogleGenAI } from '@google/genai';

export const DEFAULT_PRIMARY_MODEL = 'gemini-3.8-flash';
export const DEFAULT_FALLBACK_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_TIMEOUT_MS = 18000;

const clientCache = new Map();

function getGeminiClient(apiKey) {
  if (!clientCache.has(apiKey)) {
    clientCache.set(apiKey, new GoogleGenAI({ apiKey }));
  }
  return clientCache.get(apiKey);
}

export class AiServiceError extends Error {
  constructor(message, { code = 'AI_PROVIDER_ERROR', statusCode = 502 } = {}) {
    super(message);
    this.name = 'AiServiceError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export function getConfiguredModels() {
  const primaryModel = (
    process.env.GEMINI_PRIMARY_MODEL || DEFAULT_PRIMARY_MODEL
  ).trim();
  const fallbackModel = (
    process.env.GEMINI_FALLBACK_MODEL || DEFAULT_FALLBACK_MODEL
  ).trim();

  return { primaryModel, fallbackModel };
}

export function parseJsonSafely(rawText) {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  return JSON.parse(candidate);
}

export function isRetryableModelError(err) {
  if (!err) return true;

  if (err.code === 'MISSING_API_KEY') return false;

  const status = Number(err.status || err.statusCode);
  const msg = String(err.message || '');

  // Do not retry if the request itself is malformed (400) or the API key itself is invalid
  if (status === 400 && /invalid argument|malformed/i.test(msg)) {
    return false;
  }

  if (
    (status === 401 || status === 403) &&
    /api[_ ]?key|unauthorized|authentication/i.test(msg) &&
    !/model/i.test(msg)
  ) {
    return false;
  }

  return true;
}

function toSafeUserError(err, bothFailed = false) {
  if (err?.code === 'MISSING_API_KEY') {
    return new AiServiceError(
      'AI tutoring is not configured on the server yet. Please add a valid GEMINI_API_KEY to the server environment.',
      { code: 'MISSING_API_KEY', statusCode: 503 }
    );
  }

  const status = Number(err?.status || err?.statusCode);
  const msg = String(err?.message || '');

  if (
    (status === 401 || status === 403) &&
    /api[_ ]?key|unauthorized|authentication/i.test(msg)
  ) {
    return new AiServiceError(
      'AI tutor authentication failed. Please check the server Gemini API key configuration.',
      { code: 'AI_AUTH_ERROR', statusCode: 503 }
    );
  }

  if (status === 429 || err?.code === 'RATE_LIMITED' || /rate limit|quota/i.test(msg)) {
    return new AiServiceError(
      'The free-tier AI tutor is currently experiencing high demand. Please wait a few seconds and try again.',
      { code: 'RATE_LIMITED', statusCode: 429 }
    );
  }

  return new AiServiceError(
    bothFailed
      ? 'Both the primary and fallback AI models are temporarily unavailable. Please try again in a moment.'
      : 'The AI tutor could not process your request right now. Please try again.',
    { code: 'AI_UNAVAILABLE', statusCode: 503 }
  );
}

async function runSingleModelAttempt({
  model,
  apiKey,
  systemInstruction,
  input,
  schema,
  temperature,
  thinkingLevel,
  maxOutputTokens,
  timeoutMs,
  validatePayload,
  createInteraction,
}) {
  const invoke =
    createInteraction ||
    (async (params) => {
      const client = getGeminiClient(apiKey);
      return client.interactions.create(params);
    });

  const requestParams = {
    model,
    system_instruction: systemInstruction,
    input,
    store: false,
    generation_config: {
      temperature,
      thinking_level: thinkingLevel,
      max_output_tokens: maxOutputTokens,
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema,
    },
  };

  let timerId;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      const timeoutErr = new Error(`Model ${model} timed out after ${timeoutMs}ms`);
      timeoutErr.code = 'MODEL_TIMEOUT';
      timeoutErr.statusCode = 504;
      reject(timeoutErr);
    }, timeoutMs);
  });

  let interaction;
  try {
    interaction = await Promise.race([invoke(requestParams), timeoutPromise]);
  } finally {
    clearTimeout(timerId);
  }

  const rawText = interaction?.output_text;
  if (!rawText || typeof rawText !== 'string') {
    throw new AiServiceError('AI model returned an empty response.', {
      code: 'EMPTY_AI_RESPONSE',
      statusCode: 502,
    });
  }

  let parsed;
  try {
    parsed = parseJsonSafely(rawText);
  } catch {
    throw new AiServiceError('AI model returned malformed JSON output.', {
      code: 'INVALID_AI_JSON',
      statusCode: 502,
    });
  }

  return validatePayload(parsed);
}

/**
 * Executes a structured Gemini tutoring call using the configured primary model
 * (`gemini-3.8-flash`) and automatically falls back to (`gemini-3.5-flash-lite`)
 * on availability, rate-limit, timeout, or transient server errors.
 */
export async function executeWithModelFallback({
  systemInstruction,
  input,
  schema,
  temperature = 0.2,
  thinkingLevel = 'low',
  maxOutputTokens = 4096,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  validatePayload,
  requestLabel = 'tutor',
  createInteraction,
}) {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw toSafeUserError({ code: 'MISSING_API_KEY' });
  }

  const { primaryModel, fallbackModel } = getConfiguredModels();

  try {
    const data = await runSingleModelAttempt({
      model: primaryModel,
      apiKey,
      systemInstruction,
      input,
      schema,
      temperature,
      thinkingLevel,
      maxOutputTokens,
      timeoutMs,
      validatePayload,
      createInteraction,
    });

    console.info(`[TraceTutor AI] ${requestLabel} handled by primary model: ${primaryModel}`);
    return { data, modelUsed: primaryModel, usedFallback: false };
  } catch (primaryErr) {
    const canFallback =
      Boolean(fallbackModel) &&
      fallbackModel !== primaryModel &&
      isRetryableModelError(primaryErr);

    if (!canFallback) {
      console.error(
        `[TraceTutor AI] ${requestLabel} failed on primary model "${primaryModel}" without fallback (code=${primaryErr?.code || primaryErr?.status || 'UNKNOWN'}).`
      );
      throw toSafeUserError(primaryErr, false);
    }

    console.warn(
      `[TraceTutor AI] ${requestLabel} primary model "${primaryModel}" unavailable (code=${primaryErr?.code || primaryErr?.status || primaryErr?.statusCode || 'ERROR'}). Retrying with fallback "${fallbackModel}".`
    );

    try {
      const data = await runSingleModelAttempt({
        model: fallbackModel,
        apiKey,
        systemInstruction,
        input,
        schema,
        temperature,
        thinkingLevel,
        maxOutputTokens,
        timeoutMs,
        validatePayload,
        createInteraction,
      });

      console.info(`[TraceTutor AI] ${requestLabel} handled by fallback model: ${fallbackModel}`);
      return { data, modelUsed: fallbackModel, usedFallback: true };
    } catch (fallbackErr) {
      console.error(
        `[TraceTutor AI] ${requestLabel} failed on both "${primaryModel}" and fallback "${fallbackModel}" (fallback code=${fallbackErr?.code || fallbackErr?.status || fallbackErr?.statusCode || 'UNKNOWN'}).`
      );
      throw toSafeUserError(fallbackErr, true);
    }
  }
}
