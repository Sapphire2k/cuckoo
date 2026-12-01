<script setup lang="ts">
// The dial with − / + on each side (one minute per tap, hold to repeat).
// Used by both the step editor and "Add step", so they feel the same.
import DurationDial from './DurationDial.vue'

const props = withDefaults(defineProps<{ modelValue: number; emoji?: string; size?: number }>(), {
  emoji: '⏱️',
  size: 250,
})
const emit = defineEmits<{ 'update:modelValue': [v: number] }>()

const clamp = (v: number) => Math.min(180, Math.max(1, Math.round(v)))
let hold = 0
let repeat = 0
let value = 0
function press(d: 1 | -1) {
  value = clamp(props.modelValue + d)
  emit('update:modelValue', value)
  hold = window.setTimeout(() => {
    repeat = window.setInterval(() => {
      value = clamp(value + d)
      emit('update:modelValue', value)
    }, 110)
  }, 450)
}
function release() {
  clearTimeout(hold)
  clearInterval(repeat)
}
</script>

<template>
  <div class="stepper">
    <button
      class="nudge minus"
      aria-label="−1 min"
      :disabled="modelValue <= 1"
      @pointerdown.prevent="press(-1)"
      @pointerup="release"
      @pointerleave="release"
      @pointercancel="release"
      @keydown.enter.prevent="emit('update:modelValue', clamp(modelValue - 1))"
    />
    <DurationDial :model-value="modelValue" :emoji="emoji" :size="size" @update:model-value="emit('update:modelValue', $event)" />
    <button
      class="nudge plus"
      aria-label="+1 min"
      :disabled="modelValue >= 180"
      @pointerdown.prevent="press(1)"
      @pointerup="release"
      @pointerleave="release"
      @pointercancel="release"
      @keydown.enter.prevent="emit('update:modelValue', clamp(modelValue + 1))"
    />
  </div>
</template>

<style scoped>
.stepper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
.stepper :deep(.dial) {
  max-width: min(var(--dial, 250px), 36dvh) !important;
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
  -webkit-user-select: none;
  user-select: none;
}
.nudge:active {
  background: rgba(255, 154, 60, 0.25);
}
.nudge:disabled {
  opacity: 0.35;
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
</style>
