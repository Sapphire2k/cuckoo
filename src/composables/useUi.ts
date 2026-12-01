// Shared UI bits: one toast (with optional Undo), one confirm dialog, which sheet is open.
import { reactive } from 'vue'

export const ui = reactive({
  toast: null as null | { text: string; undo?: () => void; id: number },
  confirm: null as null | { text: string; resolve: (ok: boolean) => void },
  sheet: '' as '' | 'add' | 'time' | 'settings' | 'templates',
  /** Step being edited in the step sheet ('' = closed). */
  editId: '',
})

let timer = 0

export function toast(text: string, undo?: () => void, ms = 5000) {
  clearTimeout(timer)
  ui.toast = { text, undo, id: Date.now() }
  timer = window.setTimeout(() => (ui.toast = null), ms)
}

export function runUndo() {
  ui.toast?.undo?.()
  ui.toast = null
}

/** Ask before anything destructive. Resolves true when the user confirms. */
export function confirmAsk(text: string): Promise<boolean> {
  return new Promise((resolve) => {
    ui.confirm = {
      text,
      resolve: (ok) => {
        ui.confirm = null
        resolve(ok)
      },
    }
  })
}

export const openSheet = (s: typeof ui.sheet) => (ui.sheet = s)
export const closeSheet = () => (ui.sheet = '')
