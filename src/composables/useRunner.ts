// Watches the running plan: rings the alarm at the right moment and works out the mood.
import { computed, watch } from 'vue'
import { state } from '../store/state'
import { project, latestStarts, finishKind } from '../core/run'
import { useNow } from './useNow'
import { ring, stop, playSuccess } from '../audio/player'
import { notify, buzz, keepAwake } from '../platform/notify'
import { t, mins } from '../i18n'

export type Mood = 'sleepy' | 'calm' | 'gentle' | 'urgent' | 'happy'

const now = useNow()

export const projection = computed(() => (state.run ? project(state.run, now.value) : null))
export const latest = computed(() => (state.run ? latestStarts(state.run) : []))
export const finished = computed(() => !!state.run && state.run.current >= state.run.steps.length)

/** The step the alert is about: the first step while waiting, otherwise the one after the current. */
export const alertStep = computed(() => {
  const r = state.run
  if (!r) return null
  if (r.current < 0) return r.steps.find((s) => !s.skipped) ?? null
  return r.steps.slice(r.current + 1).find((s) => !s.skipped) ?? null
})

export const ringing = computed(() => {
  const r = state.run
  const p = projection.value
  if (!r || !p || finished.value) return false
  return now.value >= p.alertAt && r.ackedAt !== p.alertAt
})

export const mood = computed<Mood>(() => {
  const p = projection.value
  if (!state.run || !p) return 'calm'
  if (finished.value) return 'happy'
  if (p.overtime > 0 || p.late > 0) return 'urgent'
  if (ringing.value) return 'gentle'
  return state.run.current < 0 ? 'sleepy' : 'calm'
})

function soundFor(stepSound?: string) {
  return stepSound || state.settings.defaultSound
}

let wired = false

/** Call once from the app root. */
export function useRunner() {
  if (wired) return
  wired = true
  watch(ringing, (on) => {
    if (!on) return stop()
    const s = alertStep.value
    const cur = state.run?.steps[state.run.current]
    ring(soundFor(s?.sound ?? cur?.sound), state.settings.volume)
    buzz()
    const title = s ? t('timeFor', { n: s.name }) : t('lastStep')
    const late = projection.value?.late ?? 0
    notify(`Cuckoo · ${title}`, late ? t('late', { m: late }) : t('untilTarget') + ' ' + mins((state.run!.target - now.value) / 60000))
  })
  watch(finished, (done) => {
    if (!done) return
    stop(0.1)
    const r = state.run!
    const diff = Math.round(((r.finishedAt ?? Date.now()) - r.target) / 60000)
    // Cheer only when you made it; a late finish ends quietly.
    if (finishKind(diff) !== 'late') playSuccess(state.settings.volume)
  })
  watch(
    () => !!state.run && !finished.value,
    (on) => keepAwake(on),
    { immediate: true },
  )
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state.run && !finished.value) keepAwake(true)
  })
}
