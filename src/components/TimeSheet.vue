<script setup lang="ts">
// Change the arrival time and the "what for" text of the current template.
import { ref, watch } from 'vue'
import BottomSheet from './BottomSheet.vue'
import TimeWheel from './TimeWheel.vue'
import { active } from '../store/state'
import { setTarget, setActivity } from '../store/templates'
import { t } from '../i18n'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const time = ref(active()?.target ?? '08:30')
const what = ref(active()?.activity ?? '')

watch(
  () => props.open,
  (o) => {
    if (!o) return
    time.value = active()?.target ?? '08:30'
    what.value = active()?.activity ?? ''
  },
)

function save() {
  setTarget(time.value)
  setActivity(what.value.trim())
  emit('close')
}
</script>

<template>
  <BottomSheet :open="open" :title="t('target')" @close="save">
    <label class="what">
      <span>{{ t('planningTo') }}</span>
      <input v-model="what" class="field" :placeholder="t('whatFor')" maxlength="20" />
    </label>
    <TimeWheel v-if="open" v-model="time" />
    <button class="btn primary big" @click="save">{{ t('done') }}</button>
  </BottomSheet>
</template>

<style scoped>
.what {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: var(--text-2);
  font-size: 15px;
}
</style>
