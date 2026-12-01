// Template and step editing. Every change re-renders the backward schedule at once.
import type { Step, Template } from '../types'
import { state, active } from './state'
import { defaultSteps, newTemplate, guessEmoji } from '../core/presets'
import { uid } from '../core/time'

export function createFirst(target: string, activity: string) {
  const zh = state.settings.lang === 'zh'
  const t = newTemplate(zh ? '我的计划' : 'My routine', target, activity)
  state.templates.push(t)
  state.activeId = t.id
}

export function setTarget(hm: string) {
  const t = active()
  if (t) t.target = hm
}

export function setActivity(text: string) {
  const t = active()
  if (t) t.activity = text
}

export function useDefault() {
  const t = active()
  if (t) t.steps = defaultSteps(state.settings.lang)
}

export function addStep(step: Omit<Step, 'id'>) {
  const t = active()
  if (!t) return
  t.steps.push({ ...step, id: uid(), emoji: step.emoji || guessEmoji(step.name) })
}

export function updateStep(id: string, patch: Partial<Step>) {
  const s = active()?.steps.find((x) => x.id === id)
  if (s) Object.assign(s, patch)
}

/** Removes a step and returns a function that puts it back. */
export function removeStep(id: string): () => void {
  const t = active()
  if (!t) return () => {}
  const i = t.steps.findIndex((x) => x.id === id)
  if (i < 0) return () => {}
  const [gone] = t.steps.splice(i, 1)
  return () => t.steps.splice(Math.min(i, t.steps.length), 0, gone)
}

export function clearSteps(): () => void {
  const t = active()
  if (!t) return () => {}
  const old = t.steps
  t.steps = []
  return () => (t.steps = old)
}

export function setSteps(steps: Step[]) {
  const t = active()
  if (t) t.steps = steps
}

export function switchTemplate(id: string) {
  if (!state.run) state.activeId = id
}

export function duplicateTemplate(id: string) {
  const src = state.templates.find((t) => t.id === id)
  if (!src) return
  const zh = state.settings.lang === 'zh'
  const copy: Template = {
    ...JSON.parse(JSON.stringify(src)),
    id: uid(),
    name: src.name + (zh ? ' 副本' : ' (copy)'),
  }
  copy.steps.forEach((s: Step) => (s.id = uid()))
  state.templates.push(copy)
  state.activeId = copy.id
}

export function addTemplate(name: string) {
  const src = active()
  const t = newTemplate(name, src?.target ?? '08:30', '', [])
  state.templates.push(t)
  state.activeId = t.id
}

export function renameTemplate(id: string, name: string) {
  const t = state.templates.find((x) => x.id === id)
  if (t && name.trim()) t.name = name.trim()
}

export function deleteTemplate(id: string) {
  if (state.templates.length <= 1) return
  state.templates = state.templates.filter((t) => t.id !== id)
  if (state.activeId === id) state.activeId = state.templates[0].id
}
