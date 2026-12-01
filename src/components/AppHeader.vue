<script setup lang="ts">
// Top bar: brand, template switcher, settings.
import { computed } from 'vue'
import { state, active } from '../store/state'
import { openSheet } from '../composables/useUi'
import { t } from '../i18n'

defineProps<{ locked?: boolean }>()
const name = computed(() => active()?.name ?? '')
const icon = `${import.meta.env.BASE_URL}icon-192.png`
</script>

<template>
  <header class="bar">
    <div class="brand">
      <img :src="icon" alt="" width="34" height="34" />
      <span>{{ state.settings.lang === 'zh' ? '酷酷踩点' : 'Cuckoo' }}</span>
    </div>
    <button class="chip" :disabled="locked" @click="openSheet('templates')">
      <span class="name">{{ name }}</span><span v-if="!locked" class="dim">▾</span>
    </button>
    <button class="icon-btn" :aria-label="t('settings')" @click="openSheet('settings')">⚙︎</button>
  </header>
</template>

<style scoped>
.bar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}
.brand {
  min-width: 0;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 800;
  font-size: 18px;
  margin-right: auto;
}
.brand img {
  border-radius: 10px;
}
.chip {
  max-width: 46vw;
  white-space: nowrap;
}
.name {
  overflow: hidden;
  text-overflow: ellipsis;
}
.chip:disabled {
  opacity: 0.6;
  cursor: default;
}
</style>
