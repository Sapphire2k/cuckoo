<script setup lang="ts">
// One step in the plan, on one line: drag handle, time range, name, length. Tap to edit.
import { ref } from 'vue'
import type { Step } from '../types'
import { clock } from '../core/time'

defineProps<{ step: Step; start: number; end: number }>()
const emit = defineEmits<{ edit: []; remove: [] }>()

// Swipe left to delete; a plain tap opens the editor.
const dx = ref(0)
let x0 = 0
let moved = false
let tracking = false
function down(e: PointerEvent) {
  if ((e.target as HTMLElement).closest('.handle,.x')) return
  tracking = true
  moved = false
  x0 = e.clientX
}
function move(e: PointerEvent) {
  if (!tracking) return
  const d = e.clientX - x0
  if (Math.abs(d) > 6) moved = true
  dx.value = Math.min(0, d)
}
function up() {
  if (!tracking) return
  tracking = false
  if (dx.value < -110) emit('remove')
  else if (!moved) emit('edit')
  dx.value = 0
}
</script>

<template>
  <div class="wrap">
    <div class="bin">🗑</div>
    <div
      class="row"
      role="button"
      tabindex="0"
      :style="{ transform: `translateX(${dx}px)`, transition: dx ? 'none' : 'transform .25s' }"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="up"
      @keydown.enter="emit('edit')"
    >
      <span class="handle" aria-label="drag">⋮⋮</span>
      <span class="time num">
        <b>{{ clock(start) }}</b>
        <small>{{ clock(end) }}</small>
      </span>
      <span class="emoji">{{ step.emoji }}</span>
      <span class="name">{{ step.name }}</span>
      <svg v-if="step.fixed" class="lock" viewBox="0 0 16 16" aria-label="locked">
        <rect x="3" y="7" width="10" height="7" rx="2" />
        <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
      </svg>
      <span v-else />
      <span class="len num">{{ step.minutes }}<small>′</small></span>
      <button class="x" aria-label="delete" @click.stop="emit('remove')">×</button>
    </div>
  </div>
</template>

<style scoped>
.wrap {
  position: relative;
  margin-bottom: 8px;
  border-radius: 18px;
  overflow: hidden;
}
.bin {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 22px;
  background: rgba(255, 111, 142, 0.25);
  font-size: 20px;
}
.row {
  position: relative;
  display: grid;
  grid-template-columns: 14px 46px 24px minmax(0, 1fr) auto auto 26px;
  align-items: center;
  gap: 6px;
  min-height: 62px;
  padding: 0 4px 0 4px;
  background: #1d1233;
  border: 1px solid var(--line);
  border-radius: 18px;
  cursor: pointer;
  touch-action: pan-y;
  user-select: none;
}
.row:active {
  background: #24173f;
}
.handle {
  text-align: center;
  color: var(--text-3);
  cursor: grab;
  font-size: 13px;
  letter-spacing: -3px;
  touch-action: none;
}
.time {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1.15;
}
.time b {
  font-size: 16px;
  color: var(--pumpkin-2);
}
.time small {
  font-size: 12px;
  color: var(--text-3);
}
.emoji {
  font-size: 20px;
  text-align: center;
}
.name {
  font-size: 17px;
  font-weight: 650;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.lock {
  width: 14px;
  height: 14px;
  fill: none;
  stroke: var(--violet);
  stroke-width: 1.6;
}
.len {
  min-width: 46px;
  padding: 6px 8px;
  border-radius: 999px;
  background: rgba(255, 154, 60, 0.14);
  color: var(--pumpkin-2);
  text-align: center;
  font-size: 17px;
  font-weight: 750;
}
.len small {
  font-size: 13px;
  margin-left: 1px;
}
.x {
  width: 26px;
  height: 26px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--text-3);
  font-size: 20px;
  cursor: pointer;
}
</style>
