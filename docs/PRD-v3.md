# PRD: Marginalia v3. Sort, plan and theme it

## Audit (Nov 2026)

**What's good**
- The data layer is solid: a pure reducer, migrations, an IndexedDB mirror, undo and an error boundary, with tests next to every lib file.
- Rapid logging is quick. The capture FAB sits within thumb reach, and swipe right/left does done/delete.
- Strong visual identity: each entry type has its own colour, touch targets are 46px or bigger, and Night and Day both pass AA.
- Reminders, migration review, search, lists and habits are already built.

**What's bad**
1. **Getting brain-dump items into the schedule is the biggest pain point.** An item can only get a time by dragging it (`⠿` handle) or through `SchedulePicker`, which is a list of up to 32 half-hour slots for a single entry. There's no batch flow and no "tomorrow / this week" shortcut, and no way to file the item into a list at the same moment.
2. **Categories aren't connected to the logs.** Collections live on the Lists tab. You can't send a logged entry to a collection, so a brain dump stays a flat pile.
3. **The composer asks for every decision up front:** type, signifier, date, time, repeat and reminder. That's too much while you're brain dumping, and too little structure afterwards.
4. **Too much navigation:** Index, Daily, Weekly, Monthly, Future, Lists and Settings across 5 tabs, plus a theme toggle that's duplicated in the header.
5. **"Unscheduled" isn't a state you can see.** Nothing tells you what still needs a day or a time.
6. Only two themes, and the toggle sits in the header, where it costs a 46px slot.

## Problem
Capture is cheap but organising is expensive. Unsorted items pile up, and the journal stops reflecting the real plan.

## Target user
Nabil: one-handed and phone-first, brain dumps in bursts, then wants the day planned in under 2 minutes.

## Core job
"Turn a messy dump into a dated, timed, filed plan with as few taps as possible."

## Scope (v3)
1. **Inbox.** An entry with no date and no list is in the Inbox. Capture defaults there (text only, one field). Today shows a "N in your Inbox · Sort →" card.
2. **Sort flow.** One card at a time, with three chip rows: **When** (Today, Tomorrow, This week, Someday, Pick date), **Time** (Anytime, Morning, Afternoon, Evening, Next free slot) and **List** (collections + New). Then File it, Skip and Undo. You can file in one tap if the suggestion is right.
3. **Smart capture.** Local parsing (no AI, works offline) of dates, times and `#list` tags: "dentist fri 3pm #health". Parsed fields show as removable chips before saving.
4. **Plan view (tap-to-place).** Unplanned items for the day sit in a horizontal tray above the timeline. Tap an item, then tap a free slot. Dragging still works as a second way to do it.
5. **Bulk sort.** Long-press to multi-select in the Inbox or any log, then apply When/List to everything selected.
6. **Lists as categories.** Every entry can carry `listId`, and a collection page shows its linked entries.
7. **Themes.** Night, Day, Paper, Tide, Ember and Bloom, plus Auto (follows the OS). They're picked in Settings → Appearance and the header toggle goes away. Every theme is a token set in `index.css` under `[data-theme=…]` and must pass AA. Each theme keeps the four type colours distinct in lightness, not just hue.
8. **Navigation.** Four tabs: Today, Inbox, Plan, Lists. Week, Month and Future move to a segmented control inside Plan. Settings is reached from the header.

## Non-goals
Cloud sync, AI parsing, calendar import, shared lists.

## Data changes (schema v5)
- `listId: string|null` on entries (null default, so no data rewrite is needed).
- `timeOfDay: 'morning'|'afternoon'|'evening'|null` for soft time slots.
- "Inbox" is derived: no `dueDate`/`eventDate`, no `listId`, not done, and not a page type.

## Success metrics
- Sorting 10 dumped items takes 60 s or less (stopwatch test on a phone).
- Inbox is empty at least 5 days a week.
- Scheduling one item takes 2 taps from Plan (it takes 4 or more today).
- All 6 themes pass AA for text and controls.

## Design
Claude Design canvas: https://claude.ai/artifact/HAR9Lui1wGUfY893wZJ98F (interactive prototype: Today, Inbox sort, Plan, Themes).
