<script setup lang="ts">
// Drag the knob around the dial to set minutes. One lap = 60 min; keep going for more.
import { computed, ref } from 'vue'
import { t } from '../i18n'

const props = withDefaults(defineProps<{ modelValue: number; emoji?: string; size?: number; max?: number }>(), {
  emoji: '⏱️',
  size: 280,
  max: 180,
})
const emit = defineEmits<{ 'update:modelValue': [v: number] }>()

const C = 150
const R = 118
const CIRC = 2 * Math.PI * R
const lap = computed(() => Math.floor((props.modelValue - 1) / 60))
const inLap = computed(() => props.modelValue - lap.value * 60) // 1..60
const angle = computed(() => (inLap.value / 60) * 360)
const knob = computed(() => {
  const a = (angle.value * Math.PI) / 180
  return { x: C + R * Math.sin(a), y: C - R * Math.cos(a) }
})
const ticks = Array.from({ length: 60 }, (_, i) => {
  const a = (i / 60) * 2 * Math.PI
  const big = i % 5 === 0
  const r1 = big ? 84 : 88
  return { x1: C + r1 * Math.sin(a), y1: C - r1 * Math.cos(a), x2: C + 94 * Math.sin(a), y2: C - 94 * Math.cos(a), big }
})
const labels = [0, 15, 30, 45].map((m) => {
  const a = (m / 60) * 2 * Math.PI
  return { m, x: C + 70 * Math.sin(a), y: C - 70 * Math.cos(a) + 5 }
})

const svg = ref<SVGSVGElement>()
const dragging = ref(false)
let lastMin = 0
let laps = 0

function minuteAt(e: PointerEvent): number {
  const box = svg.value!.getBoundingClientRect()
  const x = e.clientX - (box.left + box.width / 2)
  const y = e.clientY - (box.top + box.height / 2)
  const deg = (Math.atan2(x, -y) * 180) / Math.PI
  return Math.round((((deg + 360) % 360) / 360) * 60) % 60
}
function setFrom(e: PointerEvent) {
  const m = minuteAt(e)
  // Crossing 12 o'clock moves one lap up or down.
  if (lastMin > 45 && m < 15) laps++
  else if (lastMin < 15 && m > 45) laps--
  lastMin = m
  const v = Math.min(props.max, Math.max(1, laps * 60 + m))
  if (v === props.max || v === 1) laps = Math.floor(v / 60)
  if (v !== props.modelValue) emit('update:modelValue', v)
}
function down(e: PointerEvent) {
  dragging.value = true
  ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
  laps = lap.value
  lastMin = inLap.value % 60
  setFrom(e)
}
const move = (e: PointerEvent) => dragging.value && setFrom(e)
const up = () => (dragging.value = false)
function key(e: KeyboardEvent) {
  const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0
  if (!d) return
  e.preventDefault()
  emit('update:modelValue', Math.min(props.max, Math.max(1, props.modelValue + d)))
}
const hours = computed(() => Math.floor(props.modelValue / 60))
</script>

<template>
  <div class="dial" :style="{ maxWidth: size + 'px' }">
    <svg
      ref="svg"
      viewBox="0 0 300 300"
      role="slider"
      tabindex="0"
      :aria-valuenow="modelValue"
      aria-valuemin="1"
      :aria-valuemax="max"
      :class="{ dragging }"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="up"
      @keydown="key"
    >
      <circle :cx="C" :cy="C" :r="R" class="track" />
      <circle v-if="lap > 0" :cx="C" :cy="C" :r="R" class="lap" />
      <circle :cx="C" :cy="C" :r="R" class="arc" :stroke-dasharray="CIRC" :stroke-dashoffset="CIRC * (1 - angle / 360)" :transform="`rotate(-90 ${C} ${C})`" />
      <circle :cx="C" :cy="C" r="100" class="face" />
      <line v-for="(k, i) in ticks" :key="i" :x1="k.x1" :y1="k.y1" :x2="k.x2" :y2="k.y2" class="tick" :class="{ big: k.big }" />
      <text v-for="l in labels" :key="l.m" :x="l.x" :y="l.y" class="lbl">{{ l.m }}</text>
      <g class="knob">
        <circle :cx="knob.x" :cy="knob.y" r="22" class="knob-bg" />
        <text :x="knob.x" :y="knob.y + 7" class="knob-emoji">{{ emoji }}</text>
      </g>
    </svg>
    <div class="value num">
      <b>{{ modelValue }}</b>
      <span>{{ t('minutes') }}</span>
      <small v-if="hours">{{ hours }}h {{ modelValue % 60 }}m</small>
    </div>
  </div>
</template>

<style scoped src="./duration-dial.css"></style>
