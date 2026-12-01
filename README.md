# Cuckoo · 酷酷踩点

<img src="public/icon-512.png" width="120" align="right" alt="Cuckoo logo" />

**Plan backwards from the time you must arrive.**
Set when you need to be there, list what you do before you leave, and Cuckoo works out the
latest moment to start each step. While you get ready, the cuckoo calls you at every step.
If a step runs over, it tells you how late you will be and gives you one-tap ways to win the
time back.

Kiroween 2026 entry, **Costume Contest**.

## Try it

- Live: _(GitHub Pages link goes here after deploy)_
- Add `?demo=1` to the link to get a fast-forward bar (+1 / +5 / +10 min) for demos.
- Works on phones and Mac. Install it: Safari "Add to Home Screen" / "Add to Dock",
  or Chrome "Install app". It works offline after the first visit.

## The flow

1. **Pick the time.** "I'm planning to arrive just in time to ___" (optional), then the time.
2. **List the steps.** One tap for common steps, or the default routine
   (wash up 5, breakfast 10, bathroom 10, dress 10, commute 30 = 65 min).
   Drag to reorder, tap a name to rename, swipe left to delete (with Undo).
3. **See the plan.** Every step shows its latest start. Not enough time? A bar shows the gap
   and the vehicle you would need, from a jog to a taxi to a rocket.
4. **Start routine.** The time locks. The today view shows what now, what next, and time left.
   At each step the alarm fades in. **Next** moves on; **Delay** snoozes and squeezes the
   later steps so you still arrive on time. Tap once = Delay, tap twice = Next, shake = Delay.
5. **Run over?** You see "10 min late" at once, with "Catch up in one tap", or squeeze / skip
   a single later step. The commute is fixed and never squeezed.
6. **Made it.** A happy cuckoo, confetti, and how close to the dot you were.

Settings: templates (switch, copy, rename, delete), repeat (weekdays, every day, custom days),
sounds (volume, tap to listen, a sound per step, upload your own), delay length, how a delay is
spread (by length or evenly), notifications, language (中文 / English).

## How Kiro was used

- **Specs** (`.kiro/specs/cuckoo/`): requirements in EARS style, a design with the scheduling
  math, and a task list Kiro worked through one task at a time.
- **Steering** (`.kiro/steering/`): product voice (plain copy, "Next" and "Delay" buttons),
  tech rules (files under 200 lines, pure logic in `src/core`, every string through `t()`),
  and the folder map.
- **Hooks** (`.kiro/hooks/`): run the core tests when scheduling logic changes, keep every file
  under 200 lines, and keep the Chinese and English text in sync.

## Tech

Vue 3, TypeScript, Vite, vite-plugin-pwa, vue-draggable-plus. No backend, no login:
plans live in `localStorage`, uploaded sounds in IndexedDB. Alarms use the Web Audio API,
the Notification API (after you allow it), vibration, and Screen Wake Lock while a plan runs.

```bash
npm install
npm run dev        # http://127.0.0.1:5199
npm test           # scheduling logic tests
npm run build      # production build in dist/
npm run lines      # check every source file is under 200 lines
```

**Limit:** this is a web app. Keep the page open while a plan runs; closing the browser stops
the alarm.

## License

Code: MIT (see `LICENSE`). Sounds: see `SOUNDS.md`.
