<script setup lang="ts">
// Picks the screen: first open -> plan -> running -> success. Sheets and overlays sit on top.
import { computed, onMounted, watch } from 'vue'
import OnboardView from './views/OnboardView.vue'
import PlanView from './views/PlanView.vue'
import RunView from './views/RunView.vue'
import SuccessView from './views/SuccessView.vue'
import SettingsSheet from './components/SettingsSheet.vue'
import TemplateSheet from './components/TemplateSheet.vue'
import Overlays from './components/Overlays.vue'
import DemoBar from './components/DemoBar.vue'
import { state } from './store/state'
import { autoRepeat } from './store/runActions'
import { useRunner, finished } from './composables/useRunner'
import { useNow } from './composables/useNow'
import { ui, closeSheet } from './composables/useUi'
import { loadCustom } from './audio/customSounds'
import { unlockAudio } from './audio/player'

useRunner()
const now = useNow()

const screen = computed(() => {
  if (!state.templates.length) return 'onboard'
  if (state.run && finished.value) return 'success'
  if (state.run) return 'run'
  return 'plan'
})

onMounted(() => {
  loadCustom()
  autoRepeat()
  // Any first tap unlocks audio, so a later alarm can play.
  window.addEventListener('pointerdown', unlockAudio, { once: true })
})

// Check repeat once a minute (e.g. the app stays open overnight).
watch(
  () => Math.floor(now.value / 60_000),
  () => autoRepeat(),
)
watch(
  () => state.settings.lang,
  (l) => (document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en'),
  { immediate: true },
)
</script>

<template>
  <Transition name="sheet" mode="out-in">
    <OnboardView v-if="screen === 'onboard'" key="o" />
    <PlanView v-else-if="screen === 'plan'" key="p" />
    <RunView v-else-if="screen === 'run'" key="r" />
    <SuccessView v-else key="s" />
  </Transition>
  <SettingsSheet :open="ui.sheet === 'settings'" @close="closeSheet" />
  <TemplateSheet :open="ui.sheet === 'templates'" @close="closeSheet" />
  <Overlays />
  <DemoBar v-if="screen !== 'onboard'" />
</template>
