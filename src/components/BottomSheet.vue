<script setup lang="ts">
// A panel that slides up from the bottom. Tap the dark area or the handle to close.
defineProps<{ open: boolean; title?: string }>()
const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="open" class="sheet" @click.self="emit('close')">
        <div class="sheet-panel" role="dialog" :aria-label="title">
          <button class="handle" aria-label="close" @click="emit('close')" />
          <h2 v-if="title">{{ title }}</h2>
          <div class="content"><slot /></div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.sheet {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(5, 2, 12, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.sheet-panel {
  width: 100%;
  max-width: 560px;
  max-height: 88dvh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #24163f, #170d2b);
  border: 1px solid var(--line);
  border-bottom: none;
  border-radius: 28px 28px 0 0;
  box-shadow: var(--shadow);
  padding: 10px 20px calc(env(safe-area-inset-bottom) + 20px);
}
.handle {
  align-self: center;
  width: 44px;
  height: 5px;
  border: none;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.25);
  margin: 4px 0 10px;
  cursor: pointer;
}
h2 {
  margin: 4px 0 14px;
  font-size: 22px;
}
.content {
  overflow-y: auto;
  overscroll-behavior: contain;
  margin: 0 -4px;
  padding: 0 4px 6px;
}
</style>
