# Design: Cuckoo

## Data
`Template { id, name, target "HH:mm", activity, steps[] }`,
`Step { id, name, emoji, minutes, fixed?, sound? }`.
A running plan copies the template: `Run { target (epoch ms), steps: RunStep[], current }`,
where `RunStep` adds `planned`, `startedAt`, `endedAt`, `skipped`, `delays`.
`current = -1` means waiting for the first step; `current = steps.length` means done.

## Backward schedule (core/schedule.ts)
Walk the steps from last to first: `end = target; start = end - minutes`.

## Projection (core/run.ts)
- Waiting: cursor = max(now, latest start of step 1, snooze).
- Running: the current step ends at max(now, startedAt + minutes); later steps follow.
- `late = round(arrival - target)` in minutes; `alertAt` = end of the current step
  (or the first latest start while waiting). The alarm rings when `now >= alertAt`.

## Getting back on time (core/adjust.ts)
- A step can be squeezed to half its planned length (at least 1 minute). Fixed steps
  (the commute) are never squeezed or skipped.
- `absorb(steps, need, spread)` removes one minute at a time: "ratio" keeps every step at the
  same share of its plan, "even" cuts each step by the same amount.
- Delay adds N minutes to the current step, then absorbs only the lateness it causes.

## Screens
Onboard -> Plan (hero time card, shortfall bar, step list, add sheet) -> Run (ring countdown,
next card, late panel, timeline, alarm overlay) -> Success (confetti, stats).
Settings is a separate sheet: templates, repeat, sounds, reminder style, language, demo mode.

## Background limits
Web pages cannot ring once the browser is closed. While a plan runs the app keeps the screen
awake (Wake Lock), re-checks the clock when the page becomes visible, and sends a system
notification at each alarm. Demo mode adds a fast-forward bar for the video.
