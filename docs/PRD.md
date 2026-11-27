# PRD — Marginalia v2: reminders, safety, migration, search

## Problem
The journal captures and schedules well, but it never tells you when something is due, it keeps your
only copy in one localStorage key the browser may evict, and it skips the core bullet-journal ritual of
migrating open tasks forward. There is no way to find an old entry.

## Target user
Nabil (and Play Store users): one-handed phone use, installed as a PWA/TWA on Android. **Mobile portrait
(360–430px) is the first-priority layout**; desktop must keep working.

## Core job
"Write it down once, and trust the journal to bring it back at the right moment."

## MVP scope
1. **Reminders and alarms**
   - Any timed event or dated task/goal can carry a reminder: at time, 5/10/15/30/60 min before, or 1 day
     before. Dated entries without a time get reminded at a chosen hour (default 9:00).
   - System notification (via the service worker) plus an in-app **alarm sheet** with a looping tone,
     Snooze 10 min and Done. Sound can be turned off.
   - Reminders missed while the app was closed show on next open as "Missed".
   - Settings → Reminders: enable/permission state, default lead time, default hour, sound, test.
   - Repeating entries carry their reminder to the next occurrence.
2. **Data safety**
   - Ask for persistent storage (`navigator.storage.persist()`), show status and usage in Settings.
   - Service worker update **prompt** ("New version — Reload") instead of silent auto-update.
3. **Migration** (the bullet-journal ritual)
   - Today shows a "From earlier" review of open tasks/goals that are overdue.
   - Each one: **Move to today** (>), **Pick a date** (<), or **Drop** (struck through, kept in history).
4. **Search**
   - Search button in the header opens a full-height sheet; matches text, sub-tasks, store, location.
   - Results grouped by month, tap to jump to that month.

## Non-goals (this release)
- Server push or accounts. Reminders are local; see the limitation below.
- Collections, habit tracker, monthly reflection: next release.
- Moving storage to IndexedDB (persist() covers the eviction risk; flagged as a follow-up).

## Known platform limitation (stated in the UI)
Without a push server, a web app can only fire a reminder while it is open or still alive in the
background. Android may kill it after a while. The Notification Triggers API that would fix this was
never shipped. We say this plainly in Settings and recommend keeping the app in recents.

## Offline / TWA
Fully offline, as today. The TWA wrapper delegates notifications to Chrome. The Android app has to
show the permission prompt from a user tap.

## Success metrics
- A reminder fires within 30 s of its time while the app is open or backgrounded.
- 0 data-loss reports; persisted storage granted on installed Android builds.
- Overdue open tasks on Today trend to zero after the review is used.
- Search returns in <50 ms for 5,000 entries (estimate).
