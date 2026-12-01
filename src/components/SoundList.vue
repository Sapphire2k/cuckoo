<script setup lang="ts">
// Pick the default sound. Each row shows loading / playing, and tapping a playing row stops it.
import { onMounted, computed } from 'vue'
import { state } from '../store/state'
import { allSounds, preview, unlockAudio, playing, warm } from '../audio/player'
import { removeCustom } from '../audio/customSounds'
import { lang } from '../i18n'

const sounds = computed(() => allSounds())
const label = (s: { zh: string; en: string }) => (lang() === 'zh' ? s.zh : s.en)
const status = (id: string) => (playing.id !== id ? '' : playing.loading ? 'loading' : 'playing')

onMounted(warm)

function listen(id: string) {
  unlockAudio()
  preview(id, state.settings.volume)
}
/** Tapping a row picks it and plays it; tapping the row that is playing stops it. */
function choose(id: string) {
  state.settings.defaultSound = id
  listen(id)
}
</script>

<template>
  <div class="sounds" role="radiogroup">
    <div
      v-for="s in sounds"
      :key="s.id"
      class="snd"
      :class="[{ on: state.settings.defaultSound === s.id }, status(s.id)]"
    >
      <button class="pick" role="radio" :aria-checked="state.settings.defaultSound === s.id" @click="choose(s.id)">
        <span class="radio" />
        <span class="name">{{ label(s) }}</span>
      </button>
      <button class="play" :aria-label="status(s.id) === 'playing' ? 'stop' : 'play'" @click="listen(s.id)">
        <span v-if="status(s.id) === 'loading'" class="spin" />
        <span v-else-if="status(s.id) === 'playing'" class="bars"><i /><i /><i /></span>
        <svg v-else viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.8v8.4L10.2 6z" /></svg>
      </button>
      <button v-if="s.custom" class="play" aria-label="remove" @click="removeCustom(s.id)">×</button>
    </div>
  </div>
</template>

<style scoped>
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
  transition: border-color 0.2s, background 0.2s;
}
.snd.on {
  border-color: rgba(255, 154, 60, 0.6);
  color: var(--pumpkin-2);
}
.snd.playing,
.snd.loading {
  background: rgba(255, 154, 60, 0.08);
}
.pick {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  text-align: left;
  border: none;
  background: none;
  padding: 10px 0;
  cursor: pointer;
  font-size: 16px;
  touch-action: manipulation;
}
.radio {
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid var(--text-3);
}
.on .radio {
  border: 5px solid var(--pumpkin);
}
.name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.play {
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  padding: 0;
  border-radius: 50%;
  border: none;
  background: var(--card-2);
  cursor: pointer;
  touch-action: manipulation;
}
.play svg {
  width: 12px;
  height: 12px;
  fill: currentColor;
  margin-left: 2px;
}
.spin {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-top-color: var(--pumpkin);
  animation: spin 0.7s linear infinite;
}
.bars {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 14px;
}
.bars i {
  width: 3px;
  height: 100%;
  border-radius: 1px;
  background: var(--pumpkin);
  animation: eq 0.8s ease-in-out infinite;
}
.bars i:nth-child(2) {
  animation-delay: 0.2s;
}
.bars i:nth-child(3) {
  animation-delay: 0.4s;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@keyframes eq {
  0%,
  100% {
    transform: scaleY(0.35);
  }
  50% {
    transform: scaleY(1);
  }
}
.bars i {
  transform-origin: bottom;
}
@media (prefers-reduced-motion: reduce) {
  .spin,
  .bars i {
    animation-duration: 1.2s !important;
    animation-iteration-count: infinite !important;
  }
}
</style>
