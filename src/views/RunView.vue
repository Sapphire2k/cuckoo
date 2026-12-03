<script setup lang="ts">
// Today view while running: what now, what next, how long until you must be there.
import { computed } from 'vue'
import AppHeader from '../components/AppHeader.vue'
import CurrentCard from '../components/CurrentCard.vue'
import LatePanel from '../components/LatePanel.vue'
import RunTimeline from '../components/RunTimeline.vue'
import AlertOverlay from '../components/AlertOverlay.vue'
import { state } from '../store/state'
import { nextStep, delayStep, ack, endRun, catchUp } from '../store/runActions'
import { flexible } from '../core/adjust'
import { projection, ringing, mood, alertStep } from '../composables/useRunner'
import { useNow } from '../composables/useNow'
import { toast, confirmAsk } from '../composables/useUi'
import { stop } from '../audio/player'
import { clock, countdown } from '../core/time'
import { t } from '../i18n'

const now = useNow()
const run = computed(() => state.run!)
const p = computed(() => projection.value!)
const cur = computed(() => run.value.steps[run.value.current] ?? null)
const startAt = computed(() => (cur.value ? cur.value.startedAt ?? now.value : p.value.alertAt))
const upNext = computed(() => alertStep.value)

function doNext() {
  stop()
  nextStep()
}
function doDelay() {
  stop()
  const r = delayStep()
  toast(t('delayed', { m: state.settings.delayMinutes }) + (r.stillLate ? ` · ${t('late', { m: r.stillLate })}` : ''))
}
function mute() {
  stop()
  ack(p.value.alertAt)
}
/** From the alarm: shorten later steps to win the time back, then silence this alert. */
function doCatchUp() {
  const at = p.value.alertAt
  stop()
  const left = catchUp()
  ack(at)
  toast(left > 0 ? t('cannotCatch', { m: left }) : t('caughtUp'))
}
const flexibleLeft = computed(() => flexible(run.value).length > 0)
async function quit() {
  if (await confirmAsk(t('stopConfirm'))) {
    stop()
    endRun()
  }
}
const status = computed(() =>
  p.value.late ? t('late', { m: p.value.late }) : p.value.early ? t('early', { m: p.value.early }) : t('onTime'),
)
</script>

<template>
  <main class="page">
    <AppHeader locked />
    <section class="top card">
      <div class="half">
        <span class="label">{{ t('target') }}</span>
        <b class="num big">{{ clock(run.target) }}</b>
      </div>
      <div class="half right">
        <span class="label">
          {{ t('untilTarget') }}
          <span class="state" :class="p.late ? 'late' : 'ok'">· {{ status }}</span>
        </span>
        <b class="num big cd" :class="{ late: p.late }">{{ countdown(run.target - now) }}</b>
      </div>
    </section>

    <CurrentCard
      :steps="run.steps"
      :current="run.current"
      :start-at="startAt"
      :run-start="run.startedAt"
      :now="now"
      :mood="mood"
      @delay="doDelay"
      @next="doNext"
    />

    <div v-if="upNext && cur" class="next card">
      <span class="dim">{{ t('upNext') }}</span>
      <b>{{ upNext.emoji }} {{ upNext.name }}</b>
      <span class="num dim">{{ upNext.minutes }}′</span>
    </div>
    <div v-else-if="cur" class="next card"><b>🏁 {{ t('lastStep') }}</b></div>

    <LatePanel v-if="p.late > 0" :late="p.late" />
    <RunTimeline :run="run" :p="p" />
    <button class="btn ghost danger quit" @click="quit">{{ t('stopPlan') }}</button>

    <div class="bottom-bar">
      <div>
        <button class="btn delay" @click="doDelay">{{ t('delayBtn', { m: state.settings.delayMinutes }) }}</button>
        <button class="btn primary next-btn" @click="doNext">{{ cur ? t('next') + ' →' : t('startNow') }}</button>
      </div>
    </div>

    <AlertOverlay
      v-if="ringing"
      :step="upNext"
      :current="cur"
      :overtime="p.overtime"
      :late="p.late"
      :mood="mood"
      :flexible="flexibleLeft"
      @next="doNext"
      @delay="doDelay"
      @mute="mute"
      @catchup="doCatchUp"
    />
  </main>
</template>

<style scoped>
.top {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin: 0 0 22px;
  padding: 14px 18px;
}
.half {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.right {
  align-items: flex-end;
  padding-left: 16px;
  border-left: 1px solid var(--line);
}
.label {
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  font-size: 14px;
  color: var(--text-3);
}
.state {
  font-weight: 700;
}
.big {
  font-size: clamp(28px, 9vw, 34px);
  line-height: 1.1;
}
.cd {
  color: var(--pumpkin-2);
}
.cd.late {
  color: var(--late);
}
.next {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 18px;
  padding: 14px 18px;
  font-size: 18px;
}
.next b {
  flex: 1;
}
.quit {
  display: flex;
  margin: 18px auto 0;
  min-height: 40px;
  font-size: 14px;
}
.delay {
  min-height: 64px;
}
.next-btn {
  flex: 1;
  min-height: 64px;
  font-size: 22px;
}
</style>
