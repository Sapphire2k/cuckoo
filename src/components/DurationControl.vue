<script setup lang="ts">
// Minutes without typing: big - / + buttons (hold to repeat) and an optional slider.
import { ref } from 'vue'
import { t } from '../i18n'

const props = withDefaults(defineProps<{ modelValue: number; slider?: boolean; min?: number; max?: number }>(), {
  slider: false,
  min: 1,
  max: 120,
})
const emit = defineEmits<{ 'update:modelValue': [v: number] }>()
const open = ref(props.slider)

const clamp = (v: number) => Math.min(props.max, Math.max(props.min, Math.round(v)))
const set = (v: number) => emit('update:modelValue', clamp(v))

let hold = 0
let repeat = 0
let current = 0
function press(dir: 1 | -1) {
  current = props.modelValue + dir
  set(current)
  hold = window.setTimeout(() => {
    repeat = window.setInterval(() => {
      current = clamp(current + dir * (current >= 10 ? 5 : 1))
      set(current)
    }, 140)
  }, 420)
}
function release() {
  clearTimeout(hold)
  clearInterval(repeat)
}
</script>

<template>
  <div class="dur">
    <div class="row">
      <button class="step" aria-label="-" :disabled="modelValue <= min" @pointerdown.prevent="press(-1)" @pointerup="release" @pointerleave="release">−</button>
      <button class="value num" @click="open = !open">
        <b>{{ modelValue }}</b><small>{{ t('minutes') }}</small>
      </button>
      <button class="step" aria-label="+" :disabled="modelValue >= max" @pointerdown.prevent="press(1)" @pointerup="release" @pointerleave="release">+</button>
    </div>
    <input v-if="open" type="range" :min="min" :max="max" :value="modelValue" @input="set(+($event.target as HTMLInputElement).value)" />
  </div>
</template>

<style scoped>
.dur {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.step {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: var(--card-2);
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  touch-action: manipulation;
}
.step:active {
  background: rgba(255, 154, 60, 0.25);
}
.step:disabled {
  opacity: 0.35;
}
.value {
  min-width: 56px;
  border: none;
  background: none;
  cursor: pointer;
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 3px;
}
.value b {
  font-size: 22px;
}
.value small {
  font-size: 13px;
  color: var(--text-3);
}
</style>
