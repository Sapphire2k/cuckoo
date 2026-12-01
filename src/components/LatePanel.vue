<script setup lang="ts">
// Late warning with one-tap fixes: catch up everywhere, or squeeze / skip one step.
import { computed } from 'vue'
import { state } from '../store/state'
import { suggestions, lateAfter } from '../core/adjust'
import { catchUp, compress, skip } from '../store/runActions'
import { toast } from '../composables/useUi'
import { t } from '../i18n'

const props = defineProps<{ late: number }>()
const ideas = computed(() => (state.run ? suggestions(state.run).slice(0, 4) : []))
const canFix = computed(() => ideas.value.length > 0)

function oneTap() {
  const left = catchUp()
  if (left > 0) toast(t('cannotCatch', { m: left }))
}
</script>

<template>
  <section class="late-panel card" role="alert">
    <div class="head">
      <span class="icon">⏰</span>
      <div>
        <b>{{ t('lateTitle', { m: props.late }) }}</b>
        <p class="dim">{{ t('lateSub') }}</p>
      </div>
    </div>
    <button v-if="canFix" class="btn primary big" @click="oneTap">⚡ {{ t('catchUp') }}</button>
    <div class="ideas">
      <button
        v-for="s in ideas"
        :key="s.kind + s.stepId"
        class="idea"
        :class="{ fixes: lateAfter(props.late, s) === 0 }"
        @click="s.kind === 'compress' ? compress(s.stepId, s.to) : skip(s.stepId)"
      >
        <span class="e">{{ s.emoji }}</span>
        <span class="txt">
          <b>{{ s.name }}</b>
          <small>{{ s.kind === 'compress' ? `${s.from}′ → ${s.to}′` : t('skipIt') }}</small>
        </span>
        <span class="save num">−{{ s.saves }}′</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.late-panel {
  margin-top: 18px;
  border-color: rgba(255, 111, 142, 0.5);
  background: linear-gradient(160deg, rgba(255, 111, 142, 0.16), rgba(255, 111, 142, 0.04));
  animation: fade-up 0.4s ease both;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.head {
  display: flex;
  gap: 12px;
  align-items: center;
}
.icon {
  font-size: 30px;
  animation: shake 0.6s ease-in-out 3;
}
.head b {
  font-size: 20px;
  color: var(--late);
}
.head p {
  margin: 2px 0 0;
  font-size: 14px;
}
.ideas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 8px;
}
.idea {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 16px;
  border: 1px solid var(--line);
  background: var(--card);
  text-align: left;
  cursor: pointer;
}
.idea.fixes {
  border-color: rgba(94, 230, 200, 0.55);
}
.e {
  font-size: 22px;
}
.txt {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.txt small {
  color: var(--text-3);
}
.save {
  font-weight: 800;
  color: var(--ok);
}
</style>
