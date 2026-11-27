# AGENTS.md

React 19 + Vite PWA, shipped to Google Play as a TWA. JavaScript (not TS). No backend.

- **Mobile portrait first.** Design and test at 360px wide before anything else.
- All journal changes go through `src/lib/journalReducer.js`; ids, `now` and `today` arrive on the action so the reducer stays pure.
- Only `App.jsx` reads or writes storage (`src/lib/storage.js`). Never overwrite data that failed to load.
- New entry fields must be optional with a null default, or come with a migration in `src/lib/migrations.js`.
- Pure logic in `src/lib/*.js` with a `*.test.js` beside it.
- Styling: tokens and components in `src/index.css`; reuse existing classes (`panel`, `chip`, `btn`, `sheet`, `seg`, `icon-btn`).
- Run `npm run verify` before every commit. Push to `main` at the end of each sprint.
- Docs: `docs/PRD.md`, `docs/PRD-v3.md` (current), `docs/sprints.md`.
