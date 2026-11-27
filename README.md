# Digital Bullet Journal

A bullet journal that lives on your phone. Write things down as one short line each, tick them off,
and give the ones that need a time a place on a schedule. It installs as an app, works offline, and
keeps everything on your own device.

---

## What it is

The bullet journal method is a way of keeping one notebook for everything: tasks, events, notes and
goals, each written as a single line with a glyph in front of it. The glyph is the point — it says
at a glance what kind of thing you're looking at, and it decides where that line shows up later.

This app is that method, plus the parts a notebook can't do: an entry you can drag onto a time
block, a schedule that moves with you, and a journal you can export and carry.

**Four kinds of entry**

| Glyph | Kind | What it's for |
| --- | --- | --- |
| ✦ | **Goal** | Something you're aiming at. Can have a due date. |
| • | **Task** | Something to do. Can have a due date. |
| ○ | **Event** | Something happening at a time. Needs a date; time and place optional. |
| – | **Note** | Something worth remembering. No date of its own. |

**Two marks**

| Mark | Meaning |
| --- | --- |
| ★ | Priority — worth doing first |
| ! | Inspiration — an idea worth keeping |

**Repeating entries.** Any goal, task or event can repeat — weekly, monthly, every 6 months, yearly,
or a custom "every N days/weeks/months/years". A repeating entry is marked **↻** with its rule.

Each kind owns a colour, and it is the same colour everywhere: the stripe on the entry, the chip in
the composer, the block on the schedule.

---

## How it works

Your journal is two lists kept in this browser: **entries** (the lines you write) and **blocks**
(placements of an entry on a day's schedule). Nothing is sent anywhere and there is no account.

An entry is filed under a date: an event under its event date, a task or goal under its due date,
and anything undated under the day you wrote it. That one rule is what puts the same entry in the
right place in every view.

Scheduling an entry creates a block — a date, a start time and a length — and links the two. Move or
resize the block and an event's own time follows it. Take it off the calendar and the entry stays in
your log, just unscheduled.

A repeating entry is only ever one real line at a time. Tick it off and the next one is written for you,
dated forward from when the finished one was *due* — not from when you ticked it — so the cadence
holds: a monthly bill due on the 1st stays on the 1st even if you pay it early or late. If you're
behind, it skips ahead to the first date after today rather than filling your log with overdue
copies. A rule that starts on the 31st lands on the 31st whenever a month has one, and on the last
day when it doesn't. Untick by mistake and the next occurrence is taken back.

The calendar views — Month, Week and Ahead — additionally *preview* where a repeating entry will
land, so a six-month cadence is visible as marks across the year rather than a single line that
hops forward. Those previews are drawn as outlined "Upcoming" rows: they're computed from the rule
each time the view renders, never stored, and can't be ticked or edited. Only the live occurrence is
a real journal line.

Everything saves itself as you go. If a save fails you'll see it in the header with a Retry; if the
stored journal can't be read, the app shows what it could load and refuses to save over the rest
rather than quietly replacing it.

---

## The screens

Five destinations along the bottom on a phone, down the left on a desktop: **Future**, **Month**,
**Week**, **Today** and **Lists**. The nav is part of the app shell, so it is always on screen — only the
content between the header and the nav scrolls.

### Today
Your day, in two halves.

- **Log** — the rapid log. Anything due today sits in its own section at the top; everything else
  follows. Both are bundled by kind — goals, tasks, events, notes — and ordered by when they're due,
  so the soonest thing is nearest the top and undated entries sit at the bottom of their bundle.
  Tick a checkbox to complete something and it greys out and gets struck through.
- **Schedule** — the day in half-hour rows from 6am to 10pm. On a phone it opens on the busy part of
  the day, with the quiet ends one tap away.

### Month
Every day of the month down the left as a date stamp, with what's filed on it. Beside it, the brain
dump: the month's open tasks and goals, and a box to throw new ones into.

### Week
Today and the six days after it, one day per row. Each row shows what's filed on that day, in the
order it's coming, and can be added to in place.

### Future
Where things are, starting with what hasn't happened yet.

- **Ahead** — the next twelve months. Add something with a date and it lands in the right month.
- **Logged** — one row per month you've written in, with a breakdown and a way straight to it.

### Lists
Pages that aren't tied to a day. **Collections** are named checklists (books to read, gift ideas,
packing). **Habits** show the last seven days as big tap targets with your current streak, and *Stats
and month* opens the 30-day rate, best streak and a five-week grid you can tick back-fill. Neither
appears in the logs; search finds both.

