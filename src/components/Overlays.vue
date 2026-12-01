<script setup lang="ts">
// The confirm dialog and the toast with Undo. One of each for the whole app.
import { ui, runUndo } from '../composables/useUi'
import { t } from '../i18n'
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="ui.confirm" class="dim" @click.self="ui.confirm.resolve(false)">
        <div class="dialog card" role="alertdialog">
          <p>{{ ui.confirm.text }}</p>
          <div class="row">
            <button class="btn" @click="ui.confirm.resolve(false)">{{ t('cancel') }}</button>
            <button class="btn primary" @click="ui.confirm.resolve(true)">{{ t('ok') }}</button>
          </div>
        </div>
      </div>
    </Transition>
    <Transition name="sheet">
      <div v-if="ui.toast" :key="ui.toast.id" class="toast" role="status">
        <span>{{ ui.toast.text }}</span>
        <button v-if="ui.toast.undo" class="undo" @click="runUndo">{{ t('undo') }}</button>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.dim {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(5, 2, 12, 0.65);
  backdrop-filter: blur(4px);
}
.dialog {
  width: 100%;
  max-width: 380px;
  background: #22143b;
  box-shadow: var(--shadow);
}
.dialog p {
  font-size: 18px;
  line-height: 1.5;
  margin: 4px 0 20px;
}
.row {
  display: flex;
  gap: 10px;
}
.row .btn {
  flex: 1;
}
.toast {
  position: fixed;
  left: 50%;
  bottom: calc(env(safe-area-inset-bottom) + 108px);
  transform: translateX(-50%);
  z-index: 80;
  display: flex;
  align-items: center;
  gap: 14px;
  max-width: calc(100% - 36px);
  padding: 12px 12px 12px 20px;
  border-radius: 999px;
  background: #f6f1ff;
  color: #1a0f2e;
  font-weight: 600;
  box-shadow: var(--shadow);
}
.undo {
  border: none;
  border-radius: 999px;
  padding: 8px 16px;
  background: #1a0f2e;
  color: var(--pumpkin-2);
  font-weight: 700;
  cursor: pointer;
}
</style>
