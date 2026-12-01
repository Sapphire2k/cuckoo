// Backward scheduling: from the target time, subtract each step to find its latest start.
import type { Step } from '../types'
import { MIN } from './time'

export interface Slot {
  step: Step
  start: number
  end: number
}

export const totalMinutes = (steps: Pick<Step, 'minutes'>[]) =>
  steps.reduce((sum, s) => sum + s.minutes, 0)

/** Latest start/end of every step so the last one ends exactly at `target`. */
export function backward(steps: Step[], target: number): Slot[] {
  const slots: Slot[] = []
  let end = target
  for (let i = steps.length - 1; i >= 0; i--) {
    const start = end - steps[i].minutes * MIN
    slots.unshift({ step: steps[i], start, end })
    end = start
  }
  return slots
}

export interface Shortfall {
  /** Minutes still available before the target. */
  available: number
  /** Minutes the plan needs. */
  needed: number
  /** Missing minutes (0 when the plan fits). */
  gap: number
  /** needed / available, capped for the progress bar. */
  ratio: number
}

/** Does the whole plan still fit between `now` and `target`? */
export function shortfall(steps: Step[], target: number, now: number): Shortfall {
  const available = Math.max(0, Math.floor((target - now) / MIN))
  const needed = totalMinutes(steps)
  const gap = Math.max(0, needed - available)
  const ratio = available <= 0 ? 9 : needed / available
  return { available, needed, gap, ratio }
}
