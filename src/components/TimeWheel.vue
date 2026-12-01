<script setup lang="ts">
// Big scroll wheel for picking a time. Hours and minutes snap into the middle row.
import { onMounted, ref, watch, nextTick } from 'vue'
import { parseHM, toHM, pad } from '../core/time'

const props = defineProps<{ modelValue: string; disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const ROW = 60
const hours = Array.from({ length: 24 }, (_, i) => i)
const minutes = Array.from({ length: 60 }, (_, i) => i)
const hEl = ref<HTMLElement>()
const mEl = ref<HTMLElement>()
const h = ref(parseHM(props.modelValue).h)
const m = ref(parseHM(props.modelValue).m)

function scrollTo(el: HTMLElement | undefined, i: number, smooth = false) {
  el?.scrollTo({ top: i * ROW, behavior: smooth ? 'smooth' : 'auto' })
}

onMounted(() => {
  scrollTo(hEl.value, h.value)
  scrollTo(mEl.value, m.value)
})

watch(
  () => props.modelValue,
  async (v) => {
    const p = parseHM(v)
    if (p.h === h.value && p.m === m.value) return
    h.value = p.h
    m.value = p.m
    await nextTick()
    scrollTo(hEl.value, p.h, true)
    scrollTo(mEl.value, p.m, true)
  },
)

let timers: Record<string, number> = {}
function onScroll(which: 'h' | 'm') {
  const el = which === 'h' ? hEl.value : mEl.value
  if (!el) return
  const max = which === 'h' ? 23 : 59
  const i = Math.min(max, Math.max(0, Math.round(el.scrollTop / ROW)))
  if (which === 'h') h.value = i
  else m.value = i
  clearTimeout(timers[which])
  timers[which] = window.setTimeout(() => emit('update:modelValue', toHM(h.value, m.value)), 90)
}

function pick(which: 'h' | 'm', i: number) {
  scrollTo(which === 'h' ? hEl.value : mEl.value, i, true)
}
</script>

<template>
  <div class="wheel" :class="{ disabled }">
    <div class="band" />
    <div ref="hEl" class="col" @scroll.passive="onScroll('h')">
      <div class="pad" />
      <div v-for="i in hours" :key="i" class="cell num" :class="{ on: i === h }" @click="pick('h', i)">{{ pad(i) }}</div>
      <div class="pad" />
    </div>
    <div class="colon">:</div>
    <div ref="mEl" class="col" @scroll.passive="onScroll('m')">
      <div class="pad" />
      <div v-for="i in minutes" :key="i" class="cell num" :class="{ on: i === m }" @click="pick('m', i)">{{ pad(i) }}</div>
      <div class="pad" />
    </div>
  </div>
</template>

<style scoped>
.wheel {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300px;
  user-select: none;
  -webkit-mask-image: linear-gradient(180deg, transparent, #000 30%, #000 70%, transparent);
  mask-image: linear-gradient(180deg, transparent, #000 30%, #000 70%, transparent);
}
.disabled {
  pointer-events: none;
  opacity: 0.5;
}
.band {
  position: absolute;
  left: 8%;
  right: 8%;
  top: 120px;
  height: 60px;
  border-radius: 18px;
  background: rgba(255, 154, 60, 0.1);
  border: 1px solid rgba(255, 154, 60, 0.35);
  box-shadow: 0 0 40px rgba(255, 140, 50, 0.18);
}
.col {
  position: relative;
  height: 300px;
  width: 120px;
  overflow-y: scroll;
  scroll-snap-type: y mandatory;
  scrollbar-width: none;
  overscroll-behavior: contain;
}
.col::-webkit-scrollbar {
  display: none;
}
.pad {
  height: 120px;
}
.cell {
  height: 60px;
  display: grid;
  place-items: center;
  scroll-snap-align: center;
  font-size: 40px;
  font-weight: 600;
  color: var(--text-3);
  transition: color 0.2s, transform 0.2s;
  cursor: pointer;
}
.cell.on {
  color: var(--text);
  font-size: 54px;
  font-weight: 750;
}
.colon {
  font-size: 48px;
  font-weight: 700;
  color: var(--pumpkin);
  margin-top: -6px;
}
</style>
