<script setup lang="ts">
// Shown when the steps need more time than is left. The bigger the gap, the faster the ride.
import { computed } from 'vue'
import type { Shortfall } from '../core/schedule'
import { transportFor } from '../core/transport'
import { t, mins, lang } from '../i18n'

const props = defineProps<{ sf: Shortfall }>()
const ride = computed(() => transportFor(props.sf.gap))
const fill = computed(() => Math.min(100, (props.sf.available / Math.max(1, props.sf.needed)) * 100))
</script>

<template>
  <div class="short card fade-up" role="alert">
    <div class="head">
      <b class="late">{{ t('notEnough', { m: mins(sf.gap) }) }}</b>
      <span class="dim">{{ t('needed', { a: mins(sf.needed), b: mins(sf.available) }) }}</span>
    </div>
    <div class="bar">
      <div class="have" :style="{ width: fill + '%' }" />
      <span class="rider" :style="{ left: `calc(${fill}% - 16px)` }">{{ ride.emoji }}</span>
    </div>
    <p class="ride">
      <span class="big">{{ ride.emoji }}</span>
      {{ t('onlyBy', { e: '', v: lang() === 'zh' ? ride.zh : ride.en }) }}
    </p>
  </div>
</template>

<style scoped>
.short {
  margin-top: 14px;
  border-color: rgba(255, 111, 142, 0.45);
  background: rgba(255, 111, 142, 0.08);
}
.head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 12px;
  font-size: 16px;
}
.bar {
  position: relative;
  height: 14px;
  margin: 22px 0 14px;
  border-radius: 999px;
  background: repeating-linear-gradient(-45deg, rgba(255, 111, 142, 0.35) 0 8px, rgba(255, 111, 142, 0.15) 8px 16px);
}
.have {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--ok), var(--warn));
  transition: width 0.4s;
}
.rider {
  position: absolute;
  top: -22px;
  font-size: 26px;
  transition: left 0.4s;
}
.ride {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 17px;
  font-weight: 650;
}
.big {
  font-size: 30px;
}
</style>
