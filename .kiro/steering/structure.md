# Structure

- `src/core/` pure logic: `schedule.ts` (backward plan, shortfall), `run.ts` (running plan,
  projection, alert time), `adjust.ts` (delay spreading, squeeze, skip, catch-up),
  `transport.ts`, `presets.ts`, `repeat.ts`, `time.ts`.
- `src/store/` reactive state + actions (`state.ts`, `templates.ts`, `runActions.ts`).
- `src/composables/` shared clock (`useNow`), alarm engine (`useRunner`), UI bits (`useUi`).
- `src/audio/` sound catalog, Web Audio player, synthesized cuckoo call, uploads.
- `src/platform/` notifications, wake lock, gestures (tap / double tap / shake).
- `src/views/` one file per screen: Onboard, Plan, Run, Success.
- `src/components/` pieces used by the screens.
- `public/sounds/` built-in sounds (see SOUNDS.md for sources and licenses).
