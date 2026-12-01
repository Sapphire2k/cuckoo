// One shared clock for the whole app, ticking every second (with demo offset).
import { ref, computed } from 'vue'
import { state } from '../store/state'

const tick = ref(Date.now())
let started = false

function start() {
  if (started) return
  started = true
  setInterval(() => (tick.value = Date.now()), 250)
  // Phones pause timers in the background; catch up as soon as the page is visible again.
  document.addEventListener('visibilitychange', () => (tick.value = Date.now()))
}

export function useNow() {
  start()
  return computed(() => tick.value + state.clockOffset)
}
