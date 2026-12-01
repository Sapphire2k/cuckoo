# Tech

- Vue 3 + TypeScript + Vite. Single page app, installable PWA (vite-plugin-pwa).
- No backend, no login. State in localStorage (`cuckoo:v1`); uploaded sounds in IndexedDB.
- Sound: Web Audio API (loops, fade-in from quiet). Alerts also use the Notification API
  (after the user allows it), vibration, and the Screen Wake Lock API while a plan runs.
- Drag to reorder: vue-draggable-plus (SortableJS, works with touch).
- Tests: Vitest for the pure scheduling logic in `src/core`.

## Rules
- Every source file stays under 200 lines (`npm run lines` checks it).
- Change one file at a time; after each change say what changed and how to verify it.
- Pure logic lives in `src/core` (no Vue, no DOM) and has tests in `tests/`.
- Use theme CSS variables from `src/styles/theme.css`; keep text contrast readable on dark.
- All user-facing text goes through `t()` with keys in `src/i18n/zh.ts` and `en.ts`.
