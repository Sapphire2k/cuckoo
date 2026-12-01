// The single app state, saved to localStorage on every change.
import { reactive, watch } from 'vue'
import type { AppState, Settings, Template } from '../types'

const KEY = 'cuckoo:v1'

export const defaultSettings = (): Settings => ({
  lang: navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en',
  volume: 0.8,
  defaultSound: 'relaxing-bell-chime',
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
    return { ...fresh(), ...data, settings: { ...defaultSettings(), ...data.settings } }
  } catch {
    return fresh()
  }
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