### Settings
Behind the ⚙ in the header: theme, reminders, your journal's data (export and import), storage protection, a reminder of the
notation, and a way to replay the walkthrough.

---

## How to use it

**Capture.** On a phone, tap the **+** button — it sits where your thumb already is. Pick a kind,
write one line, log it. Dates and marks live behind *Add date or mark*, so the common case stays two
taps. On a desktop the same composer sits at the top of the log.

**Repeat.** Open *Add date, repeat or mark* and pick how often. Starting from a blank composer, the
**Routines** row has ready-made ones — tap **↻ Oil change · every 6 months** straight after an oil
change and the next one is logged, due six months from today. A repeating task with no due date
starts today. You can change or remove a rule later from the entry's edit view.

**Complete.** Tick the checkbox; untick it if you were wrong. On a phone you can also swipe a row
right to complete and left to delete — a deletion always offers an undo for five seconds.

**Schedule.** Three ways, so you can use whichever suits:

- Drag the ⠿ handle of an entry onto a time slot (desktop).
- Tap ⊕ on an entry and pick a time from the list (anywhere, including by keyboard).
- Tap an empty slot on the schedule and write straight into it.

Once it's there: drag the block to move it, drag its bottom edge to change the length (it snaps to
15 minutes), or focus it and use the arrow keys — Delete takes it off the calendar.

**Migrate.** When open tasks, goals or lists are past their due date, Today shows a **From earlier**
card. Open it and give each one a decision: **› Today** carries it forward, **‹ Date** reschedules it,
**Drop** strikes it through and keeps it in the record (dropping never writes a repeat's next
occurrence). Each row counts how often it has been moved. *Move all to today* clears the lot.

**Search.** The magnifier in the header searches every entry, including sub-tasks, stores and places.
Results are grouped by month; tap one to open that month.

