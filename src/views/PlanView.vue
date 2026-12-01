<script setup lang="ts">
// Plan screen: set the time, list the steps, see the backward schedule live, then start.
import { computed } from 'vue'
import AppHeader from '../components/AppHeader.vue'
import TargetCard from '../components/TargetCard.vue'
import ShortfallBar from '../components/ShortfallBar.vue'
import StepList from '../components/StepList.vue'
import AddStepSheet from '../components/AddStepSheet.vue'
import TimeSheet from '../components/TimeSheet.vue'
import StepEditSheet from '../components/StepEditSheet.vue'
import { active, state } from '../store/state'
import { useDefault, clearSteps } from '../store/templates'
import { startRun } from '../store/runActions'
import { backward, shortfall, totalMinutes } from '../core/schedule'
import { nextOccurrence } from '../core/time'
import { useNow } from '../composables/useNow'
import { ui, openSheet, closeSheet, toast, confirmAsk } from '../composables/useUi'
import { unlockAudio } from '../audio/player'
import { askPermission } from '../platform/notify'
import { askMotion } from '../platform/gestures'
import { t, mins } from '../i18n'

const now = useNow()
const tpl = computed(() => active()!)
const target = computed(() => nextOccurrence(tpl.value.target, now.value))
const steps = computed(() => tpl.value.steps)
const sf = computed(() => shortfall(steps.value, target.value, now.value))
const firstStart = computed(() => backward(steps.value, target.value)[0]?.start ?? null)

async function clearAll() {
  if (!(await confirmAsk(t('clearConfirm')))) return
  toast(t('cleared'), clearSteps())
}

async function start() {
  unlockAudio()
  askMotion()
  if (state.settings.notify) askPermission()
  startRun(target.value)
}
</script>

<template>
  <main class="page">
    <AppHeader />
    <TargetCard
      :target="target"
      :now="now"
      :first-start="steps.length ? firstStart : null"
      :activity="tpl.activity"
      :short="sf.gap > 0"
      @edit="openSheet('time')"
    />
    <ShortfallBar v-if="steps.length && sf.gap > 0" :sf="sf" />

    <div class="section-title">
      <span>{{ t('stepsTitle') }}</span>
      <span v-if="steps.length" class="num">{{ t('total', { m: mins(totalMinutes(steps)) }) }}</span>
    </div>

    <div v-if="!steps.length" class="empty card fade-up">
      <p>{{ t('empty') }}</p>
      <button class="btn primary big" @click="useDefault">✨ {{ t('useDefault') }}</button>
      <p class="dim small">{{ t('defaultInfo') }}</p>
    </div>
    <template v-else>
      <StepList :steps="steps" :target="target" />
      <p class="hint dim">{{ t('stepsHint') }}</p>
      <button class="btn ghost danger clear" @click="clearAll">{{ t('clearAll') }}</button>
    </template>

    <div class="bottom-bar">
      <div>
        <button class="btn add" @click="openSheet('add')">＋ {{ t('addStep') }}</button>
        <button class="btn primary start" :disabled="!steps.length" @click="start">{{ t('startPlan') }} →</button>
      </div>
    </div>

    <AddStepSheet :open="ui.sheet === 'add'" @close="closeSheet" />
    <TimeSheet :open="ui.sheet === 'time'" @close="closeSheet" />
    <StepEditSheet :id="ui.editId" @close="ui.editId = ''" />
  </main>
</template>

<style scoped>
.empty {
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 26px 20px;
}
.empty p {
  margin: 0;
  font-size: 17px;
}
.small {
  font-size: 14px !important;
}
.hint {
  text-align: center;
  font-size: 13px;
  margin: 4px 0 0;
}
.clear {
  display: flex;
  margin: 8px auto 0;
  min-height: 40px;
  font-size: 14px;
}
.add {
  flex: 0 0 auto;
  min-height: 64px;
  font-size: 18px;
}
.start {
  flex: 1;
  min-height: 64px;
  font-size: 19px;
}
</style>
