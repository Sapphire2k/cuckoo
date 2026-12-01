<script setup lang="ts">
// Made it! Celebration, how close to the dot you were, and a few numbers.
import { computed } from 'vue'
import CuckooBird from '../components/CuckooBird.vue'
import { state } from '../store/state'
import { endRun } from '../store/runActions'
import { clock, MIN } from '../core/time'
import { finishKind } from '../core/run'
import { t, mins } from '../i18n'

const run = computed(() => state.run!)
const end = computed(() => run.value.finishedAt ?? Date.now())
const diff = computed(() => Math.round((end.value - run.value.target) / MIN))
/** Three endings: late, on time (within 2 min early), or early. */
const kind = computed(() => finishKind(diff.value))
const title = computed(() =>
  kind.value === 'late' ? t('successLate', { m: diff.value }) : kind.value === 'early' ? t('successEarly') : t('successOnTime'),
)
const sub = computed(() => {
  const at = clock(end.value)
  if (kind.value === 'late') return t('subLate', { t: at })
  if (kind.value === 'early') return t('subEarly', { t: at, m: -diff.value })
  return t('subOnTime', { t: at })
})
const done = computed(() => run.value.steps.filter((s) => !s.skipped).length)
const firstStart = computed(() => run.value.steps.find((s) => s.startedAt)?.startedAt ?? run.value.startedAt)
const delays = computed(() => run.value.steps.reduce((a, s) => a + (s.delays ?? 0), 0))

const colors = ['#ff9a3c', '#ffc078', '#a98bff', '#5ee6c8', '#ff6f8e', '#ffcf5a']
const bits = Array.from({ length: 42 }, (_, i) => ({
  left: Math.random() * 100,
  delay: Math.random() * 1.6,
  dur: 2.6 + Math.random() * 2.2,
  color: colors[i % colors.length],
  size: 6 + Math.random() * 8,
  round: Math.random() > 0.5,
  /** Resting spot when motion is reduced (confetti then stays still instead of falling). */
  y: 4 + Math.random() * 60,
  spin: Math.random() * 360,
}))
</script>

<template>
  <main class="page success">
    <div v-if="kind !== 'late'" class="confetti" aria-hidden="true">
      <i
        v-for="(b, i) in bits"
        :key="i"
        :style="{
          '--y': b.y + 'vh',
          '--spin': b.spin + 'deg',
          left: b.left + '%',
          background: b.color,
          width: b.size + 'px',
          height: b.size * (b.round ? 1 : 0.45) + 'px',
          borderRadius: b.round ? '50%' : '2px',
          animationDelay: b.delay + 's',
          animationDuration: b.dur + 's',
        }"
      />
    </div>
    <CuckooBird :mood="kind === 'late' ? 'calm' : 'happy'" :size="230" class="fade-up" />
    <h1 class="fade-up" :class="kind">{{ title }}</h1>
    <p class="sub fade-up">
      {{ sub }}
      <template v-if="run.activity"><br />→ {{ run.activity }}</template>
    </p>
    <div class="stats fade-up">
      <div class="card"><b class="num">{{ done }}</b><span>{{ t('statsSteps') }}</span></div>
      <div class="card"><b class="num">{{ mins((end - firstStart) / MIN) }}</b><span>{{ t('statsTime') }}</span></div>
      <div class="card"><b class="num">{{ delays }}</b><span>{{ t('statsDelay') }}</span></div>
    </div>
    <div class="bottom-bar">
      <div>
        <button class="btn primary big" @click="endRun">{{ t('backHome') }}</button>
      </div>
    </div>
  </main>
</template>

<style scoped>
.success {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-top: calc(env(safe-area-inset-top) + 48px);
}
h1 {
  font-size: 44px;
  margin: 14px 0 6px;
  background: linear-gradient(180deg, #fff, var(--pumpkin-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
h1.late {
  background: none;
  color: var(--late);
}
.sub {
  font-size: 19px;
  color: var(--text-2);
  line-height: 1.6;
  margin: 0;
}
.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  width: 100%;
  margin-top: 28px;
  animation-delay: 0.2s;
}
.stats .card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 8px;
}
.stats b {
  font-size: 24px;
  color: var(--pumpkin-2);
}
.stats span {
  font-size: 13px;
  color: var(--text-3);
}
.confetti {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;
}
.confetti i {
  position: absolute;
  top: -20px;
  animation: confetti linear infinite;
}
/* "Reduce motion" on: confetti stays, scattered and still, instead of vanishing. */
@media (prefers-reduced-motion: reduce) {
  .confetti i {
    top: var(--y);
    transform: rotate(var(--spin));
    animation: none !important;
  }
}
</style>
