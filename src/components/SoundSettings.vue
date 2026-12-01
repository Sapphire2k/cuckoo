<script setup lang="ts">
// Sounds: volume, default sound (tap to listen), a sound per step, and uploads.
import { computed } from 'vue'
import SoundList from './SoundList.vue'
import { state, active } from '../store/state'
import { updateStep } from '../store/templates'
import { allSounds, preview, unlockAudio, playing } from '../audio/player'
import { addCustom } from '../audio/customSounds'
import { t, lang } from '../i18n'

const sounds = computed(() => allSounds())
const label = (s: { zh: string; en: string }) => (lang() === 'zh' ? s.zh : s.en)

/** After moving the volume slider, play the default once at the new volume. */
function tryVolume() {
  unlockAudio()
  if (playing.id) return
  preview(state.settings.defaultSound, state.settings.volume)
}
async function upload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const id = await addCustom(file)
  state.settings.defaultSound = id
  unlockAudio()
  preview(id, state.settings.volume)
}
</script>

<template>
  <section>
    <div class="section-title"><span>🔔 {{ t('sounds') }}</span></div>
    <div class="card box">
      <label class="vol">
        <span>{{ t('volume') }}</span>
        <input v-model.number="state.settings.volume" type="range" min="0.05" max="1" step="0.05" @change="tryVolume" />
        <b class="num">{{ Math.round(state.settings.volume * 100) }}</b>
      </label>

      <p class="sub">{{ t('defaultSound') }}</p>
      <SoundList />
      <label class="btn upload">
        ⬆ {{ t('upload') }}
        <input type="file" accept="audio/*" hidden @change="upload" />
      </label>

      <template v-if="active()?.steps.length">
        <p class="sub">{{ t('perStep') }}</p>
        <div v-for="st in active()!.steps" :key="st.id" class="per">
          <span class="who">{{ st.emoji }} {{ st.name }}</span>
          <select class="field sel" :value="st.sound ?? ''" @change="updateStep(st.id, { sound: ($event.target as HTMLSelectElement).value })">
            <option value="">{{ t('useDefaultSound') }}</option>
            <option v-for="s in sounds" :key="s.id" :value="s.id">{{ label(s) }}</option>
          </select>
        </div>
      </template>
      <p class="dim note">{{ t('soundCredit') }}</p>
    </div>
  </section>
</template>

<style scoped>
.box {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.vol {
  display: flex;
  align-items: center;
  gap: 12px;
}
.vol span {
  white-space: nowrap;
}
.vol b {
  min-width: 32px;
  text-align: right;
}
.sub {
  margin: 8px 0 0;
  color: var(--text-2);
  font-size: 14px;
  font-weight: 600;
}
.upload {
  cursor: pointer;
}
.per {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.who {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sel {
  flex: 0 0 52%;
  min-height: 42px;
  font-size: 15px;
}
.note {
  margin: 4px 0 0;
  font-size: 12px;
}
</style>
