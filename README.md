# TraceTutor — Hint-First AI Programming & Algorithm Companion

TraceTutor is an interactive AI-powered programming learning companion built to teach students through structured questions, progressive hints, and evidence-based concept tracking rather than immediately giving away answers.

## Architecture Overview

TraceTutor preserves the **Official Featured Binary Search Challenge** as its primary landing tab while expanding into a **Universal Hint-First AI Programming Tutor** across 9 curriculum topics and custom user-submitted problems:

1. **Featured Official Challenge — Binary Search (`api/tutor.js`, `shared/tutorEngine.js`):**
   - Concept Card array `[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`, zero-based indexing, and the 10 official Binary Search rules.
   - Application-enforced limits: max 3 turns, max 2 progressive hints, max 1 neutral clarification (Turn 1 only; caps hints at Hint 1 if used), partial answers treated as incorrect, prompt-injection protection, `Show Solution`, `Start New Run`, Understanding Summary (`Demonstrated Understanding`, `Developing`, `Getting Started`), and 5 Evidence-Based Learning Trace checkpoints.
2. **Universal Hint-First Programming Tutor (`api/universal-tutor.js`, `shared/universalTutorEngine.js`, `shared/curriculumData.js`):**
   - **9 Curriculum Topics (32 total tracks/problems):** Binary Search (Featured), Basic Programming (5), Conditions (4), Loops (4), Arrays (4), Strings (3), Functions (3), Sorting Algorithms (4), and Data Structures (4), plus a **Custom Problem** mode for any user-entered programming prompt.
   - **4-Step Hint-First Flow:**
     - **Step 1 – Understand:** AI reads the problem, explains what to solve, adapts its pedagogical style (I/O math, branching, iteration trace, pass-by-pass sorting, call stack, or container state), and gives Hint 1 without revealing the solution.
     - **Step 2 & 3 – Attempt & Evaluate:** Student submits reasoning, trace, pseudocode, or code in any language; AI evaluates accuracy, explains mistakes, and provides progressive hints.
     - **Step 4 – Reveal Solution:** Available after at least one student attempt (or upon solving), displaying the complete approach, step-by-step reasoning, code, why it works, and one recommended next step.
3. **Problem Selection Dashboard & Theme System (`src/components/DashboardPanel.jsx`, `src/App.jsx`):**
   - Displays topic cards, overall completion progress, completed counts, recommended next problem, and topic/difficulty filters (`Beginner`, `Intermediate`, `Advanced`).
   - Full **Light Mode & Dark Mode** support persisted in `localStorage` (`tracetutor_theme`), with developer-focused terminal chips and high-contrast surfaces.

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4 (`@custom-variant dark`), Lucide Icons
- **Backend:** Vercel-compatible Node.js Serverless API Functions (`api/tutor.js`, `api/universal-tutor.js`, `api/health.js`)
- **AI SDK & Models:** Official Google GenAI JavaScript SDK (`@google/genai` 3.7.0) using the free-tier `gemini-3.8-flash` primary model with automatic fallback to free-tier `gemini-3.5-flash-lite` via `client.interactions.create()` (`store: false`, `thinking_level: 'low'`, JSON Schema structured output)
- **Testing:** Node.js test runner (`node --test tests/*.test.js`)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Set `GEMINI_API_KEY`, `GEMINI_PRIMARY_MODEL=gemini-3.8-flash`, and `GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite` in `.env.local` (never commit `.env.local`).
3. Run development server:
   ```bash
   npm run dev
   ```
4. Run automated tests and production build:
   ```bash
   npm test
   npm run build
   ```

## Security & Privacy

- `GEMINI_API_KEY` stays strictly server-side in environment variables and is never bundled into client assets or pushed to GitHub.
- Untrusted learner input is wrapped in `<untrusted_learner_input>` delimiters and screened by deterministic prompt-injection detection (`isPromptInjectionAttempt`).
- No database, no student login, and no personal data collection; progress & theme preferences are stored only locally in the browser (`localStorage`).
