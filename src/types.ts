// Shared data shapes. Everything here is plain JSON so it can live in localStorage.

export interface Step {
  id: string
  name: string
  emoji: string
  /** Planned length in whole minutes (>= 1). */
  minutes: number
  /** Fixed steps (like the commute) are never offered for compression or skipping. */
  fixed?: boolean
  /** Sound id for this step's reminder; empty means "use the default sound". */
  sound?: string
}

export interface Template {
  id: string
  name: string
  /** Target arrival time, "HH:mm" (24h). */
  target: string
  /** Optional "what for" text, e.g. "上班". */
  activity: string
  steps: Step[]
}

/** One step inside a running plan. Durations may change while running. */
export interface RunStep extends Step {
  /** Length originally planned when the run started. */
  planned: number
  skipped?: boolean
  /** Epoch ms when the step really started / ended. */
  startedAt?: number
  endedAt?: number
  delays?: number
}

export interface Run {
  templateId: string
  /** Epoch ms of the locked target time. */
  target: number
  activity: string
  steps: RunStep[]
  /** -1 = waiting for the first step; steps.length = all done. */
  current: number
  startedAt: number
  /** Epoch ms until which the current alert is snoozed. */
  snoozeUntil?: number
  /** Epoch ms when the alert for `current` was dismissed (so it does not ring again). */
  ackedAt?: number
  finishedAt?: number
}

export type RepeatMode = 'off' | 'weekdays' | 'daily' | 'custom'

export interface Settings {
  lang: 'zh' | 'en'
  volume: number
  defaultSound: string
  delayMinutes: number
  /** How a delay is absorbed by the following steps. */
  spread: 'ratio' | 'even'
  repeat: RepeatMode
  /** 0 = Sunday ... 6 = Saturday, used when repeat = custom. */
  repeatDays: number[]
  notify: boolean
  demo: boolean
  /** Version of the built-in sound list this data was saved with. */
  soundsRev?: number
}

export interface AppState {
  version: 1
  templates: Template[]
  activeId: string
  settings: Settings
  run: Run | null
  /** "YYYY-MM-DD" of the last finished run, for repeat logic. */
  lastDoneDay?: string
  /** Demo mode clock offset in ms (fast-forward). */
  clockOffset: number
}
