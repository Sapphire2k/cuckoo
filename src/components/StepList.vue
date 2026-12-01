<script setup lang="ts">
// The editable timeline: drag to reorder; every change re-plans backwards at once.
import { computed, ref } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import StepRow from './StepRow.vue'
import type { Step } from '../types'
import { backward } from '../core/schedule'
import { setSteps, removeStep } from '../store/templates'
import { toast, ui } from '../composables/useUi'
import { t } from '../i18n'

const props = defineProps<{ steps: Step[]; target: number }>()

const list = computed({
  get: () => props.steps,
  set: (v: Step[]) => setSteps(v),
})
const slots = computed(() => backward(props.steps, props.target))

// While dragging, and for a moment after, a tap must not open the editor.
const dragging = ref(false)
const quietUntil = ref(0)
function onDragEnd() {
  dragging.value = false
  quietUntil.value = Date.now() + 400
}

function remove(s: Step) {
  const undo = removeStep(s.id)
  toast(t('deleted', { n: s.name }), undo)
}
</script>

<template>
  <VueDraggable
    v-model="list"
    handle=".handle"
    :animation="220"
    ghost-class="ghost"
    chosen-class="chosen"
    class="list"
    @start="dragging = true"
    @end="onDragEnd"
  >
    <StepRow
      v-for="(s, i) in list"
      :key="s.id"
      :step="s"
      :start="slots[i]?.start ?? 0"
      :end="slots[i]?.end ?? 0"
      :quiet-until="dragging ? Infinity : quietUntil"
      @edit="ui.editId = s.id"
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
:deep(.chosen .row) {
  border-color: rgba(255, 154, 60, 0.6);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}
.list,
.list :deep(*) {
  -webkit-user-select: none;
  user-select: none;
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
