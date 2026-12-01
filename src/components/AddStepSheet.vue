<script setup lang="ts">
// Add a step: one tap on a common step, or type a name and pick minutes.
import { ref, computed } from 'vue'
import BottomSheet from './BottomSheet.vue'
import DialStepper from './DialStepper.vue'
import { PRESETS, guessEmoji } from '../core/presets'
import { addStep } from '../store/templates'
import { active } from '../store/state'
import { toast } from '../composables/useUi'
import { t, lang } from '../i18n'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const name = ref('')
const minutes = ref(10)
const have = computed(() => new Set(active()?.steps.map((s) => s.name)))

function addPreset(p: (typeof PRESETS)[number]) {
  const n = lang() === 'zh' ? p.zh : p.en
  addStep({ name: n, emoji: p.emoji, minutes: p.minutes, fixed: p.fixed })
  toast(t('added', { n }), undefined, 1800)
}

function addCustom() {
  const n = name.value.trim()
  if (!n) return
  addStep({ name: n, emoji: guessEmoji(n), minutes: minutes.value })
  toast(t('added', { n }), undefined, 1800)
  name.value = ''
}
</script>

<template>
  <BottomSheet :open="open" :title="t('addStep')" @close="emit('close')">
    <p class="sub">{{ t('common') }}</p>
    <div class="grid">
      <button v-for="p in PRESETS" :key="p.key" class="preset" :class="{ on: have.has(lang() === 'zh' ? p.zh : p.en) }" @click="addPreset(p)">
        <span class="e">{{ p.emoji }}</span>
        <span class="n">{{ lang() === 'zh' ? p.zh : p.en }}</span>
        <span class="m num">{{ p.minutes }}′</span>
      </button>
    </div>

    <p class="sub">{{ t('custom') }}</p>
    <div class="custom card">
      <input v-model="name" class="field" :placeholder="t('stepName')" maxlength="16" @keydown.enter="addCustom" />
      <DialStepper v-model="minutes" :emoji="name.trim() ? guessEmoji(name) : '⏱️'" :size="220" style="--dial: 220px" />
      <button class="btn primary" :disabled="!name.trim()" @click="addCustom">+ {{ t('add') }}</button>
    </div>
    <button class="btn ghost done" @click="emit('close')">{{ t('done') }}</button>
  </BottomSheet>
</template>

<style scoped>
.sub {
  margin: 6px 2px 10px;
  color: var(--text-2);
  font-size: 15px;
  font-weight: 600;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 10px;
}
.preset {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 14px 6px 10px;
  border-radius: 18px;
  border: 1px solid var(--line);
  background: var(--card);
  cursor: pointer;
  transition: transform 0.15s, border-color 0.2s;
}
.preset:active {
  transform: scale(0.95);
}
.preset.on {
  border-color: rgba(94, 230, 200, 0.5);
}
.e {
  font-size: 28px;
}
.n {
  font-size: 15px;
  font-weight: 650;
}
.m {
  font-size: 13px;
  color: var(--text-3);
}
.custom {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.done {
  width: 100%;
  margin-top: 10px;
}
</style>
