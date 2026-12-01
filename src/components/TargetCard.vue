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
    <div class="top">
      <div class="left">
        <span class="label">
          {{ t('target') }}
          <span v-if="tomorrow" class="tag">{{ t('tomorrow') }}</span>
        </span>
        <span class="time num">{{ clock(target) }}</span>
        <span v-if="activity" class="act">→ {{ activity }}</span>
      </div>
      <CuckooBird :mood="short ? 'urgent' : 'calm'" :size="92" />
    </div>
    <div class="foot">
      <div class="col">
        <span class="label">{{ t('untilTarget') }}</span>
        <b class="num val" :class="{ late: short }">{{ countdown(left) }}</b>
      </div>
      <div v-if="firstStart" class="col right">
        <span class="label">{{ t('startBy') }}</span>
        <b class="num val">{{ clock(firstStart) }}</b>
      </div>
    </div>
  </button>
</template>

<style scoped>
.hero {
  width: 100%;
  display: flex;
  flex-direction: column;
  text-align: left;
  cursor: pointer;
  padding: 18px 20px 16px;
  background: linear-gradient(150deg, rgba(169, 139, 255, 0.16), rgba(255, 154, 60, 0.07));
}
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.top :deep(svg) {
  flex: 0 0 auto;
  width: clamp(64px, 22vw, 92px);
  height: auto;
}
.left {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.label {
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-3);
}
.tag {
  padding: 1px 8px;
  border-radius: 999px;
  background: rgba(169, 139, 255, 0.2);
  color: var(--violet);
  font-size: 12px;
}
.time {
  font-size: clamp(48px, 16vw, 72px);
  font-weight: 800;
  line-height: 1.05;
  background: linear-gradient(180deg, #fff, var(--pumpkin-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.act {
  font-size: 17px;
  font-weight: 650;
  color: var(--pumpkin-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.foot {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
}
.col {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.col.right {
  align-items: flex-end;
  padding-left: 14px;
  border-left: 1px solid var(--line);
}
.val {
  font-size: clamp(21px, 6.6vw, 26px);
  line-height: 1.15;
}
.val.late {
  color: var(--late);
}
</style>