**Reflect.** Month → **Reflect** shows the month in numbers (done, dropped, open, events, how often
things were carried forward, and each habit's days kept) and asks three questions: what went well, what
you'd change, and your focus for next month. Answers save as you type, one reflection per month, and
next month's Reflect opens with the focus you set. Search covers reflections too.

**Review.** At the end of a month, open Future. *Ahead* shows what's still coming; *Logged* shows
what each month contained. Anything still open is a decision: do it, schedule it, or let it go.

**Get reminded.** Settings → Reminders → turn on, and allow notifications. Any dated entry can carry a
reminder (*Remind me* in the composer or edit view): timed events from "at the time" to "1 day before",
untimed tasks and goals on the day (at the hour you choose) or the day before. When one rings you get a
system notification and an alarm sheet with a chime: *Snooze 10m*, *Mark done* or *Dismiss*. Repeating
entries carry their reminder forward. There's no server, so reminders fire while the app is open or in
your recent apps; anything missed while it was closed shows as *Missed* the next time you open it.

**Keep a copy.** Settings → Export JSON gives you the whole journal, and Import brings it back.
Export Markdown gives you a readable file with tasks as checkboxes. Every save is also mirrored to a
second copy in the browser's IndexedDB; if the main copy goes missing or can't be read, the app restores
from it on open and tells you. Clearing all site data clears both, so take a copy occasionally.

**Keyboard.** Enter logs an entry and saves an edit; Escape closes a sheet or cancels an edit; every
control is reachable by Tab, and scheduling has a full keyboard path through the ⊕ picker.

---

## Running it

```bash
npm install
npm run dev
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Production build into `dist/`, including the service worker |
| `npm run preview` | Serve the built output |
| `npm run lint` | Oxlint, including the React hooks rules |
| `npm run test` | Vitest, once |
| `npm run test:watch` | Vitest in watch mode |
| `npm run verify` | lint + test + build — what CI runs |
| `npm run icons` | Regenerate every icon and the Play Store graphics from source |
| `npm run twa:check` | Check a deployed site against Android/Play requirements (defaults to production) |

## Android

The app ships to Google Play as a Trusted Web Activity built with Bubblewrap. **[SETUP-ANDROID.md](SETUP-ANDROID.md)**
is the step-by-step guide. The web side of that lives in this repo:

- `public/.well-known/assetlinks.json` — Digital Asset Links. Must list the SHA-256 fingerprint of
  both the upload key and Google Play's app signing key, or the Android app shows an address bar.
- `public/privacy/index.html` — the privacy policy Play requires, served at `/privacy`.
- `netlify.toml` — serves `assetlinks.json` as JSON and keeps `/privacy` out of the SPA rewrite.
- `store-assets/android/` — the Play listing icon and feature graphic (not deployed).

Signing keys are never committed; `.gitignore` blocks them.

## Layout

```
src/
  App.jsx              state, persistence and view routing
  index.css            the design system: tokens, components, responsive tiers
  theme.js             the same tokens addressed from JS
  lib/
    constants.js       agenda grid window and slot geometry
    dates.js           local-date arithmetic and formatting
    model.js           entry types, signifiers, ids, entry filing rules
    agenda.js          which part of the day to show
    gestures.js        swipe thresholds
    ordering.js        how today's log is sectioned, bundled and sorted
    projection.js      previews of where repeating entries will land
    recurrence.js      repeat rules, interval maths, and the next occurrence
    journalReducer.js  every change to the journal, in one place
    migrations.js      schema version and upgrades
    migration.js       overdue review: carry, reschedule, drop
    reminders.js       when a reminder fires; ring / missed / next
    reminderStore.js   reminder settings, fired and snoozed bookkeeping
    alarmSound.js      synthesised alarm chime
    persist.js         persistent-storage request and usage
    search.js          full-text search over entries
    habits.js          habit check-ins, streaks and rates
    reflection.js      monthly summary, prompts and lookup
    mirror.js          IndexedDB backup copy of the journal
    storage.js         localStorage read/write
    transfer.js        export and import
  hooks/               drag, swipe, viewport tier, theme, onboarding
  components/          one component per file
```

`lib/` holds everything with no React in it, and that is what the unit tests cover
(`src/lib/*.test.js`). Components render; they do not own persistence.

## Design system

Night is the default theme; Settings switches to Day and remembers it. Colour, spacing
(`--s1`…`--s6`), radii and the type scale are tokens in `index.css`, and components use classes
(`.btn`, `.icon-btn`, `.chip`, `.sticker`, `.ticket`, `.card`, `.sheet`) rather than inline style
objects.

`--accent` is a fill that carries black text. For accent-coloured *text*, use `--accent-ink`, which
is darkened in the Day theme where the fill colour would be unreadable as type.

## Conventions

- Dates are local `YYYY-MM-DD` strings. Never round-trip a journal date through UTC.
- Any focusable input stays at 16px or larger; below that, iOS Safari zooms the page on focus.
- 46px is the minimum for anything a finger meets (44 for the small variants on touch). An icon is a
  circle with a surface, never a bare glyph.
- `env(safe-area-inset-bottom)` is respected by the bottom nav; don't give it a flat height.
- The app shell is exactly one viewport tall and `.app-main` is the only scroll region. `html` and
  `body` are `overflow: hidden` with `overscroll-behavior: none`, so the page can't be panned or
  rubber-banded, and the nav can't scroll out of view. Don't reintroduce document-level scrolling.
- Dragging uses Pointer Events, never the HTML5 drag-and-drop API, which mobile browsers don't fire.
- Anything you can do by dragging must also be doable by keyboard.
- Motion is short and purposeful, and all of it is disabled under `prefers-reduced-motion`.

## Status

Landed: recurring entries; repo cleanup, a module split, tests and CI; one reducer with a single writer, schema
migrations and undo; pointer-based scheduling with a keyboard route and export/import; a one-handed
phone layout; a dark-first design system; and a first-run walkthrough.

Still open: self-hosted fonts (an offline launch falls back to a system face), edge auto-scroll while
dragging, a true Monday–Sunday week, the monthly migration ritual with `>` and `<`, collections
and overlapping-block lanes.

## v3: Sort, plan, theme (Nov 2026)
- **Brain dump**: tap + and type the way you'd say it, e.g. `dentist fri 3pm #health !`. Day, time, `#list` and `!` priority come out as chips you can tap away. If nothing gets picked out, the entry goes to the Inbox.
- **Inbox**: undated, unfiled tasks wait here. *Sort one by one* with When / Time / List and then File it. Or use *All* to select several and file them in one tap.
- **Plan**: Day, Week, Month and Future in one tab. On Day, tap a task in the tray, then tap a time (dragging still works).
- **Lists**: a collection shows the entries filed to it.
- **Themes**: Settings → Appearance has Auto, Night, Day, Paper, Tide, Ember and Bloom. Every theme is checked for AA contrast in `src/lib/themes.test.js`.
