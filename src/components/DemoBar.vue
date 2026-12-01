<script setup lang="ts">
// Demo mode only: fast-forward the clock to show alarms and lateness without waiting.
import { state } from '../store/state'
import { fastForward } from '../store/runActions'
import { clock } from '../core/time'
import { useNow } from '../composables/useNow'

const now = useNow()
</script>

<template>
  <div v-if="state.settings.demo" class="demo">
    <span class="num">⏱ {{ clock(now) }}</span>
    <button v-for="m in [1, 5, 10]" :key="m" @click="fastForward(m)">+{{ m }}′</button>
    <button v-if="state.clockOffset" class="reset" @click="state.clockOffset = 0">↺</button>
  </div>
</template>

<style scoped>
.demo {
  position: fixed;
  top: calc(env(safe-area-inset-top) + 8px);
  left: 50%;
  transform: translateX(-50%);
  z-index: 75;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 4px 4px 12px;
  border-radius: 999px;
  background: rgba(30, 18, 54, 0.92);
  border: 1px dashed rgba(169, 139, 255, 0.6);
  font-size: 13px;
  box-shadow: var(--shadow);
}
.demo span {
  margin-right: 4px;
  color: var(--violet);
  font-weight: 700;
}
button {
  border: none;
  border-radius: 999px;
  padding: 6px 10px;
  background: rgba(169, 139, 255, 0.2);
  color: var(--text);
  font-weight: 700;
  cursor: pointer;
}
.reset {
  background: transparent;
}
</style>
