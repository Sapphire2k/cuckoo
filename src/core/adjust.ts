// Ways to get back on time: delay with spreading, compress a step, skip a step, auto catch-up.
import type { Run, RunStep } from '../types'
import { MIN } from './time'
import { project } from './run'

/** A step can be squeezed down to half of what was planned, never below 1 minute. */
export const floorOf = (s: RunStep) => Math.max(1, Math.ceil(s.planned * 0.5))

/** Steps after the current one that may still be compressed or skipped. */
export const flexible = (run: Run) =>
  run.steps.filter((s, i) => i > run.current && !s.skipped && !s.fixed)

/**
 * Take `need` whole minutes out of `steps`, one minute at a time.
 * ratio: keep every step at the same share of its plan. even: cut each by the same amount.
 * Returns the minutes that could not be absorbed.
 */
export function absorb(steps: RunStep[], need: number, spread: 'ratio' | 'even'): number {
  let left = Math.max(0, Math.round(need))
  while (left > 0) {
    const room = steps.filter((s) => s.minutes > floorOf(s))
    if (!room.length) break
    const score = (s: RunStep) =>
      spread === 'ratio' ? s.minutes / s.planned : -(s.planned - s.minutes)
    room.sort((a, b) => score(b) - score(a) || b.minutes - a.minutes)
    room[0].minutes -= 1
    left -= 1
  }
  return left
}

/**
 * Delay the current alert by `minutes`. The current step gets longer (or the first
 * step starts later), and the following steps absorb any lateness this causes.
 */
export function delay(run: Run, now: number, minutes: number, spread: 'ratio' | 'even') {
  const cur = run.steps[run.current]
  if (run.current < 0) run.snoozeUntil = now + minutes * MIN
  else if (cur) {
    const end = (cur.startedAt ?? now) + cur.minutes * MIN
    // If already overrunning, the delay is counted from now.
    const base = Math.max(end, now)
    cur.minutes = Math.ceil((base + minutes * MIN - (cur.startedAt ?? now)) / MIN)
    cur.delays = (cur.delays ?? 0) + 1
  }
  const late = project(run, now).late
  const pool = run.current < 0 ? run.steps.filter((s) => !s.skipped && !s.fixed) : flexible(run)
  const stillLate = absorb(pool, late, spread)
  return { absorbed: late - stillLate, stillLate }
}

export interface Suggestion {
  kind: 'compress' | 'skip'
  stepId: string
  name: string
  emoji: string
  from: number
  to: number
  saves: number
}

/** Single-step fixes, best first. Compressions before skips. */
export function suggestions(run: Run): Suggestion[] {
  const out: Suggestion[] = []
  for (const s of flexible(run)) {
    const to = floorOf(s)
    if (s.minutes > to)
      out.push({ kind: 'compress', stepId: s.id, name: s.name, emoji: s.emoji, from: s.minutes, to, saves: s.minutes - to })
    out.push({ kind: 'skip', stepId: s.id, name: s.name, emoji: s.emoji, from: s.minutes, to: 0, saves: s.minutes })
  }
  return out.sort((a, b) => (a.kind === b.kind ? b.saves - a.saves : a.kind === 'compress' ? -1 : 1))
}

export function compressStep(run: Run, stepId: string, to: number) {
  const s = run.steps.find((x) => x.id === stepId)
  if (s) s.minutes = Math.max(floorOf(s), Math.round(to))
}

export function skipStep(run: Run, stepId: string) {
  const s = run.steps.find((x) => x.id === stepId)
  if (s) s.skipped = true
}

/** Cut only as much as needed, spread across every flexible step. Returns minutes still late. */
export function catchUp(run: Run, now: number, spread: 'ratio' | 'even'): number {
  const late = project(run, now).late
  return absorb(flexible(run), late, spread)
}

/** How a compress/skip suggestion would change lateness. */
export const lateAfter = (late: number, s: Suggestion) => Math.max(0, late - s.saves)
