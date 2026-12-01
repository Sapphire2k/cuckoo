<script setup lang="ts">
// Repeat: off, weekdays, every day, or picked days of the week.
import { state } from '../store/state'
import type { RepeatMode } from '../types'
import { t } from '../i18n'

const modes: { v: RepeatMode; k: 'repeatOff' | 'repeatWeekdays' | 'repeatDaily' | 'repeatCustom' }[] = [
  { v: 'off', k: 'repeatOff' },
  { v: 'weekdays', k: 'repeatWeekdays' },
  { v: 'daily', k: 'repeatDaily' },
  { v: 'custom', k: 'repeatCustom' },
]

function toggleDay(d: number) {
  const days = state.settings.repeatDays
  state.settings.repeatDays = days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort()
}
</script>

<template>
  <section>
    <div class="section-title"><span>🔁 {{ t('repeat') }}</span></div>
    <div class="card box">
      <div class="chips">
        <button v-for="m in modes" :key="m.v" class="chip" :class="{ on: state.settings.repeat === m.v }" @click="state.settings.repeat = m.v">
          {{ t(m.k) }}
        </button>
      </div>
      <div v-if="state.settings.repeat === 'custom'" class="days">
        <button
          v-for="(label, d) in t('week').split('')"
          :key="d"
          class="day"
          :class="{ on: state.settings.repeatDays.includes(d) }"
          @click="toggleDay(d)"
        >
          {{ label }}
        </button>
      </div>
      <p class="dim note">{{ t('repeatHint') }}</p>
    </div>
  </section>
</template>

<style scoped>
.box {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.days {
  display: flex;
  justify-content: space-between;
  gap: 6px;
}
.day {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: var(--card);
  font-weight: 700;
  cursor: pointer;
}
.day.on {
  background: var(--pumpkin);
  color: var(--ink);
  border-color: transparent;
}
.note {
  margin: 0;
  font-size: 13px;
}
</style>
