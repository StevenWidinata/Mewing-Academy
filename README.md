# 🐱 Mewing Academy

An accessible, AI-powered learning playground for kids under 10. Answer quiz
questions **with your hands** using on-device camera AI — raise a finger to pick
A, B, C or D — play memory games, and chat with **Mewy**, a friendly tutor.
Retro 8-bit arcade look, primary color yellow, English + Bahasa Indonesia.

> Our mission: make learning accessible, inclusive, and effective for everyone,
> regardless of background, abilities, or learning needs.

**Play it:** https://stevenwidinata.github.io/Mewing-Academy/ (GitHub Pages) or
https://mewing-academy-beta.vercel.app (Vercel). Already opened it before? Tap
**Update** on the "new version is ready" bar to get the latest version.

## Quick start

Requires Node 20+.

```bash
# install both apps (also downloads the on-device AI models, ~11 MB)
npm run setup

# run the frontend + backend together
npm run dev
```

Then open **http://localhost:5173**.

- Web (frontend): http://localhost:5173
- API (backend): http://127.0.0.1:4000

Other scripts:

```bash
npm run build   # production build of the frontend
npm test        # frontend + backend + shared-logic tests
npm run lint    # frontend lint
```

> First run downloads two MediaPipe models into `frontend/public/models`. If you
> are offline, the camera features are disabled but every game still works by
> tapping answers or using the number keys 1–4.

## How you play

16 topics (Counting, Plus & Minus, Skip Counting, Time & Clocks, Patterns,
Colors, Shapes, Letters, Opposites, Animals, Fruits & Veggies, My Body,
Feelings, Weather, Vehicles, Space), each with 3 levels.

- **Hand Quiz** — a question appears; **hold up fingers** to answer:
  1 finger = A, 2 = B, 3 = C, 4 = D (the thumb is not counted). Hold steady
  until the bar fills (1.2 s; 0.8 s or 1.8 s in Settings). A first-time camera
  practice shows how. Optional boss battles and a 💡 hint button.
- **Lessons** — short picture lessons on an island map; 5 right answers in a
  topic plants a flag.
- **Memory** — look at a scene (e.g. apples), then answer *how many* and *what
  color* from memory.
- **Daily Challenge** — 5 mixed questions a day, with bonus stars.
- **Ask Mewy** — type a question; Mewy answers facts and solves simple maths.
- Everything also works with **mouse/tap** and **keyboard** (1–4 or A–D).

### Rewards and progress

- Stars, stickers, topic badges (bronze 5 / silver 15 / gold 30 right answers)
  and **Mewy's Closet** (outfits and fur colors to unlock).
- **Streak gifts:** Golden Tickets the first time a 3 / 7 / 14 / 30-day streak
  is reached (+1 / +2 / +3 / +5). The Home page shows a streak card: today's
  streak, whether it is safe yet, and the next gift.
