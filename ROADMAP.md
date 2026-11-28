# Mewing Academy – Improvement Roadmap (round 3)

Each item gets its own commit named `feat: [N] ...` (or `refactor:`), so
`git log --oneline` shows exactly what is finished. If work stopped midway,
continue from the first item without a commit.

| # | Improvement | Notes |
|---|---|---|
| 1 | Background themes | Sky Blue (default), Mint Green, Sunset Peach (Settings). Purple Night was removed later |
| 2 | Mewy's Closet – outfits | One outfit per topic, unlocked after 5 correct answers in that topic |
| 3 | Mewy fur colors | Unlocked at star milestones (10, 25, 40, 60, 80, 100) |
| 4 | Topic badges + unlock pop-ups | Bronze 5 / Silver 15 / Gold 30 correct per topic |
| 5 | Mewy reacts during games | Happy / encouraging / thinking, wearing the chosen outfit |
| 6 | Read-aloud questions | Browser speech (EN/ID), optional auto-read in Settings |
| 7 | Smart (adaptive) difficulty | Suggests level up at ≥80%, down at ≤40% |
| 8 | Daily Challenge | 5 mixed questions per day, +2 bonus stars once per day |
| 9 | New topic: Patterns | Color, shape-order and number patterns, 3 levels + lessons |
| 10 | Parent/Teacher Corner | Grown-up check, accuracy per topic, weakest topic tip |

**Status: all 10 done** (plus a fix so each answer is counted only once).
Open the Closet from the menu, the Daily Challenge from Home, and the
Parent/Teacher Corner from the footer link.

## Later additions

| Improvement | Notes |
|---|---|
| Sky Blue main theme | Sky Blue is the base and default look; Purple Night removed (old saves move to Sky Blue). Hovered cards get a solid border in the theme's dark tone instead of the rainbow border |
| Streak gifts + Home streak card | Golden Tickets the first time a 3 / 7 / 14 / 30-day streak is reached (+1 / +2 / +3 / +5). Home shows today's streak, whether it is safe yet, and the next gift |
| Printable certificate | Each topic with the gold badge (30 right answers) gets a certificate on the Progress page: type the child's name, then print or save as PDF (A4 landscape) |
| HCI pass: read menus aloud | Setting "Read menus and buttons aloud": Mewy says the name of a menu item or button when it is pointed at, touched or reached with the keyboard (for children who cannot read yet). Bigger menu icons |
| HCI pass: focus + calm | Moving background and corner Mewy are hidden during Hand Quiz, Memory and Daily Challenge. Calm-mode button (✨/🌙) in the header |
| HCI pass: links + speed | Links without `#` (e.g. /quiz) open the right page instead of a 404 (Vercel rewrite + GitHub Pages 404.html). After the first failed API call the app stops asking the missing backend, so rounds never wait on it |
