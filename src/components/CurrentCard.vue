<script setup lang="ts">
// "What now": the bird on top, the step inside a ring that empties as time runs out,
// and a row of dots showing where you are in the routine.
// While a step runs, the ring takes the same taps as the alarm: once = Delay, twice = Next.
import { computed } from 'vue'
import CuckooBird from './CuckooBird.vue'
import RingTimer from './RingTimer.vue'
import type { RunStep } from '../types'
import type { Mood } from '../composables/useRunner'
import { clock, countdown, MIN } from '../core/time'
import { tapCounter } from '../platform/gestures'
import { t } from '../i18n'

const props = defineProps<{
  steps: RunStep[]
  current: number
  /** Start of the current step, or when the first step is due while waiting. */
  startAt: number
  /** When the routine was started (for the waiting ring). */
  runStart: number
  now: number
  mood: Mood
}>()

const step = computed(() => props.steps[props.current] ?? null)
const first = computed(() => props.steps.find((s) => !s.skipped) ?? null)
const shown = computed(() => step.value ?? first.value)
const length = computed(() => (step.value ? step.value.minutes * MIN : Math.max(MIN, props.startAt - props.runStart)))
const endAt = computed(() => (step.value ? props.startAt + length.value : props.startAt))
const left = computed(() => endAt.value - props.now)
const over = computed(() => !!step.value && left.value < 0)
const frac = computed(() => left.value / length.value)
const overFrac = computed(() => (over.value ? -left.value / length.value : 0))
const live = computed(() => props.steps.filter((s) => !s.skipped))
const cdText = computed(() => (over.value ? '+' : '') + countdown(left.value))
const cdSize = computed(() => (cdText.value.length <= 5 ? 'l' : cdText.value.length <= 6 ? 'm' : 's'))
const position = computed(() => (step.value ? live.value.indexOf(step.value) + 1 : 0))

const emit = defineEmits<{ delay: []; next: [] }>()
const onTap = tapCounter(
  () => emit('delay'),
  () => emit('next'),
)
function tap() {
  if (step.value) onTap()
}
</script>

<template>
  <section class="now" :class="{ over }">
    <div class="perch">
      <CuckooBird :mood="mood" :size="84" :door="false" />
    </div>
    <RingTimer :frac="frac" :over-frac="overFrac" class="tap-ring" :class="{ live: !!step }" @click="tap">
      <span class="tag">
        <template v-if="step">{{ t('stepOf', { i: position, n: live.length }) }}</template>
        <template v-else>{{ t('firstUpTag') }}</template>
      </span>
      <span v-if="shown" class="name">
        <span class="emoji">{{ shown.emoji }}</span>{{ shown.name }}
      </span>
      <b class="num cd" :class="cdSize">{{ cdText }}</b>
      <span class="sub num">
        <template v-if="over">{{ t('over') }}</template>
        <template v-else-if="step">{{ t('endsAt', { t: clock(endAt) }) }}</template>
        <template v-else>{{ t('startsAt', { t: clock(startAt) }) }}</template>
      </span>
    </RingTimer>
    <div class="dots" aria-hidden="true">
      <i
        v-for="(s, i) in steps"
        :key="s.id"
        :class="{ done: i < current && !s.skipped, cur: i === current, skip: s.skipped }"
        :title="s.name"
      />
    </div>
    <p v-if="step" class="hint">{{ t('ringHint') }}</p>
  </section>
</template>

<style scoped>
.now {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 52px;
}
.perch {
  position: absolute;
  top: 0;
  z-index: 2;
  filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.5));
}
.tag {
  font-size: 12px;
  font-weight: 750;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--pumpkin-2);
}
.name {
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  margin: 6px 0 2px;
  font-size: clamp(20px, 6vw, 26px);
  font-weight: 750;
  line-height: 1.2;
}
.emoji {
  font-size: 1.15em;
}
.cd {
  font-size: clamp(46px, 15vw, 62px);
  font-weight: 800;
  line-height: 1;
  margin: 4px 0;
}
.cd.m {
  font-size: clamp(40px, 12.5vw, 52px);
}
.cd.s {
  font-size: clamp(34px, 10.5vw, 44px);
}
.over .cd {
  color: var(--late);
}
.sub {
  font-size: 14px;
  color: var(--text-3);
}
.over .sub {
  color: var(--late);
  font-weight: 700;
}
.dots {
  display: flex;
  gap: 6px;
  margin-top: 18px;
}
.dots i {
  width: 8px;
  height: 8px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.16);
  transition: width 0.3s, background 0.3s;
}
.dots i.done {
  background: var(--ok);
}
.dots i.cur {
  width: 26px;
  background: var(--pumpkin);
  box-shadow: 0 0 10px rgba(255, 140, 50, 0.7);
}
.over .dots i.cur {
  background: var(--late);
}
.dots i.skip {
  opacity: 0.3;
}
.tap-ring {
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
  -webkit-user-select: none;
}
.tap-ring.live {
  cursor: pointer;
  transition: transform 0.12s;
}
.tap-ring.live:active {
  transform: scale(0.97);
}
.hint {
  margin: 10px 0 0;
  font-size: 13px;
  color: var(--text-3);
  text-align: center;
}
</style>
