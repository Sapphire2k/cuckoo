<script setup lang="ts">
// One step in the plan: time range, name (tap to rename), minutes, swipe left or × to delete.
import { ref, nextTick } from 'vue'
import type { Step } from '../types'
import DurationControl from './DurationControl.vue'
import { clock } from '../core/time'
import { t } from '../i18n'

const props = defineProps<{ step: Step; start: number; end: number; index: number }>()
const emit = defineEmits<{ update: [patch: Partial<Step>]; remove: [] }>()

const editing = ref(false)
const draft = ref('')
const input = ref<HTMLInputElement>()

async function rename() {
  draft.value = props.step.name
  editing.value = true
  await nextTick()
  input.value?.select()
}
function save() {
  if (draft.value.trim()) emit('update', { name: draft.value.trim() })
  editing.value = false
}

// Swipe left to delete.
const dx = ref(0)
let x0 = 0
let tracking = false
function down(e: PointerEvent) {
  if ((e.target as HTMLElement).closest('button,input,.handle')) return
  tracking = true
  x0 = e.clientX
}
function move(e: PointerEvent) {
  if (tracking) dx.value = Math.min(0, e.clientX - x0)
}
function up() {
  if (!tracking) return
  tracking = false
  if (dx.value < -110) emit('remove')
  dx.value = 0
}
</script>

<template>
  <div class="wrap">
    <div class="bin">🗑</div>
    <div
      class="row"
      :style="{ transform: `translateX(${dx}px)`, transition: dx ? 'none' : 'transform .25s' }"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="up"
    >
      <div class="handle" aria-label="drag">⋮⋮</div>
      <div class="time num">
        <b>{{ clock(start) }}</b>
        <span>{{ clock(end) }}</span>
      </div>
      <div class="main">
        <div class="name">
          <span class="emoji">{{ step.emoji }}</span>
          <input v-if="editing" ref="input" v-model="draft" class="field mini" maxlength="16" @blur="save" @keydown.enter="save" />
          <button v-else class="label" @click="rename">{{ step.name }}</button>
          <button class="fixed" :class="{ on: step.fixed }" :title="t('fixedHint')" @click="emit('update', { fixed: !step.fixed })">
            {{ step.fixed ? '🔒' : '🔓' }}
          </button>
        </div>
        <DurationControl :model-value="step.minutes" @update:model-value="emit('update', { minutes: $event })" />
      </div>
      <button class="x" aria-label="delete" @click="emit('remove')">×</button>
    </div>
  </div>
</template>

<style scoped>
.wrap {
  position: relative;
  margin-bottom: 10px;
  border-radius: var(--radius);
  overflow: hidden;
}
.bin {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 24px;
  background: rgba(255, 111, 142, 0.25);
  font-size: 22px;
}
.row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 8px 8px 4px;
  background: #1d1233;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  touch-action: pan-y;
}
.handle {
  padding: 8px 4px;
  color: var(--text-3);
  cursor: grab;
  font-size: 14px;
  letter-spacing: -3px;
  touch-action: none;
}
.time {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 52px;
}
.time b {
  font-size: 20px;
  color: var(--pumpkin-2);
}
.time span {
  font-size: 13px;
  color: var(--text-3);
}
.main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 10px;
}
.name {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.emoji {
  font-size: 22px;
}
.label {
  border: none;
  background: none;
  font-size: 18px;
  font-weight: 650;
  padding: 4px 2px;
  cursor: text;
  text-align: left;
}
.mini {
  min-height: 38px;
  width: 120px;
  font-size: 16px;
}
.fixed {
  border: none;
  background: none;
  opacity: 0.35;
  cursor: pointer;
  font-size: 14px;
}
.fixed.on {
  opacity: 0.9;
}
.x {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: var(--text-3);
  font-size: 22px;
  cursor: pointer;
}
</style>
