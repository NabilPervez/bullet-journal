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

---

# Sprint plan: v3 (Sort, plan, theme)
See `docs/PRD-v3.md`. Estimates are estimates (one focused session each).

## Definition of Done (v3, added to the v2 DoD)
- Every v2 DoD item still holds (360px first, ≥48px targets, keyboard, reduced motion, `npm run verify`, push to `main`).
- Every flow works without drag: tap-only paths exist for sort, schedule and move.
- Every theme passes AA (4.5:1 text, 3:1 controls) and has a contrast test in `src/lib/themes.test.js`.
- No data loss: schema migration is tested both ways (v4 file loads in v5; export/import round-trips).
- New pure logic (parser, inbox, slot finder) gets unit tests that cover edge cases (no date, past date, ambiguous "fri").

## S12: Themes and Settings → Appearance ✅
- Token sets for Paper, Tide, Ember and Bloom plus Auto; `THEMES` grows; theme picker grid in Settings; remove the header toggle.
- `lib/themes.js` contrast checker + tests.

## S13: Inbox model and nav ✅
- Schema v5 (`listId`, `timeOfDay`) + migration; `lib/inbox.js` (`isInbox`, counts) + tests.
- Four-tab nav (Today, Inbox, Plan, Lists); Week/Month/Future as a segmented control in Plan; Today Inbox card.

## S14: Sort flow ✅
- `SortDeck` component: one card at a time, When/Time/List chips, File it / Skip / Undo, suggestions.
- `lib/slots.js` `nextFreeSlot(blocks, date, timeOfDay)` + tests; "New list" inline.

## S15: Smart capture ✅
- `lib/parse.js`: weekdays, today/tomorrow, "next week", 3pm/15:00, `#list`, `!` priority + tests.
- Capture sheet becomes one field with parsed chips; the details drawer is optional.

## S16: Plan tap-to-place and bulk ✅
- Unplanned tray + tap-slot placing in `DayAgenda`; drag kept.
- Long-press multi-select with a bulk When/List bar in Inbox and logs.
- Collection page shows linked entries.

## S17: Polish
- Motion (sheet/card transitions ≤300 ms, reduced motion), a11y review, README update, Play TWA rebuild.
