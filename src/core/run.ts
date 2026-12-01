// The running plan: who is on now, when the next alert rings, how late we will be.
import type { Run, RunStep, Template } from '../types'
import { MIN } from './time'

export const live = (s: RunStep) => !s.skipped

/** Minutes of the steps from index `from` on that will still happen. */
export const restMinutes = (run: Run, from: number) =>
  run.steps.slice(Math.max(0, from)).filter(live).reduce((a, s) => a + s.minutes, 0)

/** Latest start of the first step so everything ends exactly at the target. */
export const firstLatestStart = (run: Run) => run.target - restMinutes(run, 0) * MIN

export function createRun(t: Template, target: number, now: number): Run {
  const steps: RunStep[] = t.steps.map((s) => ({ ...s, planned: s.minutes }))
  const run: Run = { templateId: t.id, target, activity: t.activity, steps, current: -1, startedAt: now }
  // Already past the latest start: begin the first step right away.
  if (steps.length && now >= firstLatestStart(run)) startStep(run, 0, now)
  return run
}

export function startStep(run: Run, index: number, now: number) {
  let i = index
  while (i < run.steps.length && run.steps[i].skipped) i++
  run.current = i
  run.snoozeUntil = undefined
  if (i < run.steps.length) run.steps[i].startedAt = now
  else run.finishedAt = now
}

/** Finish the current step (or the waiting phase) and move on. */
export function next(run: Run, now: number) {
  const cur = run.steps[run.current]
  if (cur) cur.endedAt = now
  startStep(run, run.current + 1, now)
}

export interface Projection {
  /** Projected start/end for every step (done steps use real times). */
  times: { start: number; end: number }[]
  arrival: number
  /** Whole minutes late (0 when on time or early). */
  late: number
  /** Minutes ahead of plan when early. */
  early: number
  /** When the alert for the current state rings. */
  alertAt: number
  /** Ms the current step has run past its length (0 if not over). */
  overtime: number
}

export function project(run: Run, now: number): Projection {
  const times: { start: number; end: number }[] = []
  let cursor: number
  if (run.current < 0) {
    cursor = Math.max(now, firstLatestStart(run), run.snoozeUntil ?? 0)
  } else cursor = now
  let overtime = 0
  run.steps.forEach((s, i) => {
    if (i < run.current || (s.skipped && i !== run.current)) {
      const at = s.startedAt ?? s.endedAt ?? cursor
      times.push({ start: at, end: s.endedAt ?? at })
      return
    }
    if (i === run.current) {
      const start = s.startedAt ?? now
      const end = Math.max(now, start + s.minutes * MIN)
      overtime = Math.max(0, now - (start + s.minutes * MIN))
      times.push({ start, end })
      cursor = end
      return
    }
    times.push({ start: cursor, end: cursor + s.minutes * MIN })
    cursor += s.minutes * MIN
  })
  const arrival = run.current >= run.steps.length ? run.finishedAt ?? now : cursor
  const diff = (arrival - run.target) / MIN
  const cur = run.steps[run.current]
  const alertAt =
    run.current < 0
      ? Math.max(firstLatestStart(run), run.snoozeUntil ?? 0)
      : cur
        ? (cur.startedAt ?? now) + cur.minutes * MIN
        : Infinity
  return {
    times,
    arrival,
    late: diff > 0.5 ? Math.round(diff) : 0,
    early: diff < -0.5 ? Math.round(-diff) : 0,
    alertAt,
    overtime,
  }
}

/**
 * How the routine ended, from minutes past the target (negative = early).
 * Up to 2 minutes early still counts as "on time": the goal is to arrive just in time.
 */
export function finishKind(diffMin: number): 'late' | 'onTime' | 'early' {
  if (diffMin > 0) return 'late'
  return diffMin < -2 ? 'early' : 'onTime'
}

/** Latest start of each remaining step, counted back from the target. */
export function latestStarts(run: Run): (number | null)[] {
  const out: (number | null)[] = run.steps.map(() => null)
  let end = run.target
  for (let i = run.steps.length - 1; i > run.current; i--) {
    const s = run.steps[i]
    if (s.skipped) continue
    end -= s.minutes * MIN
    out[i] = end
  }
  return out
}
