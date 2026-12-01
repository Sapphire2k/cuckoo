// Repeat rules: should today's plan be prepared automatically?
import type { RepeatMode } from '../types'

export const WEEKDAYS = [1, 2, 3, 4, 5]

export function repeatDays(mode: RepeatMode, custom: number[]): number[] {
  if (mode === 'weekdays') return WEEKDAYS
  if (mode === 'daily') return [0, 1, 2, 3, 4, 5, 6]
  if (mode === 'custom') return custom
  return []
}

export function repeatsOn(mode: RepeatMode, custom: number[], ms: number): boolean {
  return repeatDays(mode, custom).includes(new Date(ms).getDay())
}
