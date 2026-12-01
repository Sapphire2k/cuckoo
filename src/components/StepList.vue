<script setup lang="ts">
// The editable timeline: drag to reorder; every change re-plans backwards at once.
import { computed } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import StepRow from './StepRow.vue'
import type { Step } from '../types'
import { backward } from '../core/schedule'
import { setSteps, updateStep, removeStep } from '../store/templates'
import { toast } from '../composables/useUi'
import { t } from '../i18n'

const props = defineProps<{ steps: Step[]; target: number }>()

const list = computed({
  get: () => props.steps,
  set: (v: Step[]) => setSteps(v),
})
const slots = computed(() => backward(props.steps, props.target))

function remove(s: Step) {
  const undo = removeStep(s.id)
  toast(t('deleted', { n: s.name }), undo)
}
</script>

<template>
  <VueDraggable v-model="list" handle=".handle" :animation="220" ghost-class="ghost" class="list">
    <StepRow
      v-for="(s, i) in list"
      :key="s.id"
      :step="s"
      :index="i"
      :start="slots[i]?.start ?? 0"
      :end="slots[i]?.end ?? 0"
      @update="updateStep(s.id, $event)"
      @remove="remove(s)"
    />
  </VueDraggable>
  <div class="finish">
    <span class="flag">🏁</span>
    <span class="num">{{ new Date(target).toTimeString().slice(0, 5) }}</span>
    <span class="dim">{{ t('target') }}</span>
  </div>
</template>

<style scoped>
.list {
  position: relative;
}
:deep(.ghost) {
  opacity: 0.35;
}
.finish {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 16px;
  font-weight: 700;
  font-size: 18px;
}
.finish .num {
  color: var(--pumpkin-2);
}
.flag {
  font-size: 20px;
}
</style>
