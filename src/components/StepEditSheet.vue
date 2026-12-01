<script setup lang="ts">
// Edit one step: name, minutes on the dial (or a quick pick), lock, delete.
import { computed } from 'vue'
import BottomSheet from './BottomSheet.vue'
import DurationDial from './DurationDial.vue'
import { active } from '../store/state'
import { updateStep, removeStep } from '../store/templates'
import { toast } from '../composables/useUi'
import { t } from '../i18n'

const props = defineProps<{ id: string }>()
const emit = defineEmits<{ close: [] }>()

const step = computed(() => active()?.steps.find((s) => s.id === props.id))
const QUICK = [5, 10, 15, 20, 30, 45]

const minutes = computed({
  get: () => step.value?.minutes ?? 10,
  set: (v: number) => step.value && updateStep(step.value.id, { minutes: v }),
})
function rename(e: Event) {
  const v = (e.target as HTMLInputElement).value.trim()
  if (v && step.value) updateStep(step.value.id, { name: v })
}
function nudge(d: number) {
  minutes.value = Math.min(180, Math.max(1, minutes.value + d))
}
function remove() {
  if (!step.value) return
  const name = step.value.name
  const undo = removeStep(step.value.id)
  emit('close')
  toast(t('deleted', { n: name }), undo)
}
</script>

<template>
  <BottomSheet :open="!!step" @close="emit('close')">
    <template v-if="step">
      <div class="name">
        <span class="emoji">{{ step.emoji }}</span>
        <input class="field" :value="step.name" maxlength="16" :aria-label="t('stepName')" @change="rename" @keydown.enter="($event.target as HTMLInputElement).blur()" />
      </div>

      <div class="dial-row">
        <button class="nudge minus" aria-label="−1 min" @click="nudge(-1)" />
        <DurationDial v-model="minutes" :emoji="step.emoji" :size="250" />
        <button class="nudge plus" aria-label="+1 min" @click="nudge(1)" />
      </div>
      <p class="hint">{{ t('dialHint') }}</p>

      <div class="quick">
        <button v-for="q in QUICK" :key="q" class="chip" :class="{ on: minutes === q }" @click="minutes = q">{{ q }}′</button>
      </div>

      <label class="lock card">
        <span>
          <b>{{ t('fixed') }}</b>
          <small>{{ t('fixedHint') }}</small>
        </span>
        <input type="checkbox" class="switch" :checked="!!step.fixed" @change="updateStep(step.id, { fixed: ($event.target as HTMLInputElement).checked })" />
      </label>

      <div class="actions">
        <button class="btn ghost danger" @click="remove">{{ t('remove') }}</button>
        <button class="btn primary" @click="emit('close')">{{ t('done') }}</button>
      </div>
    </template>
  </BottomSheet>
</template>

<style scoped>
.name {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 4px 0 8px;
}
.emoji {
  font-size: 34px;
}
.name .field {
  flex: 1;
  font-size: 22px;
  font-weight: 700;
}
.dial-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
/* − and + drawn as bars, so they sit exactly in the middle on every font. */
.nudge {
  position: relative;
  flex: 0 0 auto;
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: var(--card-2);
  cursor: pointer;
  touch-action: manipulation;
}
.nudge:active {
  background: rgba(255, 154, 60, 0.25);
}
.nudge::before,
.plus::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 16px;
  height: 2.5px;
  border-radius: 2px;
  background: var(--text);
  transform: translate(-50%, -50%);
}
.plus::after {
  transform: translate(-50%, -50%) rotate(90deg);
}
.hint {
  margin: 0 0 14px;
  text-align: center;
  font-size: 13px;
  color: var(--text-3);
}
.quick {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 6px;
}
.quick .chip {
  justify-content: center;
  padding: 10px 0;
  touch-action: manipulation;
}
.lock {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
  padding: 14px 16px;
  cursor: pointer;
}
.lock span {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.lock small {
  color: var(--text-3);
  font-size: 13px;
}
/* Always visible at the bottom of the sheet, even on short screens. */
.actions {
  position: sticky;
  bottom: -6px;
  z-index: 2;
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 10px;
  margin-top: 14px;
  padding: 10px 0 6px;
  background: #190e2c;
}
.dial-row :deep(.dial) {
  max-width: min(250px, 36dvh) !important;
}
</style>
