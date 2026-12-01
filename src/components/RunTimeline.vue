<script setup lang="ts">
// The whole day at a glance while running: done, now, next, squeezed and skipped steps.
import type { Run } from '../types'
import type { Projection } from '../core/run'
import { clock } from '../core/time'
import { t } from '../i18n'

defineProps<{ run: Run; p: Projection }>()
</script>

<template>
  <section class="tl">
    <div class="section-title">
      <span>{{ t('timeline') }}</span>
    </div>
    <ol>
      <li
        v-for="(s, i) in run.steps"
        :key="s.id"
        :class="{ done: i < run.current && !s.skipped, now: i === run.current, skipped: s.skipped, next: i === run.current + 1 }"
      >
        <span class="dot" />
        <span class="time num">{{ clock(p.times[i]?.start ?? 0) }}</span>
        <span class="name">{{ s.emoji }} {{ s.name }}</span>
        <span class="len num">
          <template v-if="s.skipped">{{ t('skipIt') }}</template>
          <template v-else-if="s.minutes !== s.planned">
            <s>{{ s.planned }}</s> → {{ s.minutes }}′
          </template>
          <template v-else>{{ s.minutes }}′</template>
        </span>
      </li>
      <li class="end" :class="{ lateEnd: p.late > 0 }">
        <span class="dot" />
        <span class="time num">{{ clock(p.arrival) }}</span>
        <span class="name">🏁 {{ t('target') }} {{ clock(run.target) }}</span>
        <span class="len num">{{ p.late ? `+${p.late}′` : p.early ? `−${p.early}′` : '✓' }}</span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
ol {
  list-style: none;
  margin: 0;
  padding: 0 0 0 8px;
  position: relative;
}
ol::before {
  content: '';
  position: absolute;
  left: 15px;
  top: 14px;
  bottom: 14px;
  width: 2px;
  background: var(--line);
}
li {
  position: relative;
  display: grid;
  grid-template-columns: 16px 54px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 11px 12px 11px 0;
  font-size: 16px;
  transition: opacity 0.3s;
}
.dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid var(--text-3);
  background: var(--bg-1);
  z-index: 1;
}
.time {
  color: var(--text-2);
}
.name {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.len {
  color: var(--text-3);
  font-size: 14px;
  white-space: nowrap;
}
.len s {
  opacity: 0.6;
}
.done {
  opacity: 0.45;
}
.done .dot {
  background: var(--ok);
  border-color: var(--ok);
}
.skipped {
  opacity: 0.35;
  text-decoration: line-through;
}
.now {
  background: rgba(255, 154, 60, 0.1);
  border-radius: 14px;
  font-weight: 700;
}
.now .dot {
  border-color: var(--pumpkin);
  background: var(--pumpkin);
  box-shadow: 0 0 12px var(--pumpkin);
}
.next .dot {
  border-color: var(--pumpkin-2);
}
.end {
  font-weight: 700;
}
.end .len {
  color: var(--ok);
}
.lateEnd .len,
.lateEnd .time {
  color: var(--late);
}
</style>
