# Mewing Academy

Mewing Academy is a learning website for children under 10. Children answer
quiz questions by holding up fingers in front of the camera (1 finger for A,
2 for B, 3 for C, 4 for D), play memory games, and ask questions to Mewy, a
yellow cat tutor. The site has a retro 8-bit look and works in English and
Bahasa Indonesia.

The project aims to make learning accessible to children of any background,
ability, or learning need.

Play it at https://stevenwidinata.github.io/Mewing-Academy/ (GitHub Pages) or
https://mewing-academy-beta.vercel.app (Vercel). If you have opened it before,
press **Update** on the "new version is ready" bar to load the latest version.

**How to use the app:** see the [instruction manual](docs/INSTRUCTION_MANUAL.md).

## Quick start

You need Node 20 or newer.

```bash
# install both apps (also downloads the on-device AI models, ~11 MB)
npm run setup

# run the frontend + backend together
npm run dev
```

Then open http://localhost:5173. The API runs on http://127.0.0.1:4000.

Other scripts:

```bash
npm run build   # production build of the frontend
npm test        # frontend + backend + shared-logic tests
npm run lint    # frontend lint
```

The first run downloads two MediaPipe models into `frontend/public/models`. If
you are offline, the camera features are turned off, but every game still works
by tapping answers or pressing the number keys 1 to 4.

## How you play

There are 16 topics, each with 3 levels: Counting, Plus & Minus, Skip Counting,
Time & Clocks, Patterns, Colors, Shapes, Letters, Opposites, Animals, Fruits &
Veggies, My Body, Feelings, Weather, Vehicles, and Space.

- **Hand Quiz.** A question appears and the child holds up fingers to answer:
  1 finger is A, 2 is B, 3 is C, 4 is D. The thumb is not counted. The answer
  counts once the hand stays still until the bar fills (1.2 s by default, or
  0.8 s or 1.8 s in Settings). A short practice runs the first time the camera
  is used. Boss battles and a hint button can be turned on or off.
- **Lessons.** Short picture lessons on an island map. Five right answers in a
  topic plant a flag on its island.
- **Memory.** The child looks at a scene, for example a few apples, and then
  answers how many there were and what color they were.
- **Daily Challenge.** Five mixed questions a day, with bonus stars.
- **Ask Mewy.** The child types a question. Mewy answers questions about the
  topics and solves simple sums.

Every game also works with a mouse, a touch screen, or the keyboard (1 to 4 or
A to D).

### Rewards and progress

- Stars, stickers, and topic badges (bronze at 5, silver at 15, gold at 30 right
  answers).
- Finished rounds fill a bag with items. In **Mewy's Closet** the child trades
  them for outfits and fur colors.
- Golden Tickets are given the first time the child reaches a 3, 7, 14, or
  30-day streak (+1, +2, +3, +5). The Home page shows the current streak,
  whether today already counts, and the next gift.
- Each topic with a gold badge unlocks a printable certificate. The child types
  their name and prints it or saves it as a PDF (A4 landscape).
- A weekly goal of 3 play days, a backup file for moving progress to another
  device, and a PIN-protected **Parents & Teachers** corner that shows accuracy
  per topic and the weakest topic.

## The AI

The app uses two AI techniques. Both run in the browser on the child's device,
so no video, picture, or voice leaves the computer.

| Capability | Technique | Where |
|---|---|---|
| Finger answers | MediaPipe HandLandmarker finds 21 points on the hand. A geometric rule then decides which fingers are raised | `frontend/src/vision/` |
| Tutor "Mewy" | Rule-based NLP: the question is normalized and split into words, matched to keywords with Levenshtein distance to allow typos, and mapped to an intent. A small solver handles arithmetic | `shared/tutor/` |

An adaptive level rule sits on top: 80% or more in a round suggests the next
level, and 40% or less suggests an easier one.

Mewy's answers are all pre-written, so the tutor gives the same answer every
time and cannot say something unsafe. It refuses questions about personal
information. Its `TutorReply` type leaves room to plug in a real LLM later
without changing the UI.

### Optional: LLM tutor ("Smart Mewy")

With an API key, the backend answers tutor questions with an LLM. The same
safety rules apply: a strict system prompt, a filter for unsafe content, and a
short timeout. Without a key, Mewy uses the built-in rule-based answers.

```bash
cd backend
cp .env.example .env   # then add MEWING_LLM_API_KEY=...
```

Any OpenAI-compatible endpoint works (OpenAI, Azure, OpenRouter, or a local
server). When the LLM is on, the tutor shows a "Smart Mewy" badge.

