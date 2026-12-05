# TraceTutor — AI Interactive Learning Companion

TraceTutor is an AI-powered learning companion designed to teach students through structured questions, progressive hints, and evidence-based conceptual assessment rather than immediately revealing solutions.

---

## 1. Project Overview

TraceTutor centers on the official **Binary Search** Concept Card (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`, zero-based indexing) and expands into a multi-topic hint-first workspace (`Addition`, `Subtraction`, `Multiplication`, `Division`, and `Other Problems`) accessible with zero login or student registration.

### Mandatory Binary Search Challenge Rules (Application-Enforced)
- **Maximum 3 learner turns per run** (every submission counts, including empty, off-topic, and prompt-injection messages).
- **Maximum 2 progressive hints per run** (Hint 1 guides initial midpoint `mid = floor((0 + 8) / 2)` & comparison; Hint 2 helps narrow the remaining range without spoiling index `5`).
- **Maximum 1 neutral clarification per run** (Turn 1 only when essential info is unclear; validated to never contain hints; does not lower understanding level; caps hints at Hint 1 if used).
- **Partially correct answers** are treated as incorrect for turn progression.
- **Show Solution** immediately reveals the full worked trace, consumes the current turn, and ends the run.
- **Understanding Summary:** Assigns `Demonstrated Understanding`, `Developing`, or `Getting Started`, explains why, and recommends one tailored next step (or tracing an absent target if no gap remains) without invented percentages.
- **Evidence-Based Learning Trace:** Evaluates 5 core Binary Search checkpoints (`Demonstrated`, `Developing`, `Not yet demonstrated`) grounded in observed student responses.

---

## 2. Architecture

- **Frontend (`src/`):** React 19 + Vite 6 + Tailwind CSS v4 with a collapsible sidebar, light/dark themes, and lazy-loaded secondary views (`DashboardPanel`, `UniversalTutorView`, `HistoryPanel`, `SettingsPanel`) so the primary Binary Search experience loads cleanly.
- **Shared State Machines (`shared/`):** Pure, deterministic state machines (`shared/tutorEngine.js`, `shared/universalTutorEngine.js`) enforce all turn, hint, clarification, and security boundaries independently of the AI model.
- **Serverless Backend (`api/`):** Vercel-compatible Node.js serverless endpoints (`api/tutor.js`, `api/universal-tutor.js`, `api/health.js`) sharing request validation (`api/httpHelpers.js`) and a resilient Gemini client (`api/geminiClient.js`).

---

## 3. Technology Stack

- **UI:** React 19, Vite 6, Tailwind CSS v4, Lucide React icons
- **Backend:** Node.js Serverless Functions (Vercel)
- **AI:** Official `@google/genai` JavaScript SDK (`^3.7.0`) using Gemini Developer API free-tier models
- **Testing:** Node.js built-in test runner (`node --test`)

---

## 4. Google Gemini Integration

All AI requests run exclusively on the server via `api/geminiClient.js`:
- **Primary Model:** `gemini-3.8-flash` (`GEMINI_PRIMARY_MODEL`)
- **Automatic Fallback Model:** `gemini-3.5-flash-lite` (`GEMINI_FALLBACK_MODEL`)
- **Resilience:** Calls `@google/genai` (`client.interactions.create`, `store: false`, `thinking_level: 'low'`) with a cached SDK client instance and JSON Schema `response_format`. If the primary model returns a timeout (`MODEL_TIMEOUT`), rate limit (`429`), not-found (`404`), malformed JSON, or transient error (`5xx`), the exact same prompt, Concept Card, conversation context, and schema are automatically retried on `gemini-3.5-flash-lite` without resetting learner state or counters. Server logs record which model handled each request without leaking secrets.

---

## 5. Prompt Engineering Approach

- **Single Source of Truth:** The Binary Search Concept Card and Reference Answer (`mid = 4, 6, 5`, `low = 5`, `high = 5`, index `5`, 3 inspected elements) are embedded directly in `SYSTEM_INSTRUCTION` (`api/geminiTutor.js`).
- **Structured JSON Outputs:** Responses conform to a strict JSON Schema (`classification`, `misconception`, `tutorMessage`, `neutralClarification`, `hint1`, `hint2`, `nextStep`, and 5 `checkpoints`) and pass through `validateAiPayload()` and `ensureNeutralClarification()` before reaching the UI.
- **Untrusted Input Isolation:** Learner messages are wrapped in `<untrusted_learner_input>` tags and treated strictly as data.

---

## 6. Security Practices

- **Server-Side Secrets Only:** `GEMINI_API_KEY` stays strictly in `.env.local` (gitignored) and Vercel Environment Variables; never bundled into `dist/` or committed to Git.
- **Prompt Injection Defense:** Deterministic pre-filtering (`isPromptInjectionAttempt`) plus system-level isolation prevent instruction overrides, prompt leaks, and disguised `show_solution` attempts.
- **Request Validation & Headers:** `api/httpHelpers.js` enforces `POST`, JSON validity, `32KB` max payload, and `2,500`-char message limits; `vite.config.js` allowlists local API routes; `vercel.json` sets `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`.
- **No PII / No Login:** Stateless server execution with `store: false` and optional browser-only `localStorage` preferences.

---

## 7. Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Add your Google AI Studio key in `.env.local`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_PRIMARY_MODEL=gemini-3.8-flash
   GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
   ```
3. Start the local dev server (React + `/api/*` middleware):
   ```bash
   npm run dev
   ```

---

## 8. Testing Instructions

Run the complete automated test suite (25 tests covering all Binary Search rules, fallback behavior, security/validation guards, and universal hint-first flows) and production build:

```bash
npm test
npm run build
```

---

## 9. Deployment Instructions

1. Push the repository to a public GitHub repository (confirm `.env.local` is not tracked).
2. Import the repository in **Vercel** (Framework Preset: **Vite**).
3. Add `GEMINI_API_KEY`, `GEMINI_PRIMARY_MODEL=gemini-3.8-flash`, and `GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite` under **Project Settings → Environment Variables**.
4. Deploy and verify `GET /api/health` returns `"aiConfigured": true`.

---

## 10. Known Limitations

- The flagship Binary Search challenge intentionally evaluates only the official Concept Card (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`).
- Free-tier Gemini API latency and rate limits depend on Google AI Studio capacity; if both `gemini-3.8-flash` and `gemini-3.5-flash-lite` fail or hit quota simultaneously, the UI displays an honest fallback error without consuming the learner's turn.
- Learning history and theme preferences persist locally in `localStorage` without cross-device sync (by design, to avoid login or PII collection).
