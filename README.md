# TraceTutor — Interactive Binary Search AI Learning Companion

TraceTutor is an interactive AI-powered learning companion built for teaching Binary Search through Socratic questions, progressive hints, and evidence-based conceptual tracing rather than immediately giving away answers.

## Project Purpose

Instead of acting as a generic answer engine, TraceTutor guides learners through tracing Binary Search on a fixed, verified Concept Card:

- **Sorted Array (zero-indexed):** `[3, 8, 12, 17, 23, 31, 38, 42, 56]`
- **Target:** `31`
- **Expected Trace:** Midpoints `4 → 6 → 5` (`array[4] = 23`, `array[6] = 38`, `array[5] = 31`), `low = 5` after Iteration 1, `high = 5` after Iteration 2, final index `5`, and `3` middle elements inspected.

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Lucide Icons
- **Backend:** Node.js Serverless API Functions (`api/tutor.js`, `api/health.js`) compatible with Vercel
- **AI SDK & Model:** Official Google GenAI JavaScript SDK (`@google/genai`) using the free-tier `gemini-4-hydrogen` model via `client.interactions.create()` with strict JSON Schema structured outputs
- **Testing:** Node.js built-in test runner (`node --test`)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Add your Gemini Developer API key from Google AI Studio to `.env.local`:
   ```env
   GEMINI_API_KEY=your_actual_key_here
   GEMINI_MODEL=gemini-4-hydrogen
   ```
3. Run the development server (serves both React frontend and `/api/*` endpoints):
   ```bash
   npm run dev
   ```
4. Run automated tests and production build:
   ```bash
   npm test
   npm run build
   ```

## AI Integration & Prompt Structure

All AI calls occur exclusively on the server in `api/geminiTutor.js`:

- **System Instruction:** Embeds the Binary Search Concept Card and Reference Answer as the sole learning source, defines the classification rubric (`correct`, `partially_correct`, `incorrect`, `unclear`, `off_topic`, `prompt_injection`, `show_solution`), enforces hint progression rules, and defines the 5 evidence-based checkpoints.
- **Structured JSON Output:** Uses `response_format` (`mime_type: "application/json"`) with an explicit JSON schema and validates every field in `validateAiPayload()` before returning data to the state machine.
- **Untrusted Input Isolation:** Learner messages are wrapped inside `<untrusted_learner_input>` tags, and the system instruction treats them strictly as student answer data.
- **Honest Failure Handling:** Missing keys, rate limits, or malformed model outputs return structured error responses (`isAiFailure: true`) without consuming a learner turn or faking an AI response.

## Mandatory Interaction Rules (Application-Enforced)

The deterministic state machine in `shared/tutorEngine.js`—never the LLM—enforces every limit:

- **Maximum 3 learner turns per run** (every submission counts, including empty, off-topic, and prompt-injection messages).
- **Maximum 2 hints per run** (Hint 1 guides initial midpoint calculation & comparison; Hint 2 helps narrow the remaining range without giving away index `5`).
- **Maximum 1 neutral clarification per run** (only allowed on Turn 1 when essential information is ambiguous; contains zero hints and does not lower the final understanding label). If clarification is used in Turn 1, only Hint 1 may be given during the entire run.
- **Partially correct = incorrect** for turn progression.
- **Show Solution** (button or valid natural-language request) reveals the complete reference trace, consumes the current turn, and ends the run.
- **Understanding Summary:** Assigns `Demonstrated Understanding`, `Developing`, or `Getting Started`, explains why, and recommends one concrete next step (or tracing an absent target if no gap remains).
- **Evidence-Based Learning Trace:** Tracks 5 checkpoints (`Demonstrated`, `Developing`, `Not yet demonstrated`) based solely on observed learner evidence.

## Security & Limitations

- **API Key Protection:** `GEMINI_API_KEY` stays strictly in server-side environment variables and is never bundled into frontend code or committed to git.
- **Prompt Injection Defense:** Deterministic pattern detection (`isPromptInjectionAttempt`) plus XML-delimited prompt isolation prevent instruction overrides, prompt leaks, or disguised `show_solution` triggers.
- **No Database / No PII:** Runs are stateless per browser session with no login, no student accounts, and `store: false` on Gemini interactions.
- **Limitations:** Concept Card content is intentionally scoped to the official Binary Search problem (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`). AI evaluation requires a valid server-side `GEMINI_API_KEY`.

## Deployment (Vercel Free Tier)

1. Push this repository to a public GitHub repository.
2. Import the repository in Vercel (Framework Preset: Vite; automatically detects `api/*.js` serverless functions and `vercel.json`).
3. Add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL=gemini-4-hydrogen`) in Vercel Project Settings → Environment Variables.
4. Deploy and verify `/api/health` returns `aiConfigured: true`.
# PromptWars
# PromptWars
