<script setup lang="ts">
// Settings live apart from the flow: repeat, templates, sounds and reminder style.
import { ref } from 'vue'
import BottomSheet from './BottomSheet.vue'
import RepeatSettings from './RepeatSettings.vue'
import SoundSettings from './SoundSettings.vue'
import { state, resetAll } from '../store/state'
import { openSheet, confirmAsk } from '../composables/useUi'
import { askPermission, permission } from '../platform/notify'
import { t } from '../i18n'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const perm = ref(permission())

async function turnOnNotify() {
  state.settings.notify = await askPermission()
  perm.value = permission()
}
async function reset() {
  if (!(await confirmAsk(t('resetConfirm')))) return
  resetAll()
  emit('close')
}
</script>

<template>
  <BottomSheet :open="open" :title="t('settings')" @close="emit('close')">
    <button class="card row link" @click="openSheet('templates')">
      <span>🗂 {{ t('templates') }}</span><span class="dim">{{ state.templates.length }} ›</span>
    </button>

    <RepeatSettings />
    <SoundSettings />

    <div class="section-title"><span>⏰ {{ t('reminder') }}</span></div>
    <div class="card box">
      <div class="line">
        <span>{{ t('delayLen') }}</span>
        <div class="chips">
          <button v-for="m in [3, 5, 10]" :key="m" class="chip" :class="{ on: state.settings.delayMinutes === m }" @click="state.settings.delayMinutes = m">
            {{ m }}′
          </button>
        </div>
      </div>
      <div class="line">
        <span>{{ t('spread') }}</span>
        <div class="chips">
          <button class="chip" :class="{ on: state.settings.spread === 'ratio' }" @click="state.settings.spread = 'ratio'">{{ t('spreadRatio') }}</button>
          <button class="chip" :class="{ on: state.settings.spread === 'even' }" @click="state.settings.spread = 'even'">{{ t('spreadEven') }}</button>
        </div>
      </div>
      <div class="line">
        <span>{{ t('notify') }}</span>
        <span v-if="perm === 'granted' && state.settings.notify" class="ok">{{ t('notifyOn') }}</span>
        <span v-else-if="perm === 'denied'" class="late small">{{ t('notifyDenied') }}</span>
        <button v-else class="chip" @click="turnOnNotify">{{ t('notifyAsk') }}</button>
      </div>
      <p class="dim small">{{ t('notifyNote') }}</p>
    </div>

    <div class="section-title"><span>🌐 {{ t('language') }}</span></div>
    <div class="card box">
      <div class="chips">
        <button class="chip" :class="{ on: state.settings.lang === 'zh' }" @click="state.settings.lang = 'zh'">中文</button>
        <button class="chip" :class="{ on: state.settings.lang === 'en' }" @click="state.settings.lang = 'en'">English</button>
      </div>
      <label class="line">
        <span>{{ t('demo') }}</span>
        <input v-model="state.settings.demo" type="checkbox" class="switch" />
      </label>
    </div>

    <button class="btn ghost danger reset" @click="reset">{{ t('resetAll') }}</button>
  </BottomSheet>
</template>

<style scoped>
.row {
  width: 100%;
  display: flex;
  justify-content: space-between;
  font-size: 17px;
  cursor: pointer;
}
.box {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.chips .chip {
  padding: 8px 14px;
}
.small {
  font-size: 13px;
  margin: 0;
}
.check {
  width: 24px;
  height: 24px;
  accent-color: var(--pumpkin);
}
.reset {
  width: 100%;
  margin-top: 18px;
}
</style>
