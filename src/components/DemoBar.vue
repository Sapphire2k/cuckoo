<script setup lang="ts">
// Demo mode only: fast-forward the clock to show alarms and lateness without waiting.
// Folds into a small tab on the right edge so it never covers the page.
import { ref } from 'vue'
import { state } from '../store/state'
import { fastForward } from '../store/runActions'
import { clock } from '../core/time'
import { useNow } from '../composables/useNow'

const now = useNow()
const open = ref(false)
</script>

<template>
  <div v-if="state.settings.demo" class="demo" :class="{ open }" aria-label="demo fast-forward">
    <button class="tab" :aria-expanded="open" @click="open = !open">{{ open ? '›' : '⏩' }}</button>
    <template v-if="open">
      <span class="num">{{ clock(now) }}</span>
      <button v-for="m in [1, 5, 10]" :key="m" @click="fastForward(m)">+{{ m }}′</button>
      <button v-if="state.clockOffset" class="reset" @click="state.clockOffset = 0">↺</button>
    </template>
  </div>
</template>

<style scoped>
.demo {
  position: fixed;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  z-index: 75;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 6px 4px;
  border-radius: 14px 0 0 14px;
  background: rgba(30, 18, 54, 0.94);
  border: 1px dashed rgba(169, 139, 255, 0.6);
  border-right: none;
  box-shadow: var(--shadow);
}
.demo:not(.open) {
  opacity: 0.7;
}
.demo span {
  font-size: 11px;
  color: var(--violet);
  font-weight: 700;
}
button {
  width: 40px;
  border: none;
  border-radius: 999px;
  padding: 7px 0;
  font-size: 12px;
  background: rgba(169, 139, 255, 0.2);
  color: var(--text);
  font-weight: 700;
  cursor: pointer;
}
.tab {
  width: 30px;
  background: transparent;
  font-size: 14px;
}
.reset {
  background: transparent;
}
</style>
