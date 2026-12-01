// Actions on the running plan. The math lives in core/; this file wires it to the state.
import { state, active, nowMs } from './state'
import { createRun, next } from '../core/run'
import * as adj from '../core/adjust'
import { dayKey, nextOccurrence, parseHM, MIN } from '../core/time'
import { repeatsOn } from '../core/repeat'

export function startRun(target?: number) {
  const t = active()
  if (!t || !t.steps.length) return
  const now = nowMs()
  state.run = createRun(t, target ?? nextOccurrence(t.target, now), now)
}

export function nextStep() {
  if (state.run) next(state.run, nowMs())
}

export function delayStep() {
  if (!state.run) return { absorbed: 0, stillLate: 0 }
  state.run.ackedAt = undefined
  return adj.delay(state.run, nowMs(), state.settings.delayMinutes, state.settings.spread)
}

export function compress(stepId: string, to: number) {
  if (state.run) adj.compressStep(state.run, stepId, to)
}

export function skip(stepId: string) {
  if (state.run) adj.skipStep(state.run, stepId)
}

export function catchUp() {
  return state.run ? adj.catchUp(state.run, nowMs(), state.settings.spread) : 0
}

/** Silence the alert that is ringing now; it will not ring again for the same moment. */
export function ack(alertAt: number) {
  if (state.run) state.run.ackedAt = alertAt
}

/** Leave the success page or stop a run. Marks today as handled for repeat. */
export function endRun() {
  state.lastDoneDay = dayKey(nowMs())
  state.run = null
  state.clockOffset = 0
}

/** Demo only: move the clock forward. */
export function fastForward(minutes: number) {
  state.clockOffset += minutes * MIN
}

/** Repeat: on a repeat day, prepare today's run by itself while there is still time. */
export function autoRepeat() {
  const s = state.settings
  const t = active()
  const now = nowMs()
  if (state.run || !t || !t.steps.length || s.repeat === 'off') return false
  if (state.lastDoneDay === dayKey(now) || !repeatsOn(s.repeat, s.repeatDays, now)) return false
  const { h, m } = parseHM(t.target)
  const d = new Date(now)
  d.setHours(h, m, 0, 0)
  if (d.getTime() <= now) return false
  startRun(d.getTime())
  return true
}
