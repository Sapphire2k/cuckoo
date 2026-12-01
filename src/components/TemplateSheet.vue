<script setup lang="ts">
// Templates: switch, copy, rename, delete (asks first), or start a new one.
import { ref } from 'vue'
import BottomSheet from './BottomSheet.vue'
import { state } from '../store/state'
import { switchTemplate, duplicateTemplate, renameTemplate, deleteTemplate, addTemplate } from '../store/templates'
import { totalMinutes } from '../core/schedule'
import { confirmAsk } from '../composables/useUi'
import { t, mins } from '../i18n'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const editing = ref('')
const draft = ref('')

function startRename(id: string, name: string) {
  editing.value = id
  draft.value = name
}
function saveRename() {
  renameTemplate(editing.value, draft.value)
  editing.value = ''
}
async function remove(id: string, name: string) {
  if (await confirmAsk(t('removeConfirm', { n: name }))) deleteTemplate(id)
}
function use(id: string) {
  switchTemplate(id)
  emit('close')
}
function copy(id: string) {
  duplicateTemplate(id)
  emit('close')
}
function create() {
  addTemplate(t('newTemplate') + ' ' + (state.templates.length + 1))
  emit('close')
}
</script>

<template>
  <BottomSheet :open="open" :title="t('templates')" @close="emit('close')">
    <div class="list">
      <div v-for="tp in state.templates" :key="tp.id" class="tpl card" :class="{ on: tp.id === state.activeId }">
        <button class="main" @click="use(tp.id)">
          <input v-if="editing === tp.id" v-model="draft" class="field" maxlength="16" @click.stop @blur="saveRename" @keydown.enter="saveRename" />
          <b v-else>{{ tp.name }}</b>
          <span class="dim num">{{ tp.target }} · {{ tp.steps.length }} · {{ mins(totalMinutes(tp.steps)) }}</span>
          <span class="emojis">{{ tp.steps.map((s) => s.emoji).join(' ') }}</span>
        </button>
        <div class="acts">
          <span v-if="tp.id === state.activeId" class="pill ok">{{ t('current') }}</span>
          <button class="chip" @click="startRename(tp.id, tp.name)">{{ t('rename') }}</button>
          <button class="chip" @click="copy(tp.id)">{{ t('copy') }}</button>
          <button v-if="state.templates.length > 1" class="chip danger" @click="remove(tp.id, tp.name)">{{ t('remove') }}</button>
        </div>
      </div>
    </div>
    <button class="btn big" @click="create">＋ {{ t('newTemplate') }}</button>
  </BottomSheet>
</template>

<style scoped>
.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 14px;
}
.tpl {
  padding: 14px;
}
.tpl.on {
  border-color: rgba(255, 154, 60, 0.6);
  background: rgba(255, 154, 60, 0.08);
}
.main {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  border: none;
  background: none;
  text-align: left;
  cursor: pointer;
  padding: 0;
}
.main b {
  font-size: 19px;
}
.emojis {
  font-size: 18px;
  letter-spacing: 2px;
}
.acts {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
}
.acts .chip {
  padding: 6px 12px;
  font-size: 14px;
}
.danger {
  color: var(--late);
}
.pill.ok {
  color: var(--ok);
}
</style>
