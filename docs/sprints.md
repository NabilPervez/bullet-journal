# Sprint plan — v2

## Definition of Done (every sprint)
- Works at 360×780 portrait first, then 414, 768, 1024, 1440, and in standalone (installed) mode.
- Touch targets ≥ 48px; usable one-handed; nothing hover-only.
- Keyboard reachable; visible focus; AA contrast in Night and Day themes.
- Motion is transform/opacity only, ≤ 300 ms, and respects `prefers-reduced-motion`.
- Pure logic lives in `src/lib` with Vitest tests; `npm run verify` (lint + test + build) passes.
- README updated for user-facing changes.
- Committed and pushed to `main` at the end of the sprint.

## S6 — Safety and updates ✅
- `navigator.storage.persist()` request on first save; status + usage panel in Settings.
- Service worker switches to `registerType: 'prompt'`, with an update toast that reloads on tap.
- Docs: PRD, this plan, AGENTS.md.

## S7 — Reminders and alarms ✅
- `lib/reminders.js`: fire times from entries (lead time, default hour, done/past handling), fully tested.
- `hooks/useReminders`: schedules the next fire, catches up on missed ones, records fired ids.
- Alarm sheet (looping Web Audio tone, Snooze 10, Done) + SW `showNotification`.
- Reminder picker in composer and edit view; ⏰ ticket on rows.
- Settings → Reminders panel with permission flow and test.

## S8 — Migration and search ✅
- `lib/migration.js` (overdue open entries; move/reschedule/drop) + tests; reducer `migrate-entry`, `drop-entry`.
- "From earlier" review on Today.
- Search sheet from the header; `lib/search.js` + tests.

## S9 — IndexedDB backup copy ✅
- Every save is mirrored to IndexedDB; an empty or unreadable localStorage is restored from it on open.
- **Deviation from "move to IndexedDB":** localStorage stays the working copy (sync load, cross-tab
  `storage` events, all existing safety code). The mirror gets the eviction/corruption protection without
  rewriting the save path. A full move can follow if the journal outgrows ~5 MB.

## S10 — Lists: collections and habits ✅
- New page types `collection` (named checklist) and `habit` (daily check-ins), kept out of the logs.
- Schema v4 migration: `checkins: []`.
- Fifth nav tab **Lists** with Collections | Habits segments; habit week strip, streak, 30-day rate.
- `lib/habits.js` + tests; search covers lists.

## S11 — Monthly reflection ✅
- Month gets Days | Reflect. Reflect: month stats, habit rates, last month's focus, three prompts.
- `reflection` page type (one per month, `month` + `answers`), autosaved; `lib/reflection.js` + tests.

## Later
Sync across devices.
