# Mewing Academy

Mewing Academy is a learning website for children under 10. Children answer
quiz questions by holding up fingers in front of the camera (1 finger for A,
2 for B, 3 for C, 4 for D), play memory games, and ask questions to Mewy, a
yellow cat tutor. The site has a retro 8-bit look and works in English and
Bahasa Indonesia.

The project aims to make learning accessible to children of any background,
ability, or learning need.

Play it at https://stevenwidinata.github.io/Mewing-Academy/ (GitHub Pages) or
https://mewing-academy-beta.vercel.app (Vercel).

## Contents

Instruction manual

1. [What you need](#1-what-you-need)
2. [Opening the app](#2-opening-the-app)
3. [Finding your way around](#3-finding-your-way-around)
4. [Answering with your fingers](#4-answering-with-your-fingers)
5. [The games](#5-the-games)
6. [Stars, items, and rewards](#6-stars-items-and-rewards)
7. [Settings](#7-settings)
8. [Parents & Teachers corner](#8-parents--teachers-corner)
9. [Saving and moving progress](#9-saving-and-moving-progress)
10. [Troubleshooting](#10-troubleshooting)
11. [Running the project on your own computer](#11-running-the-project-on-your-own-computer)
12. [Privacy](#12-privacy)
13. [Menu names in both languages](#menu-names-in-both-languages)

How it is built

- [The AI](#the-ai)
- [Offline use and deployment](#offline-use-and-deployment)
- [Architecture](#architecture)
- [Accessibility and usability (HCI)](#accessibility-and-usability-hci)
- [Project context (coursework)](#project-context-coursework)
- [Tests](#tests)

## Instruction manual

This part explains how to open Mewing Academy, play each game, and change the
settings. It is written for parents, teachers, and anyone testing the app. A
child under 10 will usually need a grown-up for the first visit, mainly to turn
on the camera and set the parent PIN.

Button names are given in English. The Bahasa Indonesia names are in
[Menu names in both languages](#menu-names-in-both-languages).

### 1. What you need

- A recent version of Chrome, Edge, Firefox, or Safari on a laptop, desktop,
  tablet, or phone.
- A webcam or front camera, if you want to answer with your fingers. Without a
  camera, every game still works by tapping, clicking, or using the keyboard.
- An internet connection the first time. After that the app also works offline
  (see [Installing the app](#installing-the-app)).
- Good light in front of the child, not behind them. A window behind the child
  makes the hand hard for the camera to see.

### 2. Opening the app

Open one of these links:

- https://stevenwidinata.github.io/Mewing-Academy/ (GitHub Pages)
- https://mewing-academy-beta.vercel.app (Vercel)

The Home page opens with Mewy, the yellow cat, and a **Start Playing** button.
Press it to go to the list of games.

If a bar says "A new version of Mewing Academy is ready!", press **Update** to
load the newest version. **Later** hides the bar so a round in progress is not
interrupted.

#### Installing the app

In Chrome or Edge, open the browser menu and choose the install option (on a
phone: **Add to Home screen**). The app then opens in its own window. The
pages are saved for offline use, and the camera AI files are saved the first
time the camera is used.

### 3. Finding your way around

The menu bar at the top has these entries:

| Menu entry | Pages inside |
|---|---|
| Home | The start page, the streak card, and Mewy's suggestion for what to play next |
| Play | Hand Quiz, Memory, Daily Challenge |
| Learn | Lessons, Ask Mewy, How AI Works, About |
| Me | Mewy's Closet, My Stars, Settings |
| Parents & Teachers | The grown-up corner (see [section 8](#8-parents--teachers-corner)) |

On a phone the entries are behind the **Menu** button.

The header also has three small controls:

- The star counter shows the total number of stars.
- The calm mode button (a sparkle, or a moon when calm mode is on) turns off
  moving pictures with one tap.
- The language button shows **EN** or **ID** with a flag. Press it to switch
  between English and Bahasa Indonesia.

The **Parents & Teachers** link is also at the bottom of every page.

The **Feedback** link (**Kritik & Saran**) at the bottom of every page opens a
page with two boxes: what is missing or not working, and what we should add.
Fill in at least one and press **Send**. Without internet the text stays on the
device until **Send** works. The same page links to a 3-minute questionnaire
(Google Form, in Bahasa Indonesia).

Keyboard users can press Tab once on any page to reach **Skip to content**,
which jumps past the menu.

### 4. Answering with your fingers

The Hand Quiz, Memory, and Daily Challenge all accept finger answers.

1. Start a game and press **Turn on camera**.
2. The browser asks for permission to use the camera. Choose **Allow**.
3. The first time, a short practice asks the child to show 1, 2, 3, then 4
   fingers. It can be skipped with **Skip practice**.
4. Hold one hand up like a high-five, palm facing the camera, about one big
   step away from it.

| Fingers up | Answer |
|---|---|
| 1 | A |
| 2 | B |
| 3 | C |
| 4 | D |
| Open hand (all 5) | No answer |
| Fist | No answer |

The thumb is not counted. Fingers pick the letter, not the number: in a
counting question where the answer is "3" printed on button A, the child shows
1 finger.

Keep the hand still until the bar under the camera fills up. This takes 1.2
seconds. If that is too fast or too slow for the child, change it in
**Settings > Play > Hold fingers still for** (Fast is 0.8 s, Slow is 1.8 s).

Every 5 right answers given with the camera earn 1 bonus star.

Instead of fingers, the child can also:

- tap or click an answer button,
- press **1**, **2**, **3**, **4** or **A**, **B**, **C**, **D** on the keyboard.

Press **Turn off camera** to stop the camera.

### 5. The games

#### Hand Quiz

1. Choose a topic. There are 16: Counting, Plus & Minus, Skip Counting, Time &
   Clocks, Patterns, Colors, Shapes, Letters, Opposites, Animals, Fruits &
   Veggies, My Body, Feelings, Weather, Vehicles, and Space.
2. Choose a level: **Easy**, **Medium**, or **Hard**.
3. Choose how many questions: 5, 10, or 15.
4. Answer each question with your fingers, a tap, or the keyboard.

During the quiz:

- **Read aloud** reads the question and answers out loud.
- **Hint** (the light bulb) crosses out one wrong answer. It can be used once
  per round.
- With boss battles on, each right answer knocks down part of a boss.
- **Why?** explains the right answer and links to the lesson. It opens by
  itself after a wrong answer.

At the end of the round you see the score, the list of answers (**My answers**),
and the items you earned. If the child scored 80% or more, Mewy suggests the
next level. At 40% or less, Mewy suggests an easier one.

#### Fix my mistakes

Questions the child got wrong are saved. Press **Fix my mistakes** after a
round, on Home, or on the My Stars page to try them again. A question disappears from
the list once it is answered correctly.

#### Lessons

Lessons are short picture lessons on an island map, one island per topic.

1. Open **Learn > Lessons** and pick a topic, then a lesson.
2. Move through the steps with **Next**. **Read to me** reads the step aloud.
3. **Want to know more?** shows extra detail. Near the end, **Common mistakes**
   lists errors children often make.
4. Most lessons end with a **Quick check** question.
5. **Practice in the quiz** opens a Hand Quiz on the same topic.

Five right answers in a topic plant a flag on its island. Each island also has
three level stars, one each for Easy, Medium, and Hard. A level star lights up
after a Hand Quiz round of at least 5 questions on that topic and level with a
score of 80% or more.

#### Memory

1. Press **Start**. A picture appears, for example a few apples.
2. Look carefully until the picture is hidden.
3. Answer questions about it from memory, such as how many apples there were
   or what color they were.

#### Daily Challenge

Five mixed questions from different topics, the same for every player on the
same day. Finishing them gives 2 bonus stars, once a day. After that the page says
"Done for today!", and **Play again** replays the same questions without the
bonus.

#### Ask Mewy

Type a question in the box and press **Send**. Mewy answers questions about the
lesson topics (for example "what is a triangle?") and solves simple sums such
as "5 + 3". If Mewy does not know the answer, it suggests questions it can
answer. Mewy will not talk about personal information.

On the public websites Mewy uses its built-in answers. A "Smart Mewy" badge
appears only when the project runs with its own server and an AI key (see
[section 11](#11-running-the-project-on-your-own-computer)).

#### About

The About page explains who the app is for and how it keeps children safe. It
is written for children and grown-ups to read together.

#### How AI Works

This page explains, in words a child can follow, how the camera sees fingers
and how Mewy picks an answer. Read it together with the child before the first
camera game.

### 6. Stars, items, and rewards

| Reward | How to get it |
|---|---|
| Stars | 1 star for each right answer, 2 bonus stars for the Daily Challenge, 1 bonus star for every 5 right camera answers |
| Topic badges | Bronze at 5, silver at 15, gold at 30 right answers in a topic |
| Hand Hero badge | Bronze at 5, silver at 25, gold at 50 right answers given with the camera, shown on My Stars |
| Certificate | Unlocks with the gold badge. On **My Stars**, open the topic's **Certificate**, type the child's name, then **Print / Save as PDF** (A4 landscape) |
| Stickers | For milestones such as the first right answer, beating a boss, playing 3 days in a row, or trying all 16 topics. They are kept in the **Sticker book** on My Stars |
| Bag items | Finishing a round gives 1 item, 80% or more gives 2, a perfect round gives 3. Each topic has its own item (for example a Crayon for Colors), Memory gives Memory Crystals, and the Daily Challenge gives Golden Tickets |
| Golden Tickets from streaks | The first time a 3, 7, 14, or 30-day streak is reached: +1, +2, +3, or +5 tickets |

#### Day streak and the weekly goal

The day streak counts how many days in a row the child has answered at least
one question. The streak card on Home shows the current streak, whether today
already counts, and the next streak gift.

The weekly goal is 3 play days a week. Once a week, one missed day is forgiven
by the streak shield, so the streak does not drop back to zero.

Mewy grows up with the child's best streak: Baby Kitten, Kitten (3 days), Teen
Cat (7), Grown-up Cat (14), and Legend Cat (30).

#### Mewy's Closet

Open **Me > Mewy's Closet** to dress Mewy. Outfits are bought with bag items
and fur colors with Golden Tickets: press **Buy**, check the price, then
**Yes, buy**. Press **Wear** to put an item on Mewy.

### 7. Settings

Open **Me > Settings**. Settings are saved in the browser and stay after the
page is closed. They are split into five tabs: Display, Sound, Play, Save, and Help.

**Display**

| Setting | What it does |
|---|---|
| Language | English or Bahasa Indonesia for buttons, questions, and read-aloud |
| Look | Background theme: Sky Blue (default), Mint Green, Sunset Peach, or Night Sky (dark) |
| Text size | Three sizes |
| High contrast | Dark background with strong colors |
| Easy-to-read font | Replaces the pixel letters with Atkinson Hyperlegible, a simple and clear font |
| Calm mode | Turns off shaking, floating, and confetti. It also turns on by itself if the device is set to reduce motion |
| Paw cursor | A cat paw mouse pointer that leaves paw prints |

**Sound**

| Setting | What it does |
|---|---|
| Sounds and sound effects volume | Sounds for right answers, wrong answers, and rewards |
| 8-bit music and music volume | Retro background music |
| Read questions aloud automatically | Mewy reads every new question and its answers |
| Read menus and buttons aloud | For children who cannot read yet. Mewy says the name of a menu or button when it is pointed at, touched, or reached with the keyboard |
| Read-aloud speed | Slow, normal, or fast. Picking one plays a sample |

**Play**

| Setting | What it does |
|---|---|
| Hold fingers still for | Fast (0.8 s), Normal (1.2 s), or Slow (1.8 s) |
| Camera practice | **Play it again** repeats the finger practice next time the camera turns on |
| Boss battles | Turn off for a calmer quiz |
| Hint button | Shows or hides the hint |
| Color-blind helper | Puts the first letter of the color on colored shapes (R for red, B for blue) |
| Ask before leaving a round | Asks the child to confirm before leaving a quiz halfway, so answers are not lost by accident |

**Help** has tips for using the camera and for the games.

**Save** holds the backup buttons (see [section 9](#9-saving-and-moving-progress))
and **Restore default settings**, which resets the settings but keeps progress,
language, and the closet.

### 8. Parents & Teachers corner

Open **Parents & Teachers** from the menu bar or from the link at the bottom of
any page.

#### First visit

1. Create a 4-digit parent PIN and type it again. Pick a PIN the child does not
   know.
2. The app shows a recovery code once. Write it down or take a photo, keep it
   away from the child, then press **I saved the code**.

#### What the corner shows

- Accuracy for each topic, marked as Strong, Doing fine, Needs practice, or
  Just started, with an arrow showing whether it is improving, steady, or
  dropping.
- The weakest topic, with a suggestion of what to practise.
- A chart of accuracy over time for the topic you pick.

#### Grown-up settings

| Setting | What it does |
|---|---|
| Lock now | Closes the corner straight away |
| Change PIN | Needs the current PIN |
| Break reminder | After 15, 20, or 30 minutes of play, Mewy asks for a 1-minute stretch break. Only time with the app open counts |
| Recovery code | Make a new code. The old one stops working |
| Reset all progress | Deletes all stars, the streak, badges, outfits, and play history on this device. It cannot be undone. You must enter the PIN and type RESET |

#### Forgot the PIN?

Press **Forgot the PIN?** and enter the recovery code to set a new PIN. Without
the code, a grown-up solves two sums (a calculator is fine) and the PIN is
removed after a 24-hour wait. A notice about the request is shown in the corner,
so other grown-ups can see it. Entering the right PIN during those 24 hours
cancels the reset.

### 9. Saving and moving progress

Progress is stored only in this browser on this device. It is lost if the
browser data is cleared, and it does not follow the child to another computer.
To keep a copy:

1. Go to **Settings > Save** and press **Download** under **Download backup**.
   This saves a file with the stars, stickers, closet, and settings.
2. On the other device, open **Settings > Save**, press **Choose file** under
   **Load backup**, and pick the file.
3. Confirm with **Yes, load it**. This replaces the progress on that device.

The parent PIN is not included in the backup.

### 10. Troubleshooting

| Problem | What to do |
|---|---|
| "Camera is off" after pressing Turn on camera | The browser blocked the camera. Click the camera or lock icon in the address bar, allow the camera, and reload the page |
| "Camera needs a secure (https://) link" | Open the app with an `https://` address, or with `http://localhost` when running it yourself |
| "No camera found on this device" | Connect a webcam, or answer by tapping |
| "The camera AI could not start on this device" | The device or browser cannot run the hand-tracking model. Try Chrome or Edge on a laptop, or answer by tapping |
| "The camera is busy in another app" | Close Zoom, Teams, or any other app using the camera, then try again |
| "I cannot see your hand yet" | Move the hand into the middle of the picture, turn on a light in front of the child, and keep the background plain |
| The wrong letter is picked | Spread the fingers apart, face the palm to the camera, and keep the thumb folded. Choose a slower hold time in Settings |
| "Too many fingers" | The question has fewer than 4 answers, so show fewer fingers. A fist also shows this message |
| No sound when reading aloud | Check that the device is not muted and that **Sounds** is on. Some browsers need a tap on the page before they will speak |
| "Oops! Mewy tripped." | Press **Reload**. Stars are safe |
| Stars disappeared | The browser data was probably cleared. Load a backup if you made one |

### 11. Running the project on your own computer

You need Node.js 20 or newer.

```bash
git clone https://github.com/StevenWidinata/Mewing-Academy.git
cd Mewing-Academy
npm run setup   # installs both apps and downloads the hand-tracking model (about 7.5 MB)
npm run dev     # starts the website and the server together
```

Open http://localhost:5173. The server runs on http://127.0.0.1:4000.

To let Mewy answer with a large language model, copy `backend/.env.example` to
`backend/.env` and set `MEWING_LLM_API_KEY`. Any OpenAI-compatible service
works. Without a key Mewy uses its built-in answers.

Other commands:

```bash
npm test        # runs the tests
npm run lint    # checks the frontend code
npm run build   # builds the website for publishing
```

### 12. Privacy

- The camera picture is processed inside the browser. No video, picture, or
  sound is sent to a server or saved.
- There are no accounts and no tracking.
- Feedback is sent only when someone presses **Send** on the Feedback page. The
  text goes to the team's Google Form, together with "website" or "app" and the
  display language, and nothing else. Please do not write names or contact
  details in it.
- Stars, settings, and the parent PIN are stored only in the browser on this
  device.
- The camera AI model and the fonts come from the Mewing Academy website
  itself, not from another company's server.

### Menu names in both languages

| English | Bahasa Indonesia |
|---|---|
| Home | Beranda |
| Play | Main |
| Learn | Belajar |
| Me | Aku |
| Start Playing | Mulai Bermain |
| Hand Quiz | Kuis Tangan |
| Lessons | Pelajaran |
| Memory | Ingatan |
| Daily Challenge | Tantangan Harian |
| Ask Mewy | Tanya Mewy |
| How AI Works | Cara Kerja AI |
| My Stars | Bintangku |
| Mewy's Closet | Lemari Mewy |
| Settings | Pengaturan |
| Parents & Teachers | Orang Tua & Guru |
| Feedback | Kritik & Saran |
| Turn on camera | Nyalakan kamera |
| Fix my mistakes | Perbaiki kesalahanku |
| Read aloud | Bacakan |

## How it is built

### The AI

The app uses two AI techniques. Both run in the browser on the child's device,
so no video, picture, or voice leaves the computer.

| Capability | Technique | Where |
|---|---|---|
| Finger answers | MediaPipe HandLandmarker finds 21 points on the hand. A geometric rule then decides which fingers are raised | `frontend/src/vision/` |
| Tutor "Mewy" | Rule-based NLP: the question is normalized and split into words, matched to keywords with Levenshtein distance to allow typos, and mapped to an intent. A small solver handles arithmetic | `shared/tutor/` |

An adaptive level rule sits on top: 80% or more in a round suggests the next
level, and 40% or less suggests an easier one.

Mewy's answers are all pre-written by the team, so the tutor gives the same
answer every time and only says what was written for it. It refuses questions about personal
information. Its `TutorReply` type leaves room to plug in a real LLM later
without changing the UI.

With `MEWING_LLM_API_KEY` set in `backend/.env`, the backend answers tutor
questions with an LLM instead ("Smart Mewy"). The same safety rules apply: a
strict system prompt, a filter for unsafe content and links, a short timeout,
and a limit of 20 questions a minute per device, which keeps LLM costs down. Any
OpenAI-compatible endpoint works (OpenAI, Azure, OpenRouter, or a local
server).

### Offline use and deployment

The frontend is a Progressive Web App. The app shell is cached for offline use,
and the AI model files are cached the first time the camera is used. When a new
version is deployed, a bar offers to update, so a round in progress is never
reloaded. Each page loads only when it is opened, which keeps the main
JavaScript file at about 296 KB.

`.github/workflows/deploy.yml` builds the frontend and publishes it to GitHub
Pages on every push to `main`. Turn it on once in **Settings > Pages > Build and
deployment > Source: GitHub Actions**. Pages hosts only the frontend, so the
games and the tutor run on the in-browser logic there.

The same frontend is also deployed on Vercel (`frontend/vercel.json`). On both
hosts, links without the `#` (for example `/quiz`) open `/#/quiz` instead of a
404 page.

### Architecture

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

`frontend/src/lib/api.ts` calls the backend, and if the API is down it falls
back to the same `shared/` generators in the browser. After the first failed
call it stops asking for the rest of the visit, so a new round never waits on a
missing backend. The backend makes the project a real client/server application
and gives question and content logic room to move to the server later.

### Accessibility and usability (HCI)

The accessibility features are described in [Settings](#7-settings). In short,
the app offers two languages, four themes, a high-contrast theme, calm mode
(which also follows the device's "reduce motion" setting), focus mode during
games, reading questions, menus, and buttons aloud, an easy-to-read font, three
text sizes, a color-blind helper, and a break reminder set by a grown-up.

Beyond the settings, the whole app can be played with the keyboard. It has
visible focus rings, a skip-to-content link, ARIA labels and live regions, and
shapes labeled by both color and name. When something breaks, a friendly error
page appears instead of a blank screen, and a blocked or missing camera gets a
plain message.

Latest check on the live site (29 Nov 2026): Lighthouse gives 100 for
accessibility, best practices, and SEO on mobile and desktop. axe-core 4.10
(WCAG 2.2 AA) reports one issue: the language button's accessible name
("Language") does not include its visible text ("EN" or "ID").

### Project context (coursework)

The project was built against three criteria:

1. **Communicating the proposed AI technique for a problem in a professional
   context.** See the "How AI Works" page in the app and [The AI](#the-ai).
2. **Working together as a group.** The memory game ("how many apples, what
   color") came from a teammate's idea, and the shared module keeps game logic
   in one place so several people could work on it at once.
3. **Software application design using an AI approach.** The same TypeScript
   logic in `shared/` runs both the API and the offline fallback in the
   browser, and the vision classifier is kept separate and unit tested.

### Tests

`npm test` runs 181 tests (145 frontend, 36 backend).

- `frontend`: finger classifier, adaptive level, boss and hint logic, stickers,
  streak gifts, weekly goal, settings, read-aloud labels, focus-mode pages, and
  the `/quiz` to `/#/quiz` link redirect
- `backend`: API responses, input validation, LLM fallback, Daily Challenge,
  lessons, topics, and the shared question, memory, and tutor logic (valid
  answer indices, no negative subtraction, prompts in both languages, the
  privacy guard, and arithmetic in both languages)
