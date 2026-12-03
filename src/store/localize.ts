// When the language changes, built-in names (default steps, "My routine") follow it.
// Names the user typed are left alone.
import { watch } from 'vue'
import { state } from './state'
import { localRoutineName, localStepName } from '../core/presets'

export function localizeNames(lang: 'zh' | 'en') {
  for (const t of state.templates) {
    const name = localRoutineName(t.name, lang)
    if (name !== t.name) t.name = name
    for (const s of t.steps) {
      const n = localStepName(s.name, lang)
      if (n !== s.name) s.name = n
    }
  }
  for (const s of state.run?.steps ?? []) {
    const n = localStepName(s.name, lang)
    if (n !== s.name) s.name = n
  }
}

watch(() => state.settings.lang, localizeNames, { immediate: true })
