// Built-in steps and the default template (decided 2026-12-01).
import type { Step, Template } from '../types'
import { uid } from './time'

export interface Preset {
  key: string
  emoji: string
  zh: string
  en: string
  minutes: number
  fixed?: boolean
}

export const PRESETS: Preset[] = [
  { key: 'wash', emoji: '🪥', zh: '梳洗', en: 'Wash up', minutes: 5 },
  { key: 'breakfast', emoji: '🍳', zh: '早餐', en: 'Breakfast', minutes: 10 },
  { key: 'toilet', emoji: '🚽', zh: '如厕', en: 'Bathroom', minutes: 10 },
  { key: 'dress', emoji: '👗', zh: '换装', en: 'Get dressed', minutes: 10 },
  { key: 'commute', emoji: '🚇', zh: '通勤', en: 'Commute', minutes: 30, fixed: true },
  { key: 'bag', emoji: '🎒', zh: '收拾包', en: 'Pack your bag', minutes: 5 },
  { key: 'makeup', emoji: '💄', zh: '化妆', en: 'Makeup', minutes: 15 },
  { key: 'dog', emoji: '🐕', zh: '遛狗', en: 'Walk the dog', minutes: 15 },
  { key: 'shower', emoji: '🚿', zh: '洗澡', en: 'Shower', minutes: 10 },
  { key: 'coffee', emoji: '☕', zh: '咖啡', en: 'Coffee', minutes: 5 },
  { key: 'plants', emoji: '🪴', zh: '浇花', en: 'Water the plants', minutes: 3 },
  { key: 'kids', emoji: '🧒', zh: '送娃', en: 'Get the kids ready', minutes: 15 },
]

export const DEFAULT_KEYS = ['wash', 'breakfast', 'toilet', 'dress', 'commute']

export function stepFromPreset(p: Preset, lang: 'zh' | 'en'): Step {
  return { id: uid(), name: lang === 'zh' ? p.zh : p.en, emoji: p.emoji, minutes: p.minutes, fixed: p.fixed }
}

export function defaultSteps(lang: 'zh' | 'en'): Step[] {
  return DEFAULT_KEYS.map((k) => stepFromPreset(PRESETS.find((p) => p.key === k)!, lang))
}

export function newTemplate(name: string, target: string, activity = '', steps: Step[] = []): Template {
  return { id: uid(), name, target, activity, steps }
}

/** A built-in step name in the other language becomes this language. Names the user typed stay. */
export function localStepName(name: string, lang: 'zh' | 'en'): string {
  const hit = PRESETS.find((p) => p.zh === name || p.en === name)
  return hit ? hit[lang] : name
}

const ROUTINE = { zh: '我的计划', en: 'My routine' }
const COPY = { zh: ' 副本', en: ' (copy)' }

/** "My routine" and "My routine (copy)" follow the language. Names the user typed stay. */
export function localRoutineName(name: string, lang: 'zh' | 'en'): string {
  for (const from of ['zh', 'en'] as const) {
    if (name === ROUTINE[from]) return ROUTINE[lang]
    if (name === ROUTINE[from] + COPY[from]) return ROUTINE[lang] + COPY[lang]
  }
  return name
}

/** A friendly emoji for a custom step name. */
export function guessEmoji(name: string): string {
  const n = name.toLowerCase()
  const hit = PRESETS.find((p) => n.includes(p.zh) || n.includes(p.en.toLowerCase()))
  return hit ? hit.emoji : '⏱️'
}
