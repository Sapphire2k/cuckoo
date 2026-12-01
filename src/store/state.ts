// The single app state, saved to localStorage on every change.
import { reactive, watch } from 'vue'
import type { AppState, Settings, Template } from '../types'
import { CUCKOO_ID, REMOVED } from '../audio/catalog'

const KEY = 'cuckoo:v1'
/** Bump when the built-in sound list changes in a way saved data must follow. */
const SOUNDS_REV = 2

export const defaultSettings = (): Settings => ({
  lang: 'en',
  volume: 0.8,
  defaultSound: CUCKOO_ID,
  soundsRev: SOUNDS_REV,
  delayMinutes: 5,
  spread: 'ratio',
  repeat: 'off',
  repeatDays: [1, 2, 3, 4, 5],
  notify: false,
  demo: new URLSearchParams(location.search).has('demo'),
})

const fresh = (): AppState => ({
  version: 1,
  templates: [],
  activeId: '',
  settings: defaultSettings(),
  run: null,
  clockOffset: 0,
})

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return fresh()
    const data = JSON.parse(raw) as AppState
    return migrateSounds({ ...fresh(), ...data, settings: { ...defaultSettings(), ...data.settings, soundsRev: data.settings?.soundsRev ?? 1 } })
  } catch {
    return fresh()
  }
}

/** v2 sounds: the cuckoo call is the new default, and removed sounds are dropped. */
function migrateSounds(s: AppState): AppState {
  if ((s.settings.soundsRev ?? 1) < 2) s.settings.defaultSound = CUCKOO_ID
  if (REMOVED.includes(s.settings.defaultSound)) s.settings.defaultSound = CUCKOO_ID
  for (const t of s.templates) for (const st of t.steps) if (st.sound && REMOVED.includes(st.sound)) delete st.sound
  s.settings.soundsRev = SOUNDS_REV
  return s
}

export const state = reactive<AppState>(load())

if (new URLSearchParams(location.search).has('demo')) state.settings.demo = true

watch(
  () => state,
  (v) => localStorage.setItem(KEY, JSON.stringify(v)),
  { deep: true },
)

/** The template being edited and shown. */
export function active(): Template | undefined {
  return state.templates.find((t) => t.id === state.activeId) ?? state.templates[0]
}

/** Current time, shifted by the demo fast-forward offset. */
export const nowMs = () => Date.now() + state.clockOffset

/** Wipe everything (used by "reset all" after a confirm). */
export function resetAll() {
  Object.assign(state, fresh())
}
