<script setup lang="ts">
// Sounds: volume, default sound (tap to listen), a sound per step, and uploads.
import { computed } from 'vue'
import { state, active } from '../store/state'
import { updateStep } from '../store/templates'
import { allSounds, preview, unlockAudio } from '../audio/player'
import { addCustom, removeCustom } from '../audio/customSounds'
import { t, lang } from '../i18n'

const sounds = computed(() => allSounds())
const label = (s: { zh: string; en: string }) => (lang() === 'zh' ? s.zh : s.en)

function listen(id: string) {
  unlockAudio()
  preview(id, state.settings.volume)
}
function choose(id: string) {
  state.settings.defaultSound = id
  listen(id)
}
async function upload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const id = await addCustom(file)
  choose(id)
}
</script>

<template>
  <section>
    <div class="section-title"><span>🔔 {{ t('sounds') }}</span></div>
    <div class="card box">
      <label class="vol">
        <span>{{ t('volume') }}</span>
        <input v-model.number="state.settings.volume" type="range" min="0.05" max="1" step="0.05" @change="listen(state.settings.defaultSound)" />
        <b class="num">{{ Math.round(state.settings.volume * 100) }}</b>
      </label>

      <p class="sub">{{ t('defaultSound') }}</p>
      <div class="sounds">
        <div v-for="s in sounds" :key="s.id" class="snd" :class="{ on: state.settings.defaultSound === s.id }">
          <button class="pick" @click="choose(s.id)">
            <span>{{ state.settings.defaultSound === s.id ? '●' : '○' }}</span> {{ label(s) }}
          </button>
          <button class="play" aria-label="play" @click="listen(s.id)">▶</button>
          <button v-if="s.custom" class="play" aria-label="remove" @click="removeCustom(s.id)">×</button>
        </div>
      </div>
      <label class="btn upload">
        ⬆ {{ t('upload') }}
        <input type="file" accept="audio/*" hidden @change="upload" />
      </label>

      <template v-if="active()?.steps.length">
        <p class="sub">{{ t('perStep') }}</p>
        <div v-for="st in active()!.steps" :key="st.id" class="per">
          <span>{{ st.emoji }} {{ st.name }}</span>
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
.sounds {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.snd {
  display: flex;
  align-items: center;
  gap: 6px;
  border-radius: 14px;
  border: 1px solid var(--line);
  padding: 4px 6px 4px 12px;
}
.snd.on {
  border-color: rgba(255, 154, 60, 0.6);
  color: var(--pumpkin-2);
}
.pick {
  flex: 1;
  text-align: left;
  border: none;
  background: none;
  padding: 10px 0;
  cursor: pointer;
  font-size: 16px;
}
.play {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: none;
  background: var(--card-2);
  cursor: pointer;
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
.sel {
  width: 52%;
  min-height: 42px;
  font-size: 15px;
}
.note {
  margin: 4px 0 0;
  font-size: 12px;
}
</style>
