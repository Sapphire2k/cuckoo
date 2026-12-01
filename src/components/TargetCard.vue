<script setup lang="ts">
// The hero: when you must be there, how long is left, and when the first step must start.
import { computed } from 'vue'
import CuckooBird from './CuckooBird.vue'
import { clock, countdown } from '../core/time'
import { t } from '../i18n'

const props = defineProps<{ target: number; now: number; firstStart: number | null; activity: string; short: boolean }>()
defineEmits<{ edit: [] }>()

const left = computed(() => props.target - props.now)
const tomorrow = computed(() => new Date(props.target).getDate() !== new Date(props.now).getDate())
</script>

<template>
  <button class="hero card" @click="$emit('edit')">
    <div class="left">
      <span class="label">{{ t('target') }} <span v-if="tomorrow" class="pill">+1</span></span>
      <span class="time num">{{ clock(target) }}</span>
      <span v-if="activity" class="act">→ {{ activity }}</span>
    </div>
    <CuckooBird :mood="short ? 'urgent' : 'calm'" :size="96" />
    <div class="foot">
      <span class="dim">{{ t('untilTarget') }}</span>
      <b class="num cd" :class="{ late: short }">{{ countdown(left) }}</b>
      <span v-if="firstStart" class="first">{{ t('firstStartAt', { t: clock(firstStart) }) }}</span>
    </div>
  </button>
</template>

<style scoped>
.hero {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  text-align: left;
  cursor: pointer;
  padding: 20px 20px 16px;
  background: linear-gradient(150deg, rgba(169, 139, 255, 0.16), rgba(255, 154, 60, 0.07));
}
.left {
  display: flex;
  flex-direction: column;
}
.label {
  color: var(--text-2);
  font-size: 15px;
  font-weight: 600;
}
.time {
  font-size: 72px;
  font-weight: 800;
  line-height: 1.05;
  background: linear-gradient(180deg, #fff, var(--pumpkin-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.act {
  font-size: 18px;
  font-weight: 650;
  color: var(--pumpkin-2);
}
.foot {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 10px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
.cd {
  font-size: 24px;
}
.first {
  margin-left: auto;
  color: var(--text-2);
  font-size: 14px;
}
</style>
