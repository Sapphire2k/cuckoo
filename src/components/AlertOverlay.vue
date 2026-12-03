<script setup lang="ts">
// Full-screen alarm. Next or Delay; tap once = Delay, tap twice = Next, shake = Delay.
import { computed, onMounted, onBeforeUnmount } from 'vue'
import CuckooBird from './CuckooBird.vue'
import type { RunStep } from '../types'
import type { Mood } from '../composables/useRunner'
import { tapCounter, onShake } from '../platform/gestures'
import { countdown } from '../core/time'
import { state } from '../store/state'
import { t } from '../i18n'

const props = defineProps<{
  step: RunStep | null
  current: RunStep | null
  overtime: number
  late: number
  mood: Mood
  /** Later steps can still be shortened or skipped. */
  flexible: boolean
}>()
const emit = defineEmits<{ next: []; delay: []; mute: []; catchup: [] }>()
// When running late, the fix must be reachable right here, not hidden under the alarm.
const canCatchUp = computed(() => props.late > 0 && props.flexible)

const title = computed(() => {
  if (props.overtime > 60_000 && props.current) return t('overBy', { n: props.current.name, t: countdown(props.overtime) })
  if (!props.current && props.step) return t('firstTime', { n: props.step.name })
  return props.step ? t('timeFor', { n: props.step.name }) : t('lastStep')
})

const onTap = tapCounter(
  () => emit('delay'),
  () => emit('next'),
)
let stopShake = () => {}
onMounted(() => (stopShake = onShake(() => emit('delay'))))
onBeforeUnmount(() => stopShake())
</script>

<template>
  <Teleport to="body">
    <div class="alarm" :class="mood" role="alertdialog" aria-live="assertive" @click.self="onTap">
      <button class="mute" @click="emit('mute')">🔕 {{ t('mute') }}</button>
      <div class="center" @click="onTap">
        <CuckooBird :mood="mood" :size="220" />
        <h1>{{ title }}</h1>
        <p v-if="late" class="late lateline">{{ t('late', { m: late }) }}</p>
        <p v-if="step" class="emoji">{{ step.emoji }}</p>
      </div>
      <div class="actions">
        <button class="btn primary big next" @click="emit('next')">{{ t('next') }} →</button>
        <div class="row" :class="{ two: canCatchUp }">
          <button class="btn big" @click="emit('delay')">{{ t('delayBtn', { m: state.settings.delayMinutes }) }}</button>
          <button v-if="canCatchUp" class="btn big catch" @click="emit('catchup')">⚡ {{ t('catchUpShort') }}</button>
        </div>
        <p class="dim hint">{{ t('gestureHint') }}</p>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.alarm {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: calc(env(safe-area-inset-top) + 16px) 22px calc(env(safe-area-inset-bottom) + 22px);
  /* Solid base: the page behind must not show through and clutter the alarm. */
  background: radial-gradient(80vmax 60vmax at 50% 35%, rgba(255, 154, 60, 0.28), transparent 60%), #0c0617;
  animation: fade-up 0.35s ease both;
  user-select: none;
}
/* `.alarm.` keeps this off the bird, whose root svg also carries the mood class. */
.alarm.urgent {
  background: radial-gradient(80vmax 60vmax at 50% 35%, rgba(255, 111, 142, 0.32), transparent 60%), #0c0617;
}
.mute {
  align-self: flex-end;
  border: 1px solid var(--line);
  background: var(--card);
  border-radius: 999px;
  padding: 8px 14px;
  cursor: pointer;
}
.center {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  cursor: pointer;
}
h1 {
  font-size: clamp(30px, 8vw, 44px);
  margin: 18px 0 6px;
  max-width: 520px;
}
.lateline {
  font-size: 20px;
  font-weight: 700;
  margin: 0;
}
.emoji {
  font-size: 46px;
  margin: 8px 0 0;
  animation: float 2s ease-in-out infinite;
}
.actions {
  width: 100%;
  max-width: 460px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.next {
  min-height: 76px;
  font-size: 26px;
  animation: glow-pulse 1.6s ease-in-out infinite;
}
.row {
  display: grid;
  gap: 10px;
}
.row.two {
  grid-template-columns: 1fr 1fr;
}
.row .btn {
  white-space: nowrap;
  padding: 0 10px;
}
.catch {
  border-color: rgba(94, 230, 200, 0.6);
  background: rgba(94, 230, 200, 0.14);
  color: var(--ok);
}
.hint {
  text-align: center;
  font-size: 13px;
  margin: 0;
}
</style>