### Install it / offline (PWA)

The frontend is a Progressive Web App, so it can be installed from Chrome or
Edge. The app shell is cached for offline use, and the AI model files are cached
the first time the camera is used. When a new version is deployed, a bar offers
to update, so a round in progress is never reloaded. Each page loads only when
it is opened, which keeps the main JavaScript file at about 294 KB.

### Deploy (GitHub Pages)

`.github/workflows/deploy.yml` builds the frontend and publishes it to GitHub
Pages on every push to `main`. Turn it on once in **Settings > Pages > Build and
deployment > Source: GitHub Actions**. The site is served from
`https://<user>.github.io/<repo>/`. Pages hosts only the frontend, so the games
and the tutor use the in-browser logic there, and everything can still be
played.

The same frontend is also deployed on Vercel (`frontend/vercel.json`). On both
hosts, links without the `#` (for example `/quiz`) open `/#/quiz` instead of a
404 page.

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
├── docs/              # Instruction manual
└── frontend/          # React 19 + Vite + TypeScript
    ├── src/vision/    #   MediaPipe hooks + pure finger classifier (unit tested)
    ├── src/components/#   Layout, CameraStage, ChoiceGrid, Sprite, Mewy mascot
    ├── src/pages/     #   Home, Lessons, Quiz, Memory, Daily, Tutor, Closet, Progress,
    │                  #   Certificate, Review, Parents, HowAI, About, Settings
    └── src/state/     #   settings (a11y + language) and progress stores
```

`frontend/src/lib/api.ts` calls the backend, and if the API is down it falls
back to the same `shared/` generators in the browser. After the first failed
call it stops asking for the rest of the visit, so a new round never waits on a
missing backend. The backend makes the project a real client/server application
and gives question and content logic room to move to the server later.

## Accessibility and usability (HCI)

All of these are on the Settings page:

- Language switch for English and Bahasa Indonesia
- Themes: Sky Blue (default), Mint Green, Sunset Peach, and Night Sky (dark)
- A high-contrast theme in black and yellow
- Calm mode, which turns off all motion. It follows the device's "reduce
  motion" setting and can also be switched with one tap from the header
- Focus mode: the moving background and the corner Mewy are hidden during the
  Hand Quiz, Memory, and Daily Challenge
- Reading menus and buttons aloud, for children who cannot read yet. Mewy says
  the name of a menu item or button when it is pointed at, touched, or reached
  with the keyboard. Larger menu icons help children find pages by picture
- Reading questions aloud automatically, at slow, normal, or fast speed
- An easy-to-read font (Atkinson Hyperlegible) in place of the pixel font
- Three text sizes and a color-blind helper that puts a letter on every color
- A break reminder after 15, 20, or 30 minutes, set by a grown-up
- Full keyboard play, visible focus rings, a skip-to-content link, ARIA labels
  and live regions, and shapes labeled by both color and name
- A friendly error page instead of a blank screen, and plain messages when the
  camera is blocked or missing
- Sounds that can be turned off

Latest check on the live site (29 Nov 2026): Lighthouse gives 100 for
accessibility, best practices, and SEO on mobile and desktop. axe-core 4.10
(WCAG 2.2 AA) reports one issue: the language button's accessible name
("Language") does not include its visible text ("EN" or "ID").

## Tech notes

- No tracking and no accounts.
- Progress (stars, streak) is stored only in the browser.
- Fonts and AI model files are served from the site itself, not from a CDN.

## Project context (coursework)

The project was built against three criteria:

1. **Communicating the proposed AI technique for a problem in a professional
   context.** See the "How AI Works" page in the app and the AI table above.
2. **Working together as a group.** The memory game ("how many apples, what
   color") came from a teammate's idea, and the shared module keeps game logic
   in one place so several people could work on it at once.
3. **Software application design using an AI approach.** The same TypeScript
   logic in `shared/` runs both the API and the offline fallback in the
   browser, and the vision classifier is kept separate and unit tested.

## Tests

`npm test` runs 181 tests (145 frontend, 36 backend).

- `frontend`: finger classifier, adaptive level, boss and hint logic, stickers,
  streak gifts, weekly goal, settings, read-aloud labels, focus-mode pages, and
  the `/quiz` to `/#/quiz` link redirect
- `backend`: API responses, input validation, LLM fallback, Daily Challenge,
  lessons, topics, and the shared question, memory, and tutor logic (valid
  answer indices, no negative subtraction, prompts in both languages, the
  privacy guard, and arithmetic in both languages)