- **Printable certificate** for every topic with the gold badge (type the
  child's name, then print or save as PDF, A4 landscape).
- Weekly goal (3 play days a week), save backup to a file, and a
  **Parents & Teachers** corner (PIN-protected) with accuracy per topic and the
  weakest topic.

## The AI

Two AI capabilities, both running **on-device in the browser** — no video,
image, or voice ever leaves the computer:

| Capability | Technique | Where |
|---|---|---|
| Finger answers | **MediaPipe HandLandmarker** (21-point hand landmarks) → geometric finger classifier | `frontend/src/vision/` |
| Tutor "Mewy" | Rule-based NLP: normalize → tokenize → fuzzy keyword match (Levenshtein) → intent, plus an arithmetic solver | `shared/tutor/` |

Plus a simple **adaptive level** rule: 80% or more in a round suggests the next
level, 40% or less suggests an easier one. (An earlier face/posture feature was
removed.)

The tutor is deterministic and kid-safe by design (every answer is pre-written,
and it refuses to discuss personal info). Its `TutorReply` shape leaves room to
swap in a real LLM later without changing the UI.

### Optional: real-AI tutor ("Smart Mewy")

Set an API key and the backend upgrades the tutor to a real LLM, keeping the
same kid-safe guardrails (strict system prompt + an unsafe-content filter +
a short timeout). Without a key it uses the built-in rule-based tutor.

```bash
cd backend
cp .env.example .env   # then add MEWING_LLM_API_KEY=...
```

Works with any OpenAI-compatible endpoint (OpenAI, Azure, OpenRouter, a local
server). When enabled, the tutor shows a "✨ Smart Mewy" badge.

### Install it / offline (PWA)

The frontend is an installable Progressive Web App. Visit it in Chrome/Edge and
choose "Install". The app shell is cached for offline use; the AI model files
are cached the first time you use the camera. When a new version is deployed, a
"new version is ready" bar offers to update (so a round in progress is never
reloaded away). Pages load on first open, so the main JavaScript is ~294 KB.

### Deploy (GitHub Pages)

`.github/workflows/deploy.yml` builds the frontend and publishes it to GitHub
Pages on every push to `main`. Enable it once in **Settings → Pages → Build and
deployment → Source: GitHub Actions**. The site is served from
`https://<user>.github.io/<repo>/`. Pages hosts the frontend only (no backend),
so games and the tutor fall back to the in-browser logic — still fully playable.

The same frontend is also deployed on **Vercel** (`frontend/vercel.json`). Both
hosts send links without the `#` (e.g. `/quiz`) to the app, which opens
`/#/quiz` instead of a 404 page.

## Architecture

```
Mewing-Academy/
├── shared/            # Framework-free TypeScript shared by web + API
│   ├── types.ts       #   data model + bilingual {en,id} text
│   ├── questions.ts   #   question generators (16 topics × 3 levels)
│   ├── lessons*.ts    #   picture lessons per topic
│   ├── daily.ts       #   Daily Challenge (same 5 questions for everyone today)
│   ├── memory.ts      #   memory-game round generator
│   └── tutor/         #   tutor NLP + math solver
├── backend/           # Express 5 API (TypeScript, run via tsx)
│   └── src/app.ts     #   /api/questions, /api/memory, /api/tutor, /api/config, /api/health
└── frontend/          # React 19 + Vite + TypeScript
    ├── src/vision/    #   MediaPipe hooks + pure finger classifier (unit tested)
    ├── src/components/#   Layout, CameraStage, ChoiceGrid, Sprite, Mewy mascot
    ├── src/pages/     #   Home, Lessons, Quiz, Memory, Daily, Tutor, Closet, Progress,
    │                  #   Certificate, Review, Parents, HowAI, About, Settings
    └── src/state/     #   settings (a11y + language) and progress stores
```

The frontend works fully offline: `frontend/src/lib/api.ts` calls the backend
but **falls back to the same `shared/` generators** in the browser if the API is
down. After the first failed call it stops asking for the rest of the visit, so
a new round never waits on a missing backend. The backend exists so the project is a real client/server application and
so question/content logic can grow server-side later.

## Accessibility and usability (HCI)

Built in from the start (Settings page):

- Language toggle **English / Bahasa Indonesia**
- Themes: **Sky Blue** (default), Mint Green, Sunset Peach, Night Sky (dark)
- **High-contrast** black/yellow theme
- **Calm mode** — turns off all motion (also respects OS "reduce motion"), now
  also one tap away with the ✨/🌙 button in the header
- **Focus mode** — the moving background and the corner Mewy are hidden while
  Hand Quiz, Memory or Daily Challenge is on screen
- **Read menus and buttons aloud** (Settings → Sound) — for children who cannot
  read yet: Mewy says the name of a menu item or button when it is pointed at,
  touched or reached with the keyboard. Bigger menu icons help find pages by
  picture
- **Read questions aloud** automatically, with slow / normal / fast speech
- **Easy-to-read font** (Atkinson Hyperlegible) replacing the pixel font
- **Adjustable text size** (3 steps) and a **color-blind helper** (a letter on
  every color)
- Break reminder after 15 / 20 / 30 minutes (set by a grown-up)
- Full **keyboard** play, visible focus rings, skip-to-content link, ARIA labels
  and live regions, and SVG shapes labeled by color + name (not color alone)
- Friendly error page instead of a blank screen; friendly messages when the
  camera is blocked or missing
- Sounds can be turned off

Latest check (29 Nov 2026, live site): Lighthouse accessibility, best practices
and SEO **100** on mobile and desktop; axe-core 4.10 (WCAG 2.2 AA) **0
violations**.

## Tech notes

- No tracking, no accounts, no network calls except the one-time model download.
- Progress (stars/streak) is stored locally in the browser only.
- Fonts and AI model assets are bundled/served locally, not from a CDN.

## Project context (coursework)

This project is built against three criteria:

1. **Communicating the proposed AI technique for a problem in a professional
   context** — see the in-app **"How AI Works"** page and the AI table above.
2. **Working together as a group** — the memory game ("how many apples / what
   color") came from a teammate request; the shared module keeps game logic in
   one place for parallel work.
3. **Software application design using an AI approach** — a shared-core
   client/server design where the same TypeScript logic powers both the API and
   an offline browser fallback, with the vision classifier isolated and unit
   tested.

## Tests

`npm test` runs 181 tests (frontend 145, backend 36):

- `frontend` — finger classifier, adaptive level, boss and hint logic,
  stickers, streak gifts, weekly goal, settings, read-aloud labels, focus-mode
  pages and the `/quiz` → `/#/quiz` link redirect
- `backend` — API responses, input validation, LLM fallback, Daily Challenge,
  lessons, topics, and shared question/memory/tutor logic (valid answer
  indices, no negative subtraction, bilingual prompts, privacy guard,
  arithmetic in both languages)
