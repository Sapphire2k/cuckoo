<script setup lang="ts">
// "What now": the current step with a big ring countdown, or the wait before the first step.
import { computed } from 'vue'
import CuckooBird from './CuckooBird.vue'
import type { RunStep } from '../types'
import type { Mood } from '../composables/useRunner'
import { clock, countdown, MIN } from '../core/time'
import { t } from '../i18n'

const props = defineProps<{ step: RunStep | null; waitingFor: RunStep | null; startAt: number; now: number; mood: Mood }>()

const length = computed(() => (props.step ? props.step.minutes * MIN : 1))
const left = computed(() => (props.step ? props.startAt + length.value - props.now : props.startAt - props.now))
const over = computed(() => left.value < 0 && !!props.step)
const frac = computed(() => (props.step ? Math.max(0, Math.min(1, left.value / length.value)) : 1))
const R = 118
const C = 2 * Math.PI * R
</script>

<template>
  <section class="now" :class="{ over }">
    <div class="ring">
      <svg viewBox="0 0 260 260" class="track">
        <circle cx="130" cy="130" :r="R" class="bg" />
        <circle cx="130" cy="130" :r="R" class="fg" :stroke-dasharray="C" :stroke-dashoffset="C * (1 - frac)" />
      </svg>
      <div class="inner">
        <CuckooBird :mood="mood" :size="104" :door="false" />
        <b class="num cd">{{ over ? '+' : '' }}{{ countdown(left) }}</b>
        <span class="dim">{{ step ? (over ? t('over') : t('left')) : t('waiting') }}</span>
      </div>
    </div>
    <div v-if="step" class="title">
      <span class="tag">{{ t('now') }}</span>
      <h2>{{ step.emoji }} {{ step.name }}</h2>
      <span class="dim num">{{ clock(startAt) }} – {{ clock(startAt + length) }}</span>
    </div>
    <div v-else-if="waitingFor" class="title">
      <h2>{{ t('firstUp', { n: waitingFor.emoji + ' ' + waitingFor.name, t: clock(startAt) }) }}</h2>
    </div>
  </section>
</template>

<style scoped>
.now {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.ring {
  position: relative;
  width: min(78vw, 290px);
  aspect-ratio: 1;
}
.track {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}
.bg {
  fill: rgba(255, 255, 255, 0.03);
  stroke: rgba(255, 255, 255, 0.08);
  stroke-width: 14;
}
.fg {
  fill: none;
  stroke: var(--pumpkin);
  stroke-width: 14;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.5s linear, stroke 0.3s;
  filter: drop-shadow(0 0 10px rgba(255, 140, 50, 0.6));
}
.over .fg {
  stroke: var(--late);
  filter: drop-shadow(0 0 12px rgba(255, 111, 142, 0.7));
}
.inner {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.cd {
  font-size: 52px;
  font-weight: 800;
  line-height: 1;
  margin-top: 4px;
}
.over .cd {
  color: var(--late);
}
.title {
  margin-top: 14px;
}
.tag {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--pumpkin-2);
  text-transform: uppercase;
}
h2 {
  margin: 4px 0;
  font-size: 30px;
}
</style>
