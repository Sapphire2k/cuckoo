<script setup lang="ts">
// First open: pick the time you must be there. "What for" is optional.
import { ref } from 'vue'
import TimeWheel from '../components/TimeWheel.vue'
import CuckooBird from '../components/CuckooBird.vue'
import { createFirst } from '../store/templates'
import { state } from '../store/state'
import { unlockAudio } from '../audio/player'
import { t } from '../i18n'

const time = ref('08:30')
const what = ref('')

function go() {
  unlockAudio()
  createFirst(time.value, what.value.trim())
}

const toggleLang = () => (state.settings.lang = state.settings.lang === 'zh' ? 'en' : 'zh')
</script>

<template>
  <main class="page onboard">
    <header class="top fade-up">
      <span class="brand">Cuckoo <b>酷酷踩点</b></span>
      <button class="chip" @click="toggleLang">{{ state.settings.lang === 'zh' ? 'EN' : '中文' }}</button>
    </header>

    <div class="hero fade-up">
      <CuckooBird mood="gentle" :size="132" />
    </div>

    <h1 class="fade-up">
      {{ t('planningTo') }}
      <input v-model="what" class="what" :placeholder="t('whatFor')" maxlength="20" @keydown.enter="go" />
    </h1>

    <p class="label fade-up">{{ t('pickTime') }}</p>
    <TimeWheel v-model="time" class="fade-up" />

    <div class="bottom-bar">
      <div>
        <button class="btn primary big" @click="go">
          {{ t('next') }} <span v-if="t('nextHint')" class="hint">{{ t('nextHint') }}</span> →
        </button>
      </div>
    </div>
  </main>
</template>

<style scoped>
.onboard {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.top {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.brand {
  font-weight: 800;
  font-size: 18px;
  letter-spacing: 0.02em;
}
.brand b {
  color: var(--pumpkin-2);
  margin-left: 6px;
  font-weight: 700;
}
.hero {
  margin: 8px 0 0;
}
h1 {
  font-size: 26px;
  line-height: 1.5;
  font-weight: 700;
  margin: 4px 0 6px;
  max-width: 440px;
}
.what {
  display: block;
  width: 100%;
  margin-top: 8px;
  padding: 6px 4px 10px;
  border: none;
  border-bottom: 2px dashed rgba(255, 154, 60, 0.55);
  background: transparent;
  font-size: 26px;
  font-weight: 700;
  text-align: center;
  color: var(--pumpkin-2);
  outline: none;
}
.what::placeholder {
  color: var(--text-3);
  font-weight: 500;
}
.label {
  margin: 0;
  color: var(--text-2);
  font-size: 16px;
}
.hint {
  font-weight: 500;
  opacity: 0.75;
  font-size: 16px;
}
</style>
