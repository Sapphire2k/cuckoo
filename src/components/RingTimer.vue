<script setup lang="ts">
// Circular progress: the arc shrinks as time runs out. Past zero, a red arc grows for the overrun.
import { computed } from 'vue'

const props = defineProps<{
  /** Share of time still left, 1 -> 0. */
  frac: number
  /** Overrun as a share of the step length (0 when not over). */
  overFrac: number
}>()

const CX = 160
const R = 128
const C = 2 * Math.PI * R
const over = computed(() => props.overFrac > 0)
// While over, a red arc grows; it stays full once the overrun equals the step length.
const shown = computed(() => (over.value ? Math.min(1, props.overFrac) : Math.max(0, Math.min(1, props.frac))))
// The knob sits at 12 o'clock and is rotated, so it always travels along the ring.
const knobStyle = computed(() => ({ transform: `rotate(${shown.value * 360}deg)`, transformOrigin: `${CX}px ${CX}px` }))
const ticks = Array.from({ length: 60 }, (_, i) => {
  const a = (i / 60) * 2 * Math.PI
  const big = i % 5 === 0
  const r1 = 146
  const r2 = big ? 156 : 151
  return {
    x1: CX + r1 * Math.sin(a),
    y1: CX - r1 * Math.cos(a),
    x2: CX + r2 * Math.sin(a),
    y2: CX - r2 * Math.cos(a),
    big,
  }
})
</script>

<template>
  <div class="ring" :class="{ over }">
    <svg viewBox="0 0 320 320" aria-hidden="true">
      <defs>
        <linearGradient id="arcGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffd59a" />
          <stop offset="1" stop-color="#ff8a3d" />
        </linearGradient>
        <linearGradient id="arcRed" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffa3b6" />
          <stop offset="1" stop-color="#ff4f78" />
        </linearGradient>
        <radialGradient id="face" cx="50%" cy="40%" r="60%">
          <stop offset="0" stop-color="#2a1a48" />
          <stop offset="1" stop-color="#140b26" />
        </radialGradient>
      </defs>
      <line
        v-for="(k, i) in ticks"
        :key="i"
        :x1="k.x1"
        :y1="k.y1"
        :x2="k.x2"
        :y2="k.y2"
        class="tick"
        :class="{ big: k.big }"
      />
      <circle :cx="CX" :cy="CX" r="118" fill="url(#face)" />
      <circle :cx="CX" :cy="CX" :r="R" class="track" />
      <circle
        :cx="CX"
        :cy="CX"
        :r="R"
        class="arc"
        :stroke="over ? 'url(#arcRed)' : 'url(#arcGold)'"
        :stroke-dasharray="C"
        :stroke-dashoffset="C * (1 - shown)"
        :transform="`rotate(-90 ${CX} ${CX})`"
      />
      <g class="knob-g" :style="knobStyle">
        <circle :cx="CX" :cy="CX - R" r="11" class="knob" />
        <circle :cx="CX" :cy="CX - R" r="4.5" class="knob-dot" />
      </g>
    </svg>
    <div class="center"><slot /></div>
  </div>
</template>

<style scoped>
.ring {
  position: relative;
  width: min(76vw, 300px);
  aspect-ratio: 1;
}
svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}
.tick {
  stroke: rgba(255, 255, 255, 0.14);
  stroke-width: 1.5;
  stroke-linecap: round;
}
.tick.big {
  stroke: rgba(255, 210, 160, 0.4);
  stroke-width: 2.5;
}
.track {
  fill: none;
  stroke: rgba(255, 255, 255, 0.07);
  stroke-width: 16;
}
.arc {
  fill: none;
  stroke-width: 16;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.6s linear;
  filter: drop-shadow(0 0 10px rgba(255, 140, 50, 0.55));
}
.over .arc {
  filter: drop-shadow(0 0 12px rgba(255, 79, 120, 0.7));
}
.knob {
  fill: #fff4e4;
  filter: drop-shadow(0 0 8px rgba(255, 170, 90, 0.9));
}
.knob-g {
  transition: transform 0.6s linear;
}
.over .knob {
  fill: #ffe1e8;
  filter: drop-shadow(0 0 8px rgba(255, 79, 120, 0.9));
}
.knob-dot {
  fill: #ff8a3d;
}
.over .knob-dot {
  fill: #ff4f78;
}
.center {
  position: absolute;
  inset: 14%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}
</style>
